"""Turn results from disposable AVDs into a per-candidate compatibility report.

A success requires the exact candidate bytes, real upgrades and visible app UI.
Recovery is tracked separately from a working editor.
"""
import argparse
from pathlib import Path
import json
import os

HERE = Path(__file__).resolve().parent
REQUIRED = {str(i) for i in range(26, 38)}


def summarize(config, history, directory):
    digest = config['sha256']
    version = config['code']
    all_old = {p['code'] for p in history}
    errors = []
    rows = {}
    passed = set()
    diagnostics = preference = storage = coexistence = modern = False
    for file in sorted(directory.rglob('results.jsonl')):
        events = [json.loads(line) for line in file.read_text().splitlines() if line.strip()]
        def of(key):
            return [e for e in events if e['event'] == key]
        if not of('device'):
            continue
        device = of('device')[0]
        image = device['image']
        if image in rows or image not in config['images']:
            errors.append(image+' duplicate or unexpected evidence')
            continue
        api = device['api']
        passed.add(api)
        old = {e['previous'] for e in of('upgrade') if e['target'] == version}
        complete = any(e['code'] == version and e.get('sha256') == digest for e in of('complete'))
        launches = {e['case']:e for e in of('launch')}
        last = 'from-'+str(max(all_old))
        def state(key):
            if key not in launches:
                return 'missing'
            event = launches[key]
            if event['editor']:
                return 'editor'
            return 'recovery '+','.join(event.get('issues', [])) if event['recovery'] else 'failed'
        routes = of('network') + of('pre-install-route')
        offline = bool(routes) and all(e['offline'] for e in routes)
        ready = state('clean') == state(last) == 'editor'
        provider = next((w.split('): ')[-1].strip('()') for w in device['webview']
                         if 'package' in w), 'unreported')
        if not complete or old != all_old or not of('reinstalled') or not of('after-uninstall'):
            errors.append(image+' incomplete install, upgrade or candidate record')
        if not {last, 'clean'} <= launches.keys() or any(not (l['editor'] or l['recovery']) for l in launches.values()):
            errors.append(image+' missing foreground result')
        if 'ps16k' in image and device['page'] != '16384':
            errors.append(image+' wrong memory page size')
        if of('process-exit'):
            errors.append(image+' process terminated during startup')
        if image in config.get('requiredEditor', []) and not ready:
            errors.append(image+' editor unavailable')
        if int(api) >= 35 and ready and offline:
            modern = True
        preference |= any(e.get('workshop') and e.get('language') == 'es' for e in of('preference'))
        diagnostics |= any(e['provider'] and e['installed'] and e['version'] for e in of('diagnostic'))
        storage |= bool(of('storage-retry'))
        coexistence |= bool(of('coexistence'))
        rows[image] = [api, device['abi'], device['page'], provider, 'yes' if offline else 'unconfirmed',
                       str(len(old))+'/'+str(len(all_old)), state('clean'), state(last), str(len(of('process-exit'))),
                       'yes' if complete else 'no']
    if not REQUIRED <= passed or set(rows) != set(config['images']):
        errors.append('Missing required Android coverage')
    if not any(row[2] == '16384' and row[6] == 'editor' for row in rows.values()):
        errors.append('No successful 16 KB editor launch')
    checks = {'Offline modern editor': modern, 'Language and workshop after update': preference,
              'Separate development package': coexistence, 'Optional PC diagnostic': diagnostics,
              'Storage test and retry': storage}
    errors.extend(k for k,v in checks.items() if not v)
    title = 'Verification passed' if not errors else 'Review required'
    lines = [f'# Android compatibility · versionCode {version}', '', f'**{title}**', '',
             f"Universal APK · {config['size']:,} bytes · SHA-256 `{digest}`", '',
             'Only disposable x86 and x86_64 emulators were used. The 16 KB variants simulate the user space page size. '
             'Recovery means the native support interface opened. It does not qualify as an editor start. '
             'An upgrade count measures Package Manager replacements that retained the checked installation metadata.',
             '', '| SDK image | API | ABI | Page bytes | WebView | Offline | Upgrades | Clean start | Latest update | Exits | Complete |',
             '|---|---|---|---|---|---|---|---|---|---|---|']
    for name, row in sorted(rows.items()):
        lines.append('| '+' | '.join([name] + row)+' |')
    lines += ['', *['- '+k+' · '+('passed' if v else 'unverified') for k,v in checks.items()]]
    if errors:
        lines += ['', '## Blocking checks', '', *['- '+err for err in errors]]
    return '\n'.join(lines)+'\n', errors


if __name__ == '__main__':
    cli = argparse.ArgumentParser()
    cli.add_argument('directory', type=Path)
    cli.add_argument('report', type=Path)
    args = cli.parse_args()
    result, errors = summarize(json.loads((HERE/'candidate.json').read_text()),
                               json.loads((HERE/'public.json').read_text()), args.directory)
    args.report.write_bytes(result.encode())
    print(result)
    if os.getenv('GITHUB_STEP_SUMMARY'):
        with open(os.environ['GITHUB_STEP_SUMMARY'], 'a') as out:
            out.write(result)
    if errors:
        raise SystemExit(1)

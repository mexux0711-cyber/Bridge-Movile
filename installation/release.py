"""Verify the draft against the tested bytes. Default operation is strictly read-only."""
import argparse
import json
import os
from pathlib import Path
import re
import subprocess
import urllib.request
from verify import HERE, HISTORY, ROOT, inspect, check

REPO = 'mexux0711-cyber/Bridge-Movile'


def github(endpoint, token, payload=None):
    req = urllib.request.Request('https://api.github.com/repos/'+REPO+'/'+endpoint,
        method='GET' if payload is None else 'PATCH',
        data=None if payload is None else json.dumps(payload).encode(),
        headers={'Accept': 'application/vnd.github+json', 'Content-Type': 'application/json',
                 'User-Agent': 'Superior-Bridge-release-check'})
    req.add_unredirected_header('Authorization', 'Bearer '+token)
    with urllib.request.urlopen(req, timeout=45) as response:
        return json.load(response)


def git(*args):
    return subprocess.check_output(['git', *args], cwd=ROOT, text=True).strip()


def validate(config, binary, draft, runs, jobs, releases, notes):
    for key in ('sha256', 'code', 'size'):
        check(config[key] == binary[key], 'Candidate differs from CI pin')
    version = binary['name']
    digest = binary['sha256']
    check(draft['draft'] and draft['prerelease'] and draft['tag_name'] == 'v'+version, 'Expected matching draft')
    check(len(draft['assets']) == 1, 'Review draft files')
    asset = draft['assets'][0]
    check(asset['id'] == config['asset'] and asset['state'] == 'uploaded' and asset['size'] == config['size']
          and asset['digest'] == 'sha256:'+digest and asset['name'] == 'SuperiorBridge-'+version+'.apk',
          'Draft asset mismatch')
    check(digest in notes and str(binary['size']) in notes.replace(',', '') and version in notes,
          'Missing version, SHA-256 or exact size in notes')
    known = {row['url']:row for row in HISTORY}
    seen = set()
    for release in releases:
        if release['draft']:
            continue
        match = re.search(r'beta(\d+)(?:\.\d+)?$', release['tag_name'])
        if match and int(match[1]) < 9:
            continue
        for previous in release['assets']:
            if not previous['name'].lower().endswith('.apk'):
                continue
            url = previous['browser_download_url']
            check(url in known and previous['digest'] == 'sha256:'+known[url]['sha256']
                  and previous['size'] == known[url]['size'], 'Review new or changed historical APK')
            seen.add(url)
    check(set(known) == seen, 'Historical APK list differs from GitHub')
    for path in ('.github/workflows/android-install.yml', '.github/workflows/android-project.yml',
                 '.github/workflows/android-picker.yml', '.github/workflows/android-entity.yml',
                 '.github/workflows/android-memory.yml', '.github/workflows/android-recovery.yml',
                 '.github/workflows/android-designer.yml', '.github/workflows/quality.yml'):
        check(any(row['path'] == path and row['conclusion'] == 'success' for row in runs), 'Missing green '+path)
    names = {j['name'] for j in jobs if j['conclusion'] == 'success'}
    check('compatibility' in names and all('device ('+img+')' in names for img in config['images']),
          'Missing emulator or report results')


def promotion_payload(verified, current, head, notes):
    for field in ('draft', 'prerelease', 'tag_name', 'assets'):
        check(verified[field] == current[field], 'Draft changed while checking '+field)
    # A draft edit that omits tag_name can result in an untagged-* placeholder.
    return dict(tag_name=verified['tag_name'], target_commitish=head, body=notes,
                draft=False, prerelease=True, make_latest='false')


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument('apk', type=Path)
    cli.add_argument('draft', type=int)
    cli.add_argument('run', type=int)
    cli.add_argument('--publish-approved-sha256', metavar='DIGEST', help='After maintainer review only')
    args = cli.parse_args()
    token = os.environ.pop('GH_TOKEN', '')
    check(token, 'Supply a temporary GH_TOKEN with access to the draft')
    get = lambda endpoint: github(endpoint, token)
    cfg = json.loads((HERE/'candidate.json').read_text())
    binary = inspect(args.apk)
    head = git('rev-parse', 'HEAD')
    check(not git('status', '--porcelain', '--untracked-files=no'), 'Commit changes before verification')
    run = get(f'actions/runs/{args.run}')
    check(run['head_sha'] == head and run['path'] == '.github/workflows/android-install.yml'
          and run['conclusion'] == 'success' and run['event'] in ('push', 'workflow_dispatch'),
          'Expected successful trusted matrix for this exact revision')
    runs = get('actions/runs?head_sha='+head)['workflow_runs']
    jobs = get(f'actions/runs/{args.run}/jobs?per_page=100')['jobs']
    draft = get(f'releases/{args.draft}')
    notes = (HERE/'RELEASE.md').read_text(encoding='utf-8')
    releases = []
    for i in range(1, 101):
        page = get('releases?per_page=100&page='+str(i))
        releases.extend(page)
        if len(page) < 100:
            break
    else:
        raise RuntimeError('Incomplete release inventory')
    validate(cfg, binary, draft, runs, jobs, releases, notes)
    print('Verified draft', args.draft, binary['name'], binary['sha256'])
    if args.publish_approved_sha256 is None:
        return
    check(args.publish_approved_sha256 == binary['sha256'], 'Approval must name the tested file')
    check(get('commits/main')['sha'] == head and run['head_branch'] == 'main', 'Rerun on reviewed main')
    check(not git('ls-remote', 'origin', 'refs/tags/'+draft['tag_name']), 'Release tag already exists')
    endpoint = f'releases/{args.draft}'
    payload = promotion_payload(draft, get(endpoint), head, notes)
    result = github(endpoint, token, payload)
    check(result['tag_name'] == draft['tag_name'] and not result['draft'] and result['prerelease'],
          'Inspect the release state on GitHub before proceeding')
    print(result['html_url'])


if __name__ == '__main__':
    main()

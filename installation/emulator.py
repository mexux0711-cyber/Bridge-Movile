"""Installation tests. Destructive operations are confined to a fresh, disposable hosted AVD."""
import json
import os
from pathlib import Path
import re
import subprocess
import time

PACKAGE = 'app.ime.bridgemobile'
HERE = Path(__file__).resolve().parent
INPUT = HERE.parent/'build/incoming'
OUT = HERE.parent/'build/evidence'
cfg = json.loads((HERE/'candidate.json').read_text())
CODE = cfg['code']


def adb(*args, check=True, timeout=120, binary=False):
    p = subprocess.run(['adb', '-s', 'emulator-5554', *args], capture_output=True, timeout=timeout)
    if check and p.returncode:
        raise RuntimeError((p.stdout+p.stderr).decode(errors='replace')[-700:])
    return p.stdout if binary else (p.stdout+p.stderr).decode(errors='replace').strip()


def shell(*args, **kw):
    return adb('shell', *args, **kw)


def require(ok, message):
    if not ok:
        raise RuntimeError(message)


def record(event, **data):
    line = json.dumps(dict(event=event, **data), sort_keys=True)
    print('RESULT', line, flush=True)
    with (OUT/'results.jsonl').open('a') as log:
        log.write(line+'\n')


def install(code, replace=False):
    result = adb('install', *(['-r'] if replace else []), str(INPUT/f'{code}.apk'))
    require('Success' in result, result)
    require(shell('pm', 'path', PACKAGE).startswith('package:'), 'No installed APK')
    dump = shell('dumpsys', 'package', PACKAGE)
    require(re.search(r'\bversionCode='+str(code)+r'\b', dump), 'Unexpected installed version')
    if code >= 15:
        require(PACKAGE+'.deploy' in dump, 'No registered provider')
    record('installed', code=code, replace=replace, uid=shell('stat', '-c', '%u', '/data/data/'+PACKAGE, check=False))


def uninstall():
    require('Success' in adb('uninstall', PACKAGE), 'Failed to reset disposable fixture')


def launch(name):
    result = shell('am', 'start', '-W', '-n', PACKAGE+'/.Main')
    print(result)
    require('Status: ok' in result, 'Activity did not start')
    time.sleep(7)
    ui = ''
    end = time.monotonic()+120
    while time.monotonic() < end:
        shell('uiautomator', 'dump', '/sdcard/qa.xml', check=False, timeout=25)
        ui = shell('cat', '/sdcard/qa.xml', check=False)
        if (cfg.get('baseline') and PACKAGE in ui) or 'Superior Bridge ✓' in ui or 'Superior Bridge · Recovery' in ui:
            break
        time.sleep(3)
    (OUT/(name+'.xml')).write_text(ui)
    (OUT/(name+'.png')).write_bytes(adb('exec-out', 'screencap', '-p', binary=True))
    resumed = [s.strip() for s in shell('dumpsys', 'activity', 'activities').splitlines()
               if 'resumedactivity' in s.lower() or 'topResumedActivity' in s]
    print('foreground', resumed[:2], ui[:230])
    require(PACKAGE in ui and shell('pidof', PACKAGE, check=False), 'App not visible')
    ready = 'Superior Bridge ✓' in ui
    recovery = 'Superior Bridge · Recovery' in ui
    record('launch', case=name, editor=ready, recovery=recovery, webview='android.webkit.WebView' in ui)
    require(cfg.get('baseline') or ready or recovery, 'Neither editor nor recovery available')
    return ready


def run():
    require(os.getenv('GITHUB_ACTIONS') == 'true' and os.getenv('RUNNER_ENVIRONMENT') == 'github-hosted'
            and os.getenv('ANDROID_SERIAL') == 'emulator-5554', 'Requires an isolated GitHub runner')
    require(shell('getprop', 'ro.kernel.qemu') == '1' or shell('getprop', 'ro.boot.qemu') == '1', 'AVD only')
    require(PACKAGE not in shell('pm', 'list', 'packages', PACKAGE), 'Not a clean AVD')
    page = shell('getconf', 'PAGE_SIZE', check=False)
    record('device', image=os.environ['IMAGE'], api=shell('getprop', 'ro.build.version.sdk'),
           abi=shell('getprop', 'ro.product.cpu.abi'), page=page,
           webview=[s.strip() for s in shell('dumpsys', 'webviewupdate').splitlines() if 'Current WebView' in s])
    if 'ps16k' in os.environ['IMAGE']:
        require(page == '16384', 'Expected 16 KB pages')
    shell('svc', 'wifi', 'disable')
    shell('svc', 'data', 'disable')
    print(shell('ip', 'route', check=False)[:400])
    install(CODE)
    launch('clean')
    install(CODE, True)
    uninstall()
    for old in sorted(int(p.stem) for p in INPUT.glob('*.apk') if int(p.stem) < CODE):
        install(old)
        install(CODE, True)
        launch('from-'+str(old))
        uninstall()
    record('complete', code=CODE)


if __name__ == '__main__':
    try:
        run()
    except Exception:
        print(adb('logcat', '-b', 'crash', '-d', check=False)[-1800:])
        raise

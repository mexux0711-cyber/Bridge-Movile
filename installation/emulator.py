"""Installation tests. Destructive operations are confined to a fresh, disposable hosted AVD."""
import json
import os
from pathlib import Path
import re
import subprocess
import shutil
import time
import retention
from xml.etree import ElementTree as ET

PACKAGE = 'app.ime.bridgemobile'
HERE = Path(__file__).resolve().parent
INPUT = HERE.parent/'build/incoming'
OUT = HERE.parent/'build/evidence'
cfg = json.loads((HERE/'candidate.json').read_text())
CODE = cfg['code']


def adb(*args, check=True, timeout=120, binary=False):
    p = subprocess.run(['adb', '-s', 'emulator-5554', *args], capture_output=True, timeout=timeout)
    if check and p.returncode:
        detail = (p.stdout+p.stderr).decode(errors='replace')
        if len(detail) > 8000:
            detail = detail[:4000]+'\n...\n'+detail[-4000:]
        raise RuntimeError(f'{args[:3]} exit {p.returncode}: '+detail)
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
    if code >= 21:
        require(PACKAGE+'.imports' in dump, 'No registered private import provider')
    uid = re.search(r'\b(?:appId|userId)=(\d+)', dump)
    inode = re.search(r'User 0:.*?ceDataInode=(\d+)', dump)
    first = re.search(r'firstInstallTime=([^\r\n]+)', dump)
    identity = dict(uid=uid and uid[1], inode=inode and inode[1], first=first and first[1])
    record('installed', code=code, replace=replace, **identity)
    return identity


def uninstall():
    require('Success' in adb('uninstall', PACKAGE), 'Failed to reset disposable fixture')


def collect_exit(name, attempt):
    # Only the disposable AVD has been authorized for diagnostic collection.
    # Capture both buffers before retrying, including during the cold window.
    record('process-exit', case=name, attempt=attempt)
    dump = shell('dumpsys', 'activity', 'exit-info', PACKAGE, check=False)
    crash = adb('logcat', '-b', 'crash', '-d', check=False)
    print(dump[:1800])
    (OUT/f'{name}-{attempt}-exit.txt').write_text(dump[:12000])
    (OUT/f'{name}-{attempt}-crash.txt').write_text(crash[-64000:])


def require_uninterrupted():
    events = map(json.loads, (OUT/'results.jsonl').read_text().splitlines())
    failures = [row['case'] for row in events if row['event'] == 'process-exit']
    require(not failures, 'Startup exited before readiness in '+', '.join(failures))


def memory_recovery(name, ui):
    """Check the real native panel on a guest that unexpectedly reports <=2 GB."""
    require('Superior Bridge ✓' not in ui and 'android.webkit.WebView' not in ui,
            'Editor appeared before the memory warning')
    (OUT/(name+'-memory.xml')).write_text(ui)
    (OUT/(name+'-memory.png')).write_bytes(adb('exec-out', 'screencap', '-p', binary=True))
    record('memory-warning', case=name, kernel=shell('cat','/proc/meminfo').splitlines()[0])
    for attempt in range(4):
        doc = ET.fromstring(ui)
        button = next((n for n in doc.iter('node')
                       if n.get('package') == PACKAGE and n.get('text') in ('Recovery','Recuperación')
                       and n.get('clickable') == 'true' and n.get('enabled') == 'true'), None)
        if button is not None:
            x0,y0,x1,y1 = map(int,re.findall(r'-?\d+',button.get('bounds','')))
            require(x1>x0 and y1>y0,'Recovery action has no bounds')
            shell('input','tap',str((x0+x1)//2),str((y0+y1)//2))
            time.sleep(1)
            shell('uiautomator','dump','/sdcard/qa.xml')
            result = shell('cat','/sdcard/qa.xml')
            require('Superior Bridge · Recovery' in result and 'Superior Bridge ✓' not in result
                    and 'android.webkit.WebView' not in result, 'Native recovery did not open')
            return result
        scroll = next((n for n in doc.iter('node')
                       if n.get('package')==PACKAGE and n.get('scrollable')=='true'),None)
        require(scroll is not None, 'No recovery action in memory warning')
        x0,y0,x1,y1 = map(int,re.findall(r'-?\d+',scroll.get('bounds','')))
        x = str((x0+x1)//2)
        shell('input','swipe',x,str(y0+3*(y1-y0)//4),x,str(y0+(y1-y0)//4),'450')
        shell('uiautomator','dump','/sdcard/qa.xml')
        ui = shell('cat','/sdcard/qa.xml')
    raise RuntimeError('Recovery control unavailable')


def launch(name, restart=0):
    shell('rm', '-f', '/sdcard/qa.xml', check=False)
    result = shell('am', 'start', '-W', '-n', PACKAGE+'/.Main')
    print(result)
    require('Status: ok' in result, 'Activity did not start')
    # Keep UI Automator out of the cold WebView startup window. Starting
    # another Java process on a constrained guest can move the memory peak.
    # Track process continuity during this period instead of sleeping blindly.
    cold = 40 if 'ps16k' in os.environ['IMAGE'] else 7
    pid = shell('pidof', PACKAGE, check=False)
    for _ in range(cold):
        time.sleep(1)
        if not pid or shell('pidof', PACKAGE, check=False) != pid:
            collect_exit(name, restart+1)
            if restart < 2:
                return launch(name, restart+1)
            raise RuntimeError('Startup process failed repeatedly')
    ui = ''
    end = time.monotonic()+120
    while time.monotonic() < end:
        try:
            shell('uiautomator', 'dump', '/sdcard/qa.xml', check=False, timeout=25)
        except subprocess.TimeoutExpired:
            continue
        ui = shell('cat', '/sdcard/qa.xml', check=False)
        # AOSP sometimes shows a Quickstep launcher ANR just after boot.
        # Only ask Android to wait for that system launcher. Never dismiss
        # an application error or an installation/security prompt.
        if "Quickstep isn't responding" in ui and 'package="android"' in ui:
            wait = re.search(r'text="Wait"[^>]+bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"', ui)
            if wait:
                x0, y0, x1, y1 = map(int, wait.groups())
                shell('input', 'tap', str((x0+x1)//2), str((y0+y1)//2))
                record('launcher-wait', case=name)
                continue
        if PACKAGE not in ui and not shell('pidof', PACKAGE, check=False):
            collect_exit(name, restart+1)
            if restart < 2:
                return launch(name, restart+1)
            break
        if 'Superior Bridge ✓' in ui or 'Superior Bridge · Recovery' in ui or 'Superior Bridge · Memory' in ui:
            break
        time.sleep(3)
    warned = 'Superior Bridge · Memory' in ui
    if warned:
        ui = memory_recovery(name,ui)
    (OUT/(name+'.xml')).write_text(ui)
    (OUT/(name+'.png')).write_bytes(adb('exec-out', 'screencap', '-p', binary=True))
    resumed = [s.strip() for s in shell('dumpsys', 'activity', 'activities').splitlines()
               if 'resumedactivity' in s.lower() or 'topResumedActivity' in s]
    print('foreground', resumed[:2], ui[:230])
    require(PACKAGE in ui and shell('pidof', PACKAGE, check=False), 'App not visible')
    ready = 'Superior Bridge ✓' in ui
    recovery = 'Superior Bridge · Recovery' in ui
    failures = re.findall(r'(?:INTERRUPTED_STARTS|PREVIOUS_NATIVE_CRASH|STARTUP_TIMEOUT|WEBVIEW_[A-Z_]+|EDITOR_[A-Z_]+|RENDERER_[A-Z_]+)', ui)
    if warned:
        failures.append('MEMORY_WARNING')
    record('launch', case=name, editor=ready, recovery=recovery, webview='android.webkit.WebView' in ui,
           issues=sorted(set(failures)))
    require(ready or recovery, 'Neither editor nor recovery available')
    return ready


def storage():
    # Reserve blocks on the disposable /data volume only and leave at least
    # 128 MiB free. Never create a large file on a personal device.
    raw = shell('df', '-k', '/data').splitlines()[-1].split()
    available = int(raw[3])//1024
    reserve = available - 144
    if not 0 < reserve <= 6400:
        record('storage', result='Skipped: unexpected volume size', freeMiB=available)
        return
    fixture = '/data/local/tmp/sbqa-storage-fixture'
    try:
        if shell('command -v fallocate', check=False).startswith('/'):
            shell('fallocate', '-l', str(reserve*1024*1024), fixture)
        else:
            shell('dd', 'if=/dev/zero', 'of='+fixture, 'bs=1048576', 'count='+str(reserve), timeout=180)
        remaining = int(shell('df', '-k', '/data').splitlines()[-1].split()[3])//1024
        require(0 < remaining < 200, 'Unexpected space after allocation')
        result = adb('install', str(INPUT/f'{CODE}.apk'), check=False)
        record('storage', result=result[:750], freeMiB=remaining)
    finally:
        shell('rm', '-f', fixture)
    if 'Success' in result:
        uninstall()
    install(CODE)
    record('storage-retry', installed=True)


def guard():
    require(os.getenv('GITHUB_ACTIONS') == 'true' and os.getenv('RUNNER_ENVIRONMENT') == 'github-hosted'
            and os.getenv('ANDROID_SERIAL') == 'emulator-5554', 'Requires an isolated GitHub runner')
    require(shell('getprop', 'ro.kernel.qemu') == '1' or shell('getprop', 'ro.boot.qemu') == '1', 'AVD only')
    require(PACKAGE not in shell('pm', 'list', 'packages', PACKAGE), 'Not a clean AVD')
    page = shell('getconf', 'PAGE_SIZE', check=False)
    if not page.isnumeric():
        size = re.search(r'KernelPageSize:\s+(\d+) kB', shell('cat', '/proc/self/smaps', check=False))
        page = str(int(size[1])*1024) if size else 'unknown'
    record('device', image=os.environ['IMAGE'], api=shell('getprop', 'ro.build.version.sdk'),
           abi=shell('getprop', 'ro.product.cpu.abi'), page=page,
           webview=[s.strip() for s in shell('dumpsys', 'webviewupdate').splitlines() if 'Current WebView' in s])
    if 'ps16k' in os.environ['IMAGE']:
        require(page == '16384', 'Expected 16 KB pages')
    shell('svc', 'wifi', 'disable', check=False)
    shell('svc', 'data', 'disable', check=False)
    time.sleep(3)
    route = shell('ip', 'route', 'get', '1.1.1.1', check=False)
    record('network', route=route[:120], offline='unreachable' in route.lower())
    print(shell('ip', 'route', check=False)[:400])


def sample_boot():
    # Measure a fixed window before installation on a newly provisioned AVD.
    # No app is installed yet. Do not select a run based on memory readings.
    for seconds in range(0, 121, 30):
        if seconds:
            time.sleep(30)
        info = shell('cat', '/proc/meminfo', check=False)
        record('guest-boot', seconds=seconds, memory=info.splitlines()[:3],
               pressure=shell('cat', '/proc/pressure/memory', check=False)[:250])


def run():
    guard()
    if 'ps16k' in os.environ['IMAGE']:
        sample_boot()
        route = shell('ip', 'route', 'get', '1.1.1.1', check=False)
        record('pre-install-route', route=route[:120], offline='unreachable' in route.lower())
        require(PACKAGE not in shell('pm', 'list', 'packages', PACKAGE), 'Test requires a clean install')
    dev = Path('build/SuperiorBridge-dev.apk')
    if dev.is_file():
        require('Success' in adb('install', str(dev)), 'Dev package installation failed')
        require(PACKAGE+'.dev.imports' in shell('dumpsys', 'package', PACKAGE+'.dev'), 'Dev import provider absent')
        require(PACKAGE+'.dev.deploy' in shell('dumpsys', 'package', PACKAGE+'.dev'), 'Dev provider absent')
    fresh = install(CODE)
    if dev.is_file():
        require(shell('pm', 'path', PACKAGE+'.dev').startswith('package:'), 'Dev package replaced')
        record('coexistence', dev=True)
    if Path('/tmp/check/AndroidCheck.dll').exists():
        report = subprocess.check_output(['dotnet', '/tmp/check/AndroidCheck.dll', '--adb',
                   shutil.which('adb'), '--serial', 'emulator-5554', '--owner-approved'], text=True)
        print(report)
        record('diagnostic', installed='Active profile · installed' in report,
               provider='owned by Superior Bridge' in report, version=f'versionCode {CODE}' in report)
    ready = launch('clean')
    same = install(CODE, True)
    require(fresh == same, 'Package identity changed after reinstall')
    record('reinstalled', code=CODE)
    uninstall()
    previous = max(row['code'] for row in json.loads((HERE/'public.json').read_text()))
    install(previous)
    uninstall()
    install(CODE)
    record('after-uninstall', previous=previous)
    uninstall()
    for old in sorted(int(p.stem) for p in INPUT.glob('*.apk') if int(p.stem) < CODE):
        before = install(old)
        preference = old == previous and os.environ['IMAGE'] == '37.0;default;x86_64'
        if preference:
            retention.set_language(shell, OUT)
        after = install(CODE, True)
        require(before == after, 'Data directory or installation time changed during update')
        require(before['uid'] or before['first'] or before['inode'], 'Missing Package Manager identity')
        record('upgrade', previous=old, target=CODE)
        if old == previous or (ready and os.environ['IMAGE'].startswith('35;default;')):
            launched = launch('from-'+str(old))
            require(launched or not ready, 'Editor failed after update')
            if preference:
                retention.verify_language(shell, OUT)
                (OUT/'workshop.png').write_bytes(adb('exec-out', 'screencap', '-p', binary=True))
                record('preference', language='es', workshop=True)
        uninstall()
    if os.environ['IMAGE'] == '36;default;x86_64':
        storage()
    record('complete', code=CODE, sha256=cfg['sha256'])
    require_uninterrupted()


if __name__ == '__main__':
    try:
        run()
    except Exception:
        crash = adb('logcat', '-b', 'crash', '-d', check=False)
        OUT.mkdir(exist_ok=True, parents=True)
        (OUT/'installer-crash.txt').write_text(crash[-64000:])
        print(crash[-64000:])
        raise

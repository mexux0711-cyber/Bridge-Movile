"""A/B first process exits on the same type of clean, disposable 16 KB AVD."""
import os
import time
from emulator import PACKAGE, CODE, OUT, guard, install, adb, shell, record, require
from pathlib import Path
import json


def observe():
    guard()
    old = max(row['code'] for row in json.loads(Path('installation/public.json').read_text()))
    code = old if os.environ['VARIANT'] == 'prior' else CODE
    record('memory', requestedMiB=int(os.environ['AVD_RAM_MIB']),
           total=shell('cat', '/proc/meminfo').splitlines()[:3])
    install(code)
    shell('am', 'start', '-W', '-n', PACKAGE+'/.Main')
    for second in range(40):
        time.sleep(1)
        pid = shell('pidof', PACKAGE, check=False)
        if not pid.isnumeric():
            record('lost-pid', code=code, elapsed=second+1, result=pid[:90])
            break
    else:
        record('running', code=code, elapsed=40)
    (OUT/'before.png').write_bytes(adb('exec-out', 'screencap', '-p', binary=True))
    shell('uiautomator', 'dump', '/sdcard/state.xml', check=False, timeout=30)
    time.sleep(6)
    (OUT/'after.png').write_bytes(adb('exec-out', 'screencap', '-p', binary=True))
    ui = shell('cat', '/sdcard/state.xml', check=False)
    record('after-accessibility', code=code, editor='Superior Bridge ✓' in ui,
           visible=PACKAGE in ui, running=shell('pidof', PACKAGE, check=False).isnumeric())
    # Restrict the output to this empty, synthetic AVD and to startup events.
    dump = shell('dumpsys', 'activity', 'exit-info', PACKAGE, check=False)
    print(dump[:2400])
    crash = adb('logcat', '-d', '-b', 'crash', check=False)
    print(crash[:1500])
    (OUT/'crash.txt').write_text(crash[-30000:])
    log = adb('logcat', '-d', '-b', 'system', '-b', 'main', check=False)
    lines = [s[:480] for s in log.splitlines() if (PACKAGE in s or 'chromium' in s or 'lmkd' in s)
             and any(k in s.lower() for k in ('kill', 'crash', 'died', 'anr', 'fatal', 'terminat', 'exit', 'signal'))]
    print('\n'.join(lines[-20:]))
    if code == CODE:
        require('Superior Bridge ✓' in ui, 'Editor unavailable on first attempt')
    require(shell('pidof', PACKAGE, check=False).isnumeric(), 'Startup process exited')


if __name__ == '__main__':
    observe()

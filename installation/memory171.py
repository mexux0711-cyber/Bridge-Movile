"""Repeat the same editor session on fresh, isolated API 36 guests.

Collect process PSS separately. A sandbox which appeared after launch is a
renderer candidate, not proof of ownership. Never add it to app PSS. The
CPU report is Android's own sampled interval, not an instantaneous reading.
"""
import hashlib
import json
import os
import re
import time

from designer_test import snapshot, step
from emulator import (HERE, INPUT, OUT, PACKAGE, cfg, collect_exit, guard, install, launch,
                      record, require, require_uninterrupted, sample_boot, shell)


def pss_kib(data):
    total = re.search(r'TOTAL PSS:\s*(\d+)', data) or re.search(r'^\s*TOTAL\s+(\d+)', data, re.M)
    return int(total[1]) if total else None


def sandboxes():
    ps = shell('ps', '-A', '-o', 'PID,ARGS', check=False)
    return {pid for pid, command in re.findall(r'^\s*(\d+)\s+(.*)$', ps, re.M)
            if 'webview' in command.lower() and ':sandboxed_process' in command}


def measure(stage, original, excluded):
    pid = shell('pidof', PACKAGE, check=False)
    require(pid == original and pid.isdigit(), 'Application process changed during '+stage)
    rows = {}
    for target in [pid, *sorted(sandboxes() - excluded)]:
        info = shell('dumpsys', 'meminfo', target, check=False)
        (OUT/f'{stage}-{target}.txt').write_text(info)
        rows[target] = pss_kib(info)
    cpu = shell('dumpsys', 'cpuinfo', check=False).splitlines()
    app_pss = rows.pop(pid)
    record('process-sample', stage=stage, appPid=pid, appPssKiB=app_pss,
           possibleRendererPssKiB=rows, cpuWindow=next((s for s in cpu if 'CPU usage' in s), None),
           cpuRows=[s.strip() for s in cpu if any(f' {p}/' in s for p in [pid, *rows])])
    require(app_pss, 'Missing app memory data')


def exercise():
    baseline = sandboxes()
    started = time.monotonic()
    require(launch('memory-start'), 'Editor did not open')
    require_uninterrupted()
    trace = shell('logcat', '-d', '-s', 'SuperiorBridge:I', '*:S', check=False)
    record('renderer-startup', killedBeforeReady='RENDERER_KILLED_BEFORE_READY' in trace,
           safeRetries=trace.count('STARTUP_SAFE_RETRY'))
    require(trace.count('STARTUP_SAFE_RETRY') <= 1, 'Startup retry loop')
    # Includes the existing 40 s observation and UI Automator overhead.
    record('readiness-check', elapsedSeconds=round(time.monotonic()-started, 2))
    pid = shell('pidof', PACKAGE)
    sample = lambda stage: measure(stage, pid, baseline)
    sample('ready')
    step('create', '^Create$', click=True)
    step('example', 'Follow an example', click=True, scrollable=True)
    step('new-project', '^Create project$', click=True)
    step('gem', 'Moon Gem|Customize the gem', attempts=12)
    sample('project')
    step('workshop', '^Projects$', click=True)
    step('active', 'My first add-on')
    shell('input', 'keyevent', 'KEYCODE_BACK')
    step('reopen', '^Create$', click=True)
    step('create-block', r'^Block\b', click=True, scrollable=True)
    preview = '^Face$|^All faces$|^View settings'
    step('preview', preview)
    sample('preview')
    time.sleep(30)
    sample('idle')
    for cycle in range(2):
        shell('input', 'keyevent', 'KEYCODE_HOME')
        time.sleep(12)
        sample(f'hidden-{cycle}')
        shell('am', 'start', '-W', '-n', PACKAGE+'/.Main')
        step(f'restored-preview-{cycle}', preview)
        sample(f'restored-{cycle}')


def run():
    require(int(os.environ['AVD_RAM_MIB']) >= 3072, 'Use ram182.py for the 2 GB recovery test')
    variant = os.environ['VARIANT']
    previous = max(json.loads((HERE/'public.json').read_text()), key=lambda row: row['code'])
    require(variant in ('prior', 'candidate') and previous['code'] < cfg['code'], 'Bad comparison')
    version = previous if variant == 'prior' else cfg
    code = version['code']
    digest = hashlib.sha256((INPUT/f'{code}.apk').read_bytes()).hexdigest()
    require(digest == version['sha256'], 'Unverified APK')
    guard()
    record('configuration', variant=variant, sha256=digest, requestedMiB=int(os.environ['AVD_RAM_MIB']),
           boot=os.environ['BOOT'], memory=shell('cat', '/proc/meminfo').splitlines()[:3])
    if os.environ['BOOT'] == 'settled':
        sample_boot()
    install(code)
    try:
        exercise()
        record('complete', code=code, sha256=digest)
    except Exception:
        collect_exit('memory-failure', 1)
        snapshot('memory-failure')
        raise


if __name__ == '__main__':
    run()

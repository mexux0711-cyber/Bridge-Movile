"""Verify 18.1 -> candidate warning + actual SAF backup on a fresh hosted 2 GB guest."""
from io import BytesIO
from zipfile import ZipFile
import hashlib
import json
import os
import re
from pathlib import Path
from tempfile import TemporaryDirectory
import time
from designer_test import step, tree, tap, snapshot, locate
from emulator import (guard, install, launch, record, require, adb, shell, PACKAGE,
                      CODE, HERE, INPUT, OUT, cfg, collect_exit)
from memory171 import measure, sandboxes


def example():
    """API 33's WebView 101 can expose an empty accessibility subtree after navigation."""
    step('create','^Create$',click=True)
    step('example','Follow an example',click=True,scrollable=True)
    time.sleep(2)
    doc = tree('new-project')
    snapshot('new-project')
    button = locate(doc,r'^Create project$')
    if button is not None:
        tap(button)
    else:
        # Confirm the exact disposable Pixel surface seen in recovery run 163135731296.
        # The screen capture showed Create project at [696,1162][1024,1273]
        # even when UI Automator returned only a partial accessibility tree.
        require(os.environ['IMAGE']=='33;default;x86_64' and any(
            n.get('class')=='android.webkit.WebView' and n.get('package')==PACKAGE
            and n.get('bounds')=='[0,189][1080,1794]' and n.get('text')=='Superior Bridge'
            for n in doc.iter('node')), 'Unexpected 18.1 project form')
        record('setup-coordinate', x=860,y=1218,case='create-project-api33')
        shell('input','tap','860','1218')
    # Wait for 18.1 to persist the project without relying on more WebView
    # accessibility nodes. Creation must be proved later through the native
    # list, original name and archive contents, not by a successful tap.
    time.sleep(18)
    snapshot('previous-project')
    require(shell('pidof',PACKAGE,check=False).isdigit(),'18.1 exited during setup')


def picker():
    for attempt in range(7):
        time.sleep(2)
        doc = tree('system-save')
        for control in doc.iter('node'):
            if (control.get('package') in ('com.android.documentsui', 'com.google.android.documentsui')
                    and control.get('text', '').lower() == 'save'
                    and control.get('enabled') == 'true' and control.get('clickable') == 'true'):
                snapshot('system-save')
                return control
    raise AssertionError('System destination picker not found')


def run():
    previous = next(row for row in json.loads((HERE/'public.json').read_text()) if row['beta']=='18.1')
    for version in (previous,cfg):
        apk = INPUT/(str(version['code'])+'.apk')
        require(hashlib.sha256(apk.read_bytes()).hexdigest()==version['sha256'], 'Unverified APK')
    require(previous['code'] < CODE and os.environ['AVD_RAM_MIB']=='2048', 'Wrong fixtures')
    total = int(re.search(r'MemTotal:\s+(\d+)',shell('cat','/proc/meminfo'))[1])
    record('recovery-test', requestedMiB=2048, kernelKiB=total, candidate=cfg['sha256'])
    require(1500*1024 <= total <= 2048*1024, 'Guest did not report the expected RAM range')
    first = install(previous['code'])
    require(launch('previous'), 'Could not start 18.1')
    example()
    shell('input','keyevent','KEYCODE_HOME')
    time.sleep(3)
    current = install(CODE,True)
    require(current==first and any(current.values()), 'Install identity changed')
    baseline = sandboxes()
    shell('am','start','-W','-n', PACKAGE+'/.Main')
    step('warning', 'Superior Bridge · Memory')
    warning = (OUT/'warning.xml').read_text()
    require('18.1' in warning and '2 GB' in warning and '3 GB' in warning and '4 GB' in warning,
            'Missing support information')
    require('android.webkit.WebView' not in warning and 'Superior Bridge ✓' not in warning,
            'Warning arrived after editor load')
    pid = shell('pidof',PACKAGE)
    measure('warning',pid,baseline)
    step('light', 'Back up without opening the editor', click=True, scrollable=True)
    project = 'My first add-on'
    step('project',project,click=True,attempts=14,scrollable=True)
    picker()
    # The first Back may only dismiss the soft keyboard. Send another
    # only if the system picker is still visibly in the foreground.
    shell('input','keyevent','KEYCODE_BACK')
    time.sleep(2)
    doc = tree('after-back')
    if locate(doc,project) is None and any(n.get('package','').endswith('.documentsui') for n in doc.iter('node')):
        shell('input','keyevent','KEYCODE_BACK')
    step('preserved',project,click=True,scrollable=True)
    tap(picker())
    step('returned','Superior Bridge · Backup')
    measure('backup',pid,baseline)
    # ADB sync accepts the full literal name, even when it contains spaces.
    # Never send a pre-quoted path through exec-out or interpret an error as ZIP data.
    with TemporaryDirectory() as temp:
        output = Path(temp)/'sample.brproject'
        for attempt in range(15):
            time.sleep(1)
            files = shell('find','/sdcard/Download','/sdcard/Documents','-type','f',check=False)
            paths = [p for p in files.splitlines() if p.endswith('.brproject')]
            if attempt in (0, 14):
                record('picker-result', paths=paths)
            if len(paths)==1 and paths[0] in ['/sdcard/'+d+'/'+project+'.brproject' for d in ('Download','Documents')]:
                adb('pull',paths[0],str(output))
                data = output.read_bytes()
                if data.startswith(b'PK\x03\x04') and b'PK\x05\x06' in data[-22:]:
                    break
        else:
            raise AssertionError('No complete archive in Downloads or Documents')
    with ZipFile(BytesIO(data)) as archive:
        require(archive.testzip() is None, 'ZIP CRC failure')
        for key in ['config.json','BP/manifest.json','RP/manifest.json']:
            require(archive.read(key).strip(), 'Missing '+key)
        require(project.encode() in archive.read('config.json'), 'Unexpected project in backup')
        record('saved', entries=len(archive.infolist()), size=len(data),
               sha256=hashlib.sha256(data).hexdigest(), cancelledAndRetried=True)
    step('close','^Close$',click=True)
    step('still-accessible','Superior Bridge · Memory')
    record('complete',code=CODE,sha256=cfg['sha256'])


if __name__ == '__main__':
    guard()
    try:
        run()
    except Exception:
        snapshot('recovery-failure')
        if not shell('pidof',PACKAGE,check=False):
            collect_exit('recovery-failure',1)
        raise

"""Exercise UI Designer through the signed APK on a new hosted AVD only.

Run after installation/boot.sh and fetching the pinned candidate. Keep the
XML tree and a screenshot for every transition, including navigation failures.
"""
import hashlib
import os
import re
import subprocess
import time
from xml.etree import ElementTree as ET

from emulator import (CODE, INPUT, OUT, PACKAGE, adb, cfg, guard, install,
                      launch, record, require, shell)


def snapshot(name):
    data = adb('exec-out', 'screencap', '-p', binary=True)
    require(data.startswith(b'\x89PNG\r\n\x1a\n'), 'No PNG for '+name)
    (OUT / (name+'.png')).write_bytes(data)


def tree(name):
    path = '/sdcard/sb-designer-'+name+'.xml'
    report = shell('uiautomator', 'dump', path, timeout=25)
    if 'ERROR:' in report:
        raise RuntimeError(report[:200])
    data = shell('cat', path)
    (OUT / (name+'.xml')).write_text(data, encoding='utf-8')
    return ET.fromstring(data)


def rect(node):
    nums = re.findall(r'-?\d+', node.get('bounds', ''))
    if len(nums) != 4:
        return None
    left, top, right, bottom = map(int, nums)
    if right <= max(0, left) or bottom <= max(0, top):
        return None
    return max(0, left), max(0, top), right, bottom


def locate(root, pattern, role=None):
    """Match visible controls owned by this app, preferring actual buttons."""
    matches = []
    for node in root.iter('node'):
        if node.get('package') != PACKAGE or node.get('enabled') == 'false':
            continue
        if role and not re.search(role, node.get('class', ''), re.I):
            continue
        bounds = rect(node)
        if not bounds:
            continue
        texts = [node.get(k, '').strip() for k in ('text', 'content-desc', 'hint')]
        if pattern and not any(re.search(pattern, v, re.I) for v in texts):
            continue
        matches.append((node.get('clickable') != 'true', bounds[1], node))
    return min(matches, key=lambda row: row[:2])[-1] if matches else None


def tap(node):
    x0, y0, x1, y1 = rect(node)
    shell('input', 'tap', str((x0+x1)//2), str((y0+y1)//2))


def scroll(root):
    boxes = [rect(n) for n in root.iter('node')
             if n.get('package') == PACKAGE and n.get('scrollable') == 'true' and rect(n)]
    if not boxes:
        return
    x0, y0, x1, y1 = max(boxes, key=lambda r: (r[2]-r[0])*(r[3]-r[1]))
    x = str((x0+x1)//2)
    shell('input', 'swipe', x, str(y0+(y1-y0)*3//4), x, str(y0+(y1-y0)//3), '430')


def step(name, pattern, *, click=False, role=None, scrollable=False, attempts=7, above=None):
    last_error = ''
    for attempt in range(attempts):
        time.sleep(1.2)
        try:
            doc = tree(name)
        except (subprocess.TimeoutExpired, ET.ParseError, RuntimeError) as exc:
            last_error = str(exc)[:200]
            continue
        node = locate(doc, pattern, role)
        # WebView may expose the unclipped bounds of an input behind the
        # sticky action bar. Scroll before tapping and reacquire the node.
        if node is not None and above:
            footer = locate(doc, above)
            if footer is not None and rect(node)[3] >= rect(footer)[1]:
                if scrollable:
                    scroll(doc)
                continue
        if node is not None:
            snapshot(name)
            record('designer-screen', case=name, role=node.get('class'),
                   label=node.get('text') or node.get('content-desc'), bounds=node.get('bounds'))
            if click:
                tap(node)
            return doc
        if scrollable and attempt in (1, 3, 5):
            scroll(doc)
    raise RuntimeError('UI Designer control not found at '+name+' '+last_error)


def exercise():
    require(launch('designer-launch'), 'Editor failed to start')
    step('designer-create', r'^(?:Create|Crear)$', click=True)
    step('designer-workshop', r'^UI Designer\b', click=True, scrollable=True)
    # The only editable field exposed before expanding optional settings.
    step('designer-project', '', role=r'EditText$', click=True)
    shell('input', 'text', 'DesignerTrial')
    time.sleep(1)
    if re.search(r'(?:mInputShown|mIsInputViewShown)=true\b',
                 shell('dumpsys', 'input_method', check=False)):
        shell('input', 'keyevent', 'KEYCODE_BACK')
    step('designer-named', 'DesignerTrial')
    step('designer-ready', r'^(?:Create project|Crear proyecto)$', click=True)
    step('designer-gallery', r'^(?:Create new interface|Crear interfaz)$', attempts=12)
    step('designer-settings', r'^(?:Settings menu|Menú de ajustes)\b', click=True, scrollable=True)
    step('designer-editor', r'^(?:Preview|Vista previa)$', click=True)
    doc = step('designer-preview', r'^(?:Stop|Detener)$')
    music = r'^(?:Music|Música)$'
    toggle = locate(doc, music, r'CheckBox|Switch')
    # WebView may expose a clickable CheckBox with checkable=false. Prove
    # the actual binding by trying the identical slider tap twice.
    label = r'^(?:Volume|Volumen) 50%$'
    require(toggle is not None and locate(doc, label) is not None, 'No music or initial volume')
    slider = locate(doc, r'^(?:Volume|Volumen)$', r'SeekBar')
    require(slider is not None, 'Missing volume slider')
    x0, y0, x1, y1 = rect(slider)
    def set_volume():
        shell('input', 'tap', str(x0 + (x1-x0)*4//5), str((y0+y1)//2))
    tap(toggle)
    step('designer-toggle', music, role=r'CheckBox|Switch')
    set_volume()
    still_off = step('designer-disabled', label)
    off_switch = locate(still_off, music, r'CheckBox|Switch')
    require(off_switch is not None, 'No music toggle after interaction')
    tap(off_switch)
    step('designer-enabled', r'^(?:Volume|Volumen)$', role=r'SeekBar')
    set_volume()
    result = step('designer-volume', r'^(?:Volume|Volumen) (?:[6-9][0-9]|100)%$', attempts=4)
    record('designer-toggle', verified=True, disabledVolume=50,
           enabledVolume=locate(result, r'^(?:Volume|Volumen) [0-9]+%$').get('text'))
    step('designer-stop', r'^(?:Stop|Detener)$', click=True)
    step('designer-returned', r'^(?:Preview|Vista previa)$')
    require(shell('pidof', PACKAGE, check=False), 'App exited during designer navigation')


def run():
    OUT.mkdir(parents=True, exist_ok=True)
    # Stay outside the failure handler until the clean hosted emulator has
    # passed every guard. Even a screenshot must not target a personal phone.
    guard()
    try:
        apk = INPUT / f'{CODE}.apk'
        digest = hashlib.sha256(apk.read_bytes()).hexdigest()
        require(digest == os.getenv('DESIGNER_SHA256', cfg['sha256']), 'Unexpected candidate bytes')
        install(CODE)
        exercise()
        record('complete', case='ui-designer', sha256=digest)
    except Exception as error:
        record('designer-failed', message=str(error)[:500])
        for name, action in [('screenshot', snapshot), ('tree', tree)]:
            try:
                action('designer-failure')
            except Exception as missing:
                record('designer-evidence-unavailable', kind=name, message=str(missing)[:200])
        raise


if __name__ == '__main__':
    run()

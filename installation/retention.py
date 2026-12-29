"""Exercise persistent settings on the English-language, throwaway AVD.

Called by emulator.py after checking that the runner and transport are isolated.
The functions use the already-guarded shell, and never read private app files.
"""
import re
import time
from xml.etree import ElementTree as ET


def select_span(shell, out, text, label, attempts=4):
    for _ in range(attempts):
        time.sleep(2)
        shell('uiautomator', 'dump', '/sdcard/actions.xml', timeout=25)
        doc = shell('cat', '/sdcard/actions.xml')
        (out/(label+'.xml')).write_text(doc)
        for tag in ET.fromstring(doc).iter('node'):
            if tag.get('package') != 'app.ime.bridgemobile':
                continue
            if not any(re.search(text, tag.get(key, ''), re.I) for key in ('text', 'content-desc')):
                continue
            x0, y0, x1, y1 = map(int, re.findall(r'\d+', tag.get('bounds')))
            if x1 > x0 and y1 > y0:
                return (str((x0+x1)//2), str((y0+y1)//2))
    raise RuntimeError('Control not found: '+label)


def set_language(shell, out):
    shell('am', 'start', '-W', '-n', 'app.ime.bridgemobile/.Main')
    time.sleep(14)
    for pattern, label in (('^Language$', 'prior-language'), ('Español', 'choice'), ('^Apply', 'apply')):
        shell('input', 'tap', *select_span(shell, out, pattern, label))
    select_span(shell, out, '^Idioma$', 'before-update')
    shell('am', 'force-stop', 'app.ime.bridgemobile')


def verify_language(shell, out):
    select_span(shell, out, '^Idioma$', 'after-update')
    create = select_span(shell, out, '^Crear', 'editor-ready')
    shell('input', 'tap', *create)
    select_span(shell, out, 'Proyectos|Plantillas|Bloques|Revisar', 'workshop')

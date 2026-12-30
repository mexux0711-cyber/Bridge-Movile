"""Retain a real synthetic project across an update and a second installation."""
import json
import re
import time
from emulator import (OUT, HERE, CODE, PACKAGE, install, launch, record, require, shell, adb, guard, cfg)
from retention import select_span, set_language, verify_language


def find(text, name, click=False):
    pos = select_span(shell, OUT, text, name, attempts=7)
    if click:
        shell('input', 'tap', *pos)


def check_project(label):
    find('^Proyectos$', label+'-nav', True)
    find('Proyecto abierto', label+'-active')
    find('Mi primer add-on', label+'-name')
    find('Objetivo 1.26.70', label+'-target')
    (OUT/(label+'.png')).write_bytes(adb('exec-out', 'screencap', '-p', binary=True))
    record('project', case=label, name='Mi primer add-on', target='1.26.70', language='es')
    shell('am', 'force-stop', PACKAGE)


def check_block_creation():
    # The production WebView must open the block preview in the retained
    # project. Reuse the guarded UI Automator driver on this disposable AVD.
    from designer_test import step
    require(launch('blocks-home'), 'Editor failed to restart')
    verify_language(shell, OUT)
    step('blocks-picker', r'^Bloque\b', click=True, scrollable=True)
    step('blocks-preview', r'^Cara$|^Todas las caras$|^Ajustes de vista')
    step('blocks-name', '', role=r'EditText$', click=True, scrollable=True, above='^Revisar cambios$')
    shell('input', 'text', 'LunaTest')
    time.sleep(1)
    if re.search(r'(?:mInputShown|mIsInputViewShown)=true\b',
                 shell('dumpsys', 'input_method', check=False)):
        shell('input', 'keyevent', 'KEYCODE_BACK')
    step('blocks-named', 'LunaTest', role=r'EditText$')
    step('blocks-review', '^Revisar cambios$', click=True)
    step('blocks-changes', '^Añadir al proyecto$', click=True)
    step('blocks-saved', r'(/give @s .*lunatest|^Copiar comando$)')
    record('block-created', case='reinstall', name='LunaTest')


def run():
    guard()
    previous = max(row['code'] for row in json.loads((HERE/'public.json').read_text()))
    identity = install(previous)
    set_language(shell, OUT)
    shell('am', 'start', '-W', '-n', PACKAGE+'/.Main')
    time.sleep(10)
    find('^Crear$', 'original', True)
    find('Seguir un ejemplo', 'original-workshop', True)
    find('^Crear proyecto$', 'example', True)
    find('Gema lunar|Personaliza la gema', 'created')
    check_project('before')
    for label in ('after', 'reinstall'):
        require(identity == install(CODE, True), 'App identity changed')
        require(launch(label+'-home'), 'Editor failed to start')
        verify_language(shell, OUT)
        check_project(label)
    check_block_creation()
    record('complete', sha256=cfg['sha256'])


if __name__ == '__main__':
    try:
        run()
    except Exception:
        (OUT/'failure.png').write_bytes(adb('exec-out', 'screencap', '-p', binary=True))
        raise

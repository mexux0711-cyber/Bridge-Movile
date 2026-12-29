"""Retain a real synthetic project across an update and a second installation."""
import json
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
    record('complete', sha256=cfg['sha256'])


if __name__ == '__main__':
    try:
        run()
    except Exception:
        (OUT/'failure.png').write_bytes(adb('exec-out', 'screencap', '-p', binary=True))
        raise

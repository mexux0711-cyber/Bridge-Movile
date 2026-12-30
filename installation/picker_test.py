"""Drive the signed WebView, Android chooser and a real external content provider.

Requires the disposable hosted emulator from installation/boot.sh. No simulated
FileList, privileged app inspection or interaction with a user's phone is used.
"""
import hashlib
import re
import subprocess
import time
from xml.etree import ElementTree as ET

from designer_test import locate, rect, scroll, snapshot, step, tap, tree
from emulator import (CODE, INPUT, OUT, PACKAGE, adb, cfg, guard, install, launch,
                      record, require, require_uninterrupted, shell)
from entity_test import type_name

LAB = 'test.superiorbridge.picker'
MIXED = r'^(?:Import model, PNG or animations|Import resources|Importar modelo, PNG o animaciones|Importar recursos)$'
OTHER = r'^Choose with another app$'


def external_button(name, pattern, *, chooser=False):
    """Follow a visible chooser entry, without assuming the resolver's package name."""
    for attempt in range(8):
        time.sleep(1)
        try:
            doc = tree(name)
        except (ET.ParseError, RuntimeError, subprocess.TimeoutExpired):
            continue
        for node in doc.iter('node'):
            owner = node.get('package')
            if not owner or owner == PACKAGE:
                continue
            if (chooser and owner == LAB) or (not chooser and owner != LAB):
                continue
            if not rect(node) or node.get('enabled') == 'false':
                continue
            label = next((s for s in (node.get('text', ''), node.get('content-desc', ''))
                          if re.search(pattern, s, re.I)), None)
            if label is None:
                continue
            if not chooser:
                require(any(n.get('text') == 'android.intent.action.GET_CONTENT multiple=true'
                            and n.get('package') == LAB for n in doc.iter('node')),
                        'Fixture did not receive the multi-select GET_CONTENT request')
            snapshot(name)
            record('external-control', case=name, owner=owner, label=label)
            tap(node)
            return
        if chooser and attempt in (2, 5):
            # A collapsed resolver can hide the full list below its first row.
            width, height = map(int, re.findall(r'(\d+)x(\d+)', shell('wm', 'size'))[-1])
            shell('input', 'swipe', str(width//2), str(height*4//5),
                  str(width//2), str(height//4), '350')
    raise RuntimeError('Missing chooser or fixture control at '+name)


def pick(label, action):
    step(label+'-mixed', MIXED, click=True, scrollable=True)
    panel = step(label+'-panel', OTHER)
    require(locate(panel, r'^Browse files$') is not None, 'Missing document picker')
    require(locate(panel, r'^Select multiple files') is not None, 'Missing multiple choice')
    tap(locate(panel, OTHER))
    external_button(label+'-chooser', r'\bBrisa Lab\b', chooser=True)
    external_button(label+'-app', '^'+re.escape(action)+'$')


def expect_return(name, control):
    # A file-input cancel bubbles in WebView. It must not be interpreted as
    # dismissing the enclosing editor, even when its draft is still dirty.
    prompt = r'Keep a local draft and close Entity Designer|Conservar un borrador local y cerrar Entity Designer'
    doc = step(name, control+'|'+prompt)
    require(locate(doc, prompt) is None, 'Cancelling the picker tried to close Entity Designer at '+name)
    require(locate(doc, control) is not None, 'Missing previous import control at '+name)
    record('picker-return', case=name, editorOpen=True)


def assert_review():
    # Both JSON names must survive the provider, WebView and project plan.
    # The PNG copy uses the smaller alphabet supported by texture references.
    needed = {'models/entity/Brísa azul.geo.json', 'animations/Brísa azul.animation.json',
              'textures/entity/brisa_azul.png'}
    for i in range(8):
        name = 'picker-changes-'+str(i)
        time.sleep(1)
        try:
            doc = tree(name)
        except (ET.ParseError, RuntimeError, subprocess.TimeoutExpired):
            continue
        labels = [n.get(key, '') for n in doc.iter('node') if n.get('package') == PACKAGE
                  for key in ('text', 'content-desc')]
        found = {p for p in needed if any(p in label for label in labels)}
        if found:
            snapshot(name)
            record('proposed-copies', resources=sorted(found))
            needed -= found
        if not needed:
            return
        scroll(doc)
    raise RuntimeError('Missing imported project copies '+str(sorted(needed)))


def exercise():
    require(launch('picker-launch'), 'Editor failed to start')
    step('picker-create', r'^(Create|Crear)$', click=True)
    step('picker-workshop', r'^Entity Designer$', click=True, scrollable=True)
    type_name('picker-project', 'PickerTrial')
    step('picker-project-start', r'^(Create project|Crear proyecto)$', click=True)
    step('picker-gallery', r'^(Create an entity|Crear una entidad)$', attempts=12)
    step('picker-blank', r'^(Blank|En blanco)\b', click=True, scrollable=True)
    type_name('picker-name', 'Luna')
    step('picker-named', r'^pickertrial:luna$')
    step('picker-model', r'^(Model|Modelo)$', click=True)

    pick('picker-cancel', 'Cancel fixture')
    expect_return('picker-returned', MIXED)
    pick('picker-slow', 'Start slow stream')
    progress = step('picker-progress', r'1 / 1')
    cancel = locate(progress, r'^Cancel$')
    require(cancel is not None, 'Missing cancellation during transfer')
    require('open 3 Waiting.geo.json' in shell('logcat', '-d', '-s', 'BrisaLab:I'),
            'No evidence of a pending provider read')
    tap(cancel)
    expect_return('picker-resumed', MIXED)
    pick('picker-batch', 'Return Brisa files')
    step('picker-geometry', r'geometry\.brisa\.brisa\b', scrollable=True, attempts=12)
    log = shell('logcat', '-d', '-s', 'BrisaLab:I')
    for i, expected in enumerate(('geo.json application/octet-stream',
                                  'animation.json text/plain', 'png application/zip')):
        require(f'open {i} Brísa azul.{expected}' in log, 'Provider did not serve '+expected)
    record('picker-read', streams=3, sizes='unknown', wrongMime=True,
           dataAndClipOverlap=True, temporaryReadOnly=True)

    step('picker-texture', r'^(Textures|Texturas)$', click=True)
    step('picker-png', r'^(Import PNG|Importar PNG)$', click=True)
    step('picker-image-panel', r'^Choose from gallery$')
    step('picker-dismiss', r'^Cancel$', click=True)
    expect_return('picker-after-panel', r'^(Import PNG|Importar PNG)$')
    step('picker-review', r'^(Review & save|Revisar y guardar)$', click=True)
    step('picker-proposed', r'^(Review changes|Revisar cambios)$')
    assert_review()
    step('picker-apply', r'^(Save files|Guardar archivos)$', click=True)
    step('picker-saved', r'^(Entity saved|Entidad guardada)$', attempts=12)
    step('picker-command', r'^/summon\s+pickertrial:luna$', scrollable=True)
    require(shell('pidof', PACKAGE, check=False), 'Editor exited after importing')
    require_uninterrupted()


def run():
    OUT.mkdir(parents=True, exist_ok=True)
    guard()
    require(LAB not in shell('pm', 'list', 'packages', LAB), 'Expected a fresh test device')
    try:
        candidate = INPUT/f'{CODE}.apk'
        digest = hashlib.sha256(candidate.read_bytes()).hexdigest()
        require(digest == cfg['sha256'] and candidate.stat().st_size == cfg['size'],
                'Unexpected editor APK')
        install(CODE)
        fixture = INPUT.parent/'picker-fixture.apk'
        require('Success' in adb('install', str(fixture)), 'Cannot install Brisa Lab')
        shell('settings', 'put', 'global', 'animator_duration_scale', '0')
        record('picker-fixture', package=LAB, sha256=hashlib.sha256(fixture.read_bytes()).hexdigest())
        exercise()
        record('complete', case='external-picker', code=CODE, sha256=digest)
    except Exception as exc:
        record('picker-failed', message=str(exc)[:500])
        for capture in (snapshot, tree):
            try:
                capture('picker-failed')
            except Exception as error:
                record('evidence-failed', error=str(error)[:200])
        raise


if __name__ == '__main__':
    run()

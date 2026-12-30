"""Save a peaceful entity through the signed Android app on a fresh hosted AVD.

Selectors follow the accessible labels in creator-ui.js, entity-rules.js and
entity-editor.js. The hosted image uses English. Spanish labels are accepted
for the same controls. No private project files are read by this test.
"""
import hashlib
import re
import time

from designer_test import snapshot, step, tree
from emulator import (CODE, INPUT, OUT, PACKAGE, cfg, guard, install, launch,
                      record, require, require_uninterrupted, shell)


PROJECT = 'BrisaTrial'
NAME = 'Brisa'
IDENTIFIER = 'brisatrial:brisa'


def type_name(screen, value):
    # On Quick Start the optional settings are collapsed. In General the
    # display name is the first visible EditText, above the Families field.
    step(screen, '', role=r'EditText$', click=True)
    shell('input', 'text', value)
    time.sleep(1)
    if re.search(r'(?:mInputShown|mIsInputViewShown)=true\b',
                 shell('dumpsys', 'input_method', check=False)):
        shell('input', 'keyevent', 'KEYCODE_BACK')


def exercise():
    require(launch('entity-launch'), 'Editor failed to start')
    step('entity-create', r'^(?:Create|Crear)$', click=True)
    # This is the dedicated first-project action, not the adjacent UI Designer.
    step('entity-workshop', r'^Entity Designer$', click=True, scrollable=True)
    type_name('entity-project', PROJECT)
    step('entity-project-named', re.escape(PROJECT), role=r'EditText$')
    step('entity-project-create', r'^(?:Create project|Crear proyecto)$', click=True)
    step('entity-gallery', r'^(?:Create an entity|Crear una entidad)$', attempts=12)
    # The card may expose its description as part of the same accessible name.
    step('entity-peaceful', r'^(?:Peaceful creature|Criatura pacífica)\b',
         click=True, scrollable=True)
    type_name('entity-display-name', NAME)

    # The input placeholder already says Brisa. Only entering a real name
    # produces the complete namespace and slug in the live identifier.
    step('entity-identifier', '^'+re.escape(IDENTIFIER)+'$')
    # Guided, Nodes and Test are disabled until a graph is selected.
    # Run one real simulation step, then undo before saving peaceful Brisa.
    step('entity-behavior', r'^(?:Behavior|Comportamiento)\s*›$', click=True, scrollable=True)
    guardian = r'^Vigía\s*·\s*Guardi(?:an|án)\b'
    step('entity-behavior-template', guardian, click=True)
    step('entity-behavior-guided', r'^(?:Guided|Guiado)$')
    step('entity-behavior-test', r'^(?:Test|Probar)$', click=True)
    step('entity-behavior-step', r'^(?:Step|Paso)$', click=True)
    step('entity-behavior-watch', r'A\s*·\s*(?:Watch|Vigilar)\s*·\s*0[.,]1\s*s')
    step('entity-behavior-undo', r'^↶$', click=True)
    step('entity-behavior-restored', guardian)
    record('entity-behavior', mode='native', state='watch', elapsed=0.1, undo=True)
    step('entity-review', r'^(?:Review & save|Revisar y guardar)$', click=True)
    step('entity-changes', r'^(?:Review changes|Revisar cambios)$')
    step('entity-apply', r'^(?:Save files|Guardar archivos)$', click=True)
    step('entity-saved', r'^(?:Entity saved|Entidad guardada)$', attempts=12)
    step('entity-summon', r'^/summon\s+'+re.escape(IDENTIFIER)+'$', scrollable=True)
    require(shell('pidof', PACKAGE, check=False), 'App exited after entity save')
    require_uninterrupted()
    record('entity-saved', project=PROJECT, template='peaceful',
           displayName=NAME, identifier=IDENTIFIER, command='/summon '+IDENTIFIER)
    # Start from the saved actor. Exercise the actual WebView controls and
    # make an unassigned clip without disturbing the existing idle alias.
    step('entity-again', r'^(?:Edit again|Seguir editando)$', click=True)
    step('entity-animations', r'^(?:Animations|Animaciones)\s*›$', click=True, scrollable=True)
    step('entity-motion-create', r'^(?:Create animation|Crear animación)$', click=True, scrollable=True)
    # WebView exposes off-screen children below the Pose sheet. Their
    # unscrolled coordinates would seek the timeline instead of adding a key.
    step('entity-key', r'^(?:Add key|Añadir clave)$', scrollable=True, click=True,
         above=r'^(?:Play|Reproducir)$')
    step('entity-key-added', r'^(?:Replace key|Reemplazar clave)$', scrollable=True)
    step('entity-clip-review', r'^(?:Review & save|Revisar y guardar)$', click=True)
    step('entity-clip-path', r'brisa_look_around\.animation\.json', scrollable=True)
    step('entity-clip-commit', r'^(?:Save files|Guardar archivos)$', click=True)
    step('entity-clip-saved', r'^(?:Entity saved|Entidad guardada)$', attempts=12)
    require_uninterrupted()
    record('entity-clip-saved', identifier=IDENTIFIER, assigned=False)


def run():
    OUT.mkdir(parents=True, exist_ok=True)
    # Never capture evidence or change settings until the existing guard has
    # checked the runner, emulator serial, virtual hardware and clean install.
    guard()
    try:
        apk = INPUT / f'{CODE}.apk'
        digest = hashlib.sha256(apk.read_bytes()).hexdigest()
        require(digest == cfg['sha256'] and apk.stat().st_size == cfg['size'],
                'Unexpected candidate APK')
        install(CODE)
        # Ask this disposable emulator for reduced motion before WebView starts.
        # UI Automator needs an idle accessibility tree to inspect the editor.
        shell('settings', 'put', 'global', 'animator_duration_scale', '0')
        record('entity-profile', animatorScale=shell(
            'settings', 'get', 'global', 'animator_duration_scale'))
        exercise()
        record('complete', case='entity-designer', code=CODE, sha256=digest)
    except Exception as error:
        record('entity-failed', message=str(error)[:500])
        for kind, capture in [('screenshot', snapshot), ('tree', tree)]:
            try:
                capture('entity-failure')
            except Exception as missing:
                record('entity-evidence-unavailable', kind=kind, message=str(missing)[:200])
        raise


if __name__ == '__main__':
    run()

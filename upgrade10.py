"""Use the original APK web assets on the same origin and browser profile across an upgrade."""
from io import BytesIO
import json
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from playwright.sync_api import sync_playwright
from transfer9 import launch, prepare, confirm, export, choose, TEMPLATES, tap


def upgrade(previous, current):
    with TemporaryDirectory(prefix='bridge-upgrade-') as temp,sync_playwright() as pw:
        profile=Path(temp)/'device'
        with launch(pw,profile,previous) as old:
            _,_,expected=prepare(old)
            templates=old.evaluate(TEMPLATES)
            assert templates
        with launch(pw,profile,current,fresh=False) as new:
            confirm(new,expected)
            assert new.evaluate(TEMPLATES)==templates
            print('Same profile preserved project, pack hashes, cards and personal template.')
            tap(new,'Configuración del addon')
            tap(new,'Añadir control')
            tap(new,'Interruptor')
            new.get_by_label('Nombre visible',exact=True).fill('Activar habilidades')
            tap(new,'Aplicar al borrador')
            tap(new,'Revisar migración')
            tap(new,'Ver cambios')
            new.get_by_role('button',name='Migrar y guardar',exact=True).click()
            new.get_by_text('Cambios guardados',exact=True).wait_for()
            tap(new,'Proyectos')
            backup=export(new,'Guardar copia .brproject','.brproject')
            key='bridge-mobile-BP-v2-backup.json'
            with ZipFile(BytesIO(backup['buffer'])) as archive:
                manifest=json.loads(archive.read('BP/manifest.json'))
                assert manifest['format_version']==3
                assert manifest['settings'][0]['text']=='Activar habilidades'
                assert key in archive.namelist()
            addon=export(new,'Exportar .mcaddon','.mcaddon')
            with ZipFile(BytesIO(addon['buffer'])) as archive:
                paths=archive.namelist()
                assert not any('bridge-mobile-' in name for name in paths)
                bp=next(n for n in paths if n.endswith(' BP/manifest.json'))
                exported=json.loads(archive.read(bp))
                assert exported['settings']==manifest['settings']
                assert exported['format_version']==3
            print('Exported V3 .mcaddon excludes recovery data. .brproject includes recovery data.')
        with launch(pw,Path(temp)/'import',current) as fresh:
            choose(fresh,'Abrir copia .brproject',backup)
            fresh.get_by_text('Mis creaciones',exact=True).wait_for()
            tap(fresh,'Configuración del addon')
            fresh.get_by_text('Activar habilidades',exact=True).wait_for()
            fresh.get_by_text('Importar y restaurar',exact=True).click()
            tap(fresh,'Revertir migración')
            tap(fresh,'Revertir migración')
            fresh.get_by_text('Cambios guardados',exact=True).wait_for()
            tap(fresh,'Crear')
            fresh.get_by_text('Mis creaciones',exact=True).wait_for()
            confirm(fresh,expected)
            print('Fresh import and V2 reversal restored the original files and editable cards.')


if __name__=='__main__':
    upgrade(Path(sys.argv[1]).resolve(), Path(sys.argv[2]).resolve())

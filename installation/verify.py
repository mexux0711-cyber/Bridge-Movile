"""Cross-platform, fail-closed verification of a final APK, including its compiled manifest."""
import argparse
import hashlib
import io
import json
import os
from pathlib import Path
import re
import struct
import subprocess
import zipfile
import zlib
from xml.etree import ElementTree as ET

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
CERT = '2260a257037a121715295a7964a1ec986c4c5f9a0858c5d70dbba3b488ba9a4b'
PACKAGE = 'app.ime.bridgemobile'
HISTORY = json.loads((HERE/'public.json').read_text())
TOOLS = ROOT/('bin/win/android-15' if os.name == 'nt' else 'bin/android-15')
NS = '{http://schemas.android.com/apk/res/android}'
# Most UI Designer resources load lazily after project startup. Scanning the
# script tags alone would miss the first editor open, forms worker and examples.
DESIGNER = tuple('assets/ui-'+name+'.js' for name in (
    'designer', 'canvas', 'model', 'forms', 'forms-worker', 'json', 'strings',
    'project', 'action-board', 'inspector', 'studio'
)) + ('assets/ui-canvas.css', 'assets/ui-studio.css', 'assets/img/sb_pixel.png', 'assets/img/sb_gem.png')


ENTITY = tuple('assets/'+m+'.js' for m in ['entity-designer','entity-strings','entity-rules','entity-resources','entity-view','entity-project','entity-paint','entity-editor','entity-panels','entity-measure', 'library-core', 'library-core-graph', 'library-core-plan', 'library-store', 'library-ui', 'entity-ai-machine', 'entity-ai-model', 'entity-ai-output', 'entity-ai-runtime', 'entity-ai-ui', 'entity-ai-ui-canvas', 'entity-ai-ui-inspector', 'entity-ai-ui-test', 'entity-ai-ui-tools', 'library-ai']) + ('assets/entity-editor.css','assets/entity-view.css') + ('assets/entity-ai.css','assets/library.css', 'assets/library-index.json', 'assets/library-f3886c267fc46bc8f274b09fcbac7cd0ccbb5590e0f9079455aad696447f6d93.brresource.json')

# The timeline is lazy. A successful editor launch cannot detect a missing
# module or a stale copy in a signed APK.
ANIMATION = tuple('assets/'+name for name in (
    'animation-editor.js', 'animation-editor.css', 'animation-keys.js',
    'entity-clips.js', 'animation-timeline.js'
))


def run(*cmd):
    return subprocess.check_output(list(map(str, cmd))).decode('utf8').replace('\r\n', '\n')


def check(condition, reason):
    if not condition:
        raise ValueError(reason)


def beta_number(value):
    """Keep patch numbers as strings in public.json so 17.10 remains distinct from 17.1."""
    parts = str(value).split('.')
    check(len(parts) in (1, 2) and all(p.isdecimal() for p in parts), 'Invalid beta')
    return int(parts[0]), int(parts[1]) if len(parts) > 1 else 0


def metadata():
    src = ET.parse(ROOT/'app/AndroidManifest.xml').getroot()
    code = int(src.get(NS+'versionCode'))
    name = src.get(NS+'versionName')
    check(src.get('package') == PACKAGE, 'Changed release ID')
    check(code > max(i['code'] for i in HISTORY), 'Reused or downgraded versionCode')
    check(beta_number(name.split('-beta')[1]) > max(beta_number(i['beta']) for i in HISTORY), 'Increment the beta')
    return code, name


def inspect_archive(z, current):
    names = z.namelist()
    check(len(set(names)) == len(names) and z.testzip() is None, 'Duplicate entry or failed CRC')
    check(not any(p.startswith(('lib/', '/')) or p.endswith('.so') or '..' in p.split('/') or '\\' in p
                  for p in names), 'Unexpected native library or unsafe path')
    check(z.getinfo('resources.arsc').compress_type == zipfile.ZIP_STORED, 'Compressed resource table')
    check([n for n in names if n.endswith('.dex')] == ['classes.dex'], 'Unexpected DEX layout')
    dex = z.read('classes.dex')
    check(dex[:8] == b'dex\n038\0' and struct.unpack_from('<I', dex, 32)[0] == len(dex)
          and struct.unpack_from('<I', dex, 8)[0] == zlib.adler32(dex[12:])
          and dex[12:32] == hashlib.sha1(dex[32:]).digest(), 'Invalid DEX')
    if current:
        for cls in ('Main', 'TextEditor', 'Language', 'DeployProvider', 'MinecraftTarget', 'ScriptDocuments', 'ImportPicker', 'ImportProvider', 'ImportStore', 'MemoryPolicy', 'ProjectRescue', 'RescueArchive', 'RescuePage'):
            check(('Lapp/ime/bridgemobile/'+cls+';').encode() in dex, 'Missing '+cls)
        expected = {n[4:] for n in json.loads((ROOT/'dependencies.json').read_text()) if n.startswith('app/')}
        expected.update('assets/'+n for n in ['index.html', 'android.js', 'assets/toolbar.json', 'packages.zip',
                                               'catalog.json', 'live-ui.js', 'workshop.js', 'quality-ui.js'])
        links = re.findall(r'(?:src|href)="/?([^"/:][^"]+\.(?:js|css))"', z.read('assets/index.html').decode())
        check('ui-designer.js' in links, 'UI Designer launcher is not linked')
        expected.update('assets/'+dep for dep in links)
        check('entity-designer.js' in links, 'Entity Designer launcher is not linked')
        check(b'SBEntities?.menu' in z.read('assets/assets/main-eeb31a7b.js'), 'Missing Entity Designer menu')
        check(b'SBLibrary?.menu' in z.read('assets/assets/main-eeb31a7b.js'), 'Missing Library menu')
        expected.update(DESIGNER + ENTITY + ANIMATION)
        for path in expected:
            check(path in names and z.getinfo(path).file_size, 'Missing editor dependency '+path)
        blocks = tuple('assets/'+name+'.js' for name in (
            'custom-block','custom-block-ui','custom-guide','custom-ast','script-diagnostics','script-worker','block-review','block-assist','placement-source','block-visual','block-preview','blocks','quality-core','bedrock-rules',
            'code-rescue','live-compile','live-state','live-sync','live-ui','workshop','creator-ui','android'))
        for path in DESIGNER + ENTITY + ANIMATION + blocks:
            source = (ROOT/'app'/path).read_bytes()
            payload = z.read(path)
            if path.endswith(('.js', '.css')):
                source = source.replace(b'\r\n', b'\n')
                payload = payload.replace(b'\r\n', b'\n')
            check(source == payload, ('Stale UI Designer asset ' if path in DESIGNER else 'Stale editor asset ')+path)
        lang = json.loads(z.read('assets/assets/toolbar.json'))
        check(lang['languages'] and lang['strings']['en'], 'Missing localization')
        label = 'Superior Bridge · beta '+metadata()[1].split('-beta')[1]
        check(lang['strings']['en'].get(label) == label, 'Stale Android version label')
        with zipfile.ZipFile(io.BytesIO(z.read('assets/packages.zip'))) as packages:
            check(packages.namelist() and packages.testzip() is None, 'Invalid offline packages')
    return dict(entries=len(names), dexBytes=len(dex), dexVersion='038', nativeLibraries=0,
                stored=sum(i.compress_type == 0 for i in z.infolist()),
                resourcesSHA256=hashlib.sha256(z.read('resources.arsc')).hexdigest())


def inspect_manifest(xml, package, imports=True):
    expected = [('.DeployProvider', 'deploy', '0xffffffff')]
    if imports:
        expected.append(('.ImportProvider', 'imports', '0x0'))
    nodes = xml.split('E: provider ')[1:]
    check(len(nodes) == len(expected) == xml.count('android:authorities('), 'Unexpected provider or authority count')
    for node, (name, suffix, grant) in zip(nodes, expected):
        provider = node.split('E: ')[0]
        check(name+'"' in provider and '="'+package+'.'+suffix+'"' in provider
              and re.search(r'android:exported.*0x0$', provider, re.M)
              and re.search(r'android:grantUriPermissions.*\)'+grant+'$', provider, re.M), 'Invalid provider '+name)
    check(xml.count('E: activity ') == 2 and re.findall(r'android:exported.*\)(0x\w+)', xml)
          == ['0xffffffff', '0x0'] + ['0x0']*len(expected), 'Invalid component visibility')
    check('android.intent.action.VIEW' in xml and 'android.intent.category.LAUNCHER' in xml
          and 'com.mojang.minecraftpe' in xml and '="content"' in xml, 'Missing intent handling')
    check(not re.search(r'E: (service|receiver|uses-library|uses-feature|uses-split|activity-alias) |'
                        r'android:(testOnly|debuggable|sharedUserId|isSplitRequired|maxSdkVersion)\(', xml),
          'Unexpected component, split, hardware or installation constraint')


def inspect(apk, mode='release', previous=None):
    digest = hashlib.sha256(apk.read_bytes()).hexdigest()
    if previous:
        code, name = previous['code'], '2.7.54-beta'+str(previous['beta'])
        check(digest == previous['sha256'] and apk.stat().st_size == previous['size'], 'Not the public binary')
    else:
        code, name = metadata()
    local = mode == 'local'
    pkg = PACKAGE + ('.dev' if local else '')
    with zipfile.ZipFile(apk) as z:
        stats = inspect_archive(z, previous is None)
    suffix = '.exe' if os.name == 'nt' else ''
    run(TOOLS/('zipalign'+suffix), '-c', '-P', '16', '4', apk)
    aapt = TOOLS/('aapt'+suffix)
    info = run(aapt, 'dump', 'badging', apk)
    check(info.startswith(f"package: name='{pkg}' versionCode='{code}' versionName='{name}'")
          and "sdkVersion:'26'" in info and "targetSdkVersion:'35'" in info and "compileSdkVersion='35'" in info,
          'Unexpected APK identity or SDK')
    check("launchable-activity: name='"+PACKAGE+".Main'" in info and 'native-code:' not in info
          and ' split=' not in info, 'Invalid launcher or universal package')
    xml = run(aapt, 'dump', 'xmltree', apk, 'AndroidManifest.xml')
    resources = run(aapt, 'dump', 'resources', apk)
    if not previous or beta_number(previous['beta']) >= (14, 0):
        inspect_manifest(xml, pkg, code >= 21)
        check(re.findall(r"uses-permission: name='([^']+)'", info) == ['android.permission.INTERNET'],
              'Unexpected permissions')
        check('mipmap/ic_launcher' in resources and 'drawable/splash_mark' in resources, 'Missing launcher')
        for api in (26, 33):
            icon = run(aapt, 'dump', 'xmltree', apk, f'res/mipmap-anydpi-v{api}/ic_launcher.xml')
            for layer in ['adaptive-icon', 'background', 'foreground']+(['monochrome'] if api == 33 else []):
                check('E: '+layer+' ' in icon, 'Missing icon layer '+layer)
    if mode != 'unsigned':
        signatures = run('java', '-jar', TOOLS/'lib/apksigner.jar', 'verify', '--verbose', '--print-certs', apk)
        certs = re.findall(r'^Signer #\d+ certificate SHA-256 digest: (\w+)', signatures, re.M)
        check(len(certs) == 1 and (certs[0] == CERT) != local, 'Unexpected signing certificate')
        schemes = re.findall(r'^Verified using (v[\d.]+) scheme .*: true', signatures, re.M)
        check({'v2', 'v3'} <= set(schemes), 'Missing signature scheme')
        stats.update(certificate=certs[0], schemes=schemes)
    return dict(package=pkg, name=name, code=code, size=apk.stat().st_size, sha256=digest,
                minSdk=26, targetSdk=35, compileSdk=35, providers=xml.count('E: provider '), **stats)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('apk', type=Path)
    parser.add_argument('--mode', choices=['release', 'local', 'unsigned', 'history'], default='release')
    args = parser.parse_args()
    old = None
    if args.mode == 'history':
        sha = hashlib.sha256(args.apk.read_bytes()).hexdigest()
        old = next((row for row in HISTORY if row['sha256'] == sha), None)
        check(old, 'Unknown historical APK')
    print(json.dumps(inspect(args.apk, args.mode, old)))

"""Shared package naming, development isolation and final signing step."""
from getpass import getpass
import json
import os
from pathlib import Path
import subprocess
import sys
from xml.etree import ElementTree as ET

from verify import ROOT, NS, PACKAGE, TOOLS, inspect, metadata


def manifest(mode):
    metadata()
    if mode != 'local':
        return ROOT/'app/AndroidManifest.xml'
    ET.register_namespace('android', NS[1:-1])
    src = ET.parse(ROOT/'app/AndroidManifest.xml')
    src.getroot().set('package', PACKAGE+'.dev')
    app = src.find('application')
    app.set(NS+'label', 'Superior Bridge Dev')
    for child in app:
        name = child.get(NS+'name', '')
        if name.startswith('.'):
            child.set(NS+'name', PACKAGE+name)
    for provider in app.findall('provider'):
        authority = provider.get(NS+'authorities')
        provider.set(NS+'authorities', authority.replace(PACKAGE+'.', PACKAGE+'.dev.', 1))
    output = ROOT/'build/dev/AndroidManifest.xml'
    output.parent.mkdir(exist_ok=True, parents=True)
    src.write(output, encoding='utf-8')
    return output


def finish(mode, aligned):
    if mode == 'unsigned':
        print(json.dumps(inspect(aligned, mode)))
        return
    if mode == 'release':
        key = Path(os.environ.pop('BRIDGE_KEYSTORE', '')).resolve()
        if not key.is_file() or ROOT in key.parents:
            sys.exit('BRIDGE_KEYSTORE must point to the original key outside this checkout')
        password = os.environ.pop('KEY_PASS', '') or getpass('Existing signing password: ')
        alias = 'mobile'
        output = ROOT/('SuperiorBridge-'+metadata()[1].split('-')[-1]+'.apk')
    elif mode == 'local':
        # Disposable development identity. Never pass a release password to this process.
        key = ROOT/'build/dev/test.p12'
        alias = 'local'
        password = 'development-only'
        output = ROOT/'build/SuperiorBridge-dev.apk'
        if not key.exists():
            settings = subprocess.check_output(['java', '-XshowSettings:properties', '-version'],
                                               stderr=subprocess.STDOUT, text=True, errors='replace')
            home = next(line.split(' = ', 1)[1] for line in settings.splitlines()
                        if line.strip().startswith('java.home = '))
            keytool = Path(home)/'bin'/('keytool.exe' if os.name == 'nt' else 'keytool')
            subprocess.run([keytool, '-genkeypair', '-keystore', key, '-alias', alias, '-keyalg', 'RSA',
                            '-keysize', '3072', '-validity', '3650', '-dname', 'CN=Superior Bridge Dev',
                            '-storepass:env', 'DEV_PASS'], check=True, env={**os.environ, 'DEV_PASS': password})
    else:
        raise ValueError('Unknown build mode')
    signed = aligned.with_name('candidate.apk')
    subprocess.run(['java', '-jar', TOOLS/'lib/apksigner.jar', 'sign', '--ks', key,
                    '--ks-key-alias', alias, '--ks-pass', 'env:KEY_PASS', '--v4-signing-enabled', 'false',
                    '--out', signed, aligned], env={**os.environ, 'KEY_PASS': password}, check=True)
    result = inspect(signed, mode)
    signed.replace(output)
    (ROOT/'build'/f'{output.stem}.json').write_text(json.dumps(result, indent=2)+'\n')
    print(output.name, json.dumps(result))


if __name__ == '__main__':
    action, mode = sys.argv[1:3]
    if action == 'manifest':
        print(manifest(mode))
    elif action == 'finish':
        finish(mode, Path(sys.argv[3]))
    else:
        sys.exit('Expected manifest or finish')

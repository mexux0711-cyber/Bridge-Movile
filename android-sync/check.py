"""Run host tests. Pass the actual APK to include DEX, manifest and packaged JS checks."""
import os
import subprocess
import sys
import tempfile
from pathlib import Path
from xml.etree import ElementTree
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
HERE = ROOT / 'android-sync'
TOOLS = ROOT / ('bin/win/android-15' if os.name == 'nt' else 'bin/android-15')
APK = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else None


def run(*args, capture=False):
    return subprocess.run(list(map(str, args)), cwd=ROOT, check=True, capture_output=capture).stdout


def require(ok, reason):
    if not ok:
        raise RuntimeError(reason)


def check_manifest():
    ns = '{http://schemas.android.com/apk/res/android}'
    manifest = ElementTree.parse(ROOT / 'app/AndroidManifest.xml')
    permissions = [item.get(ns+'name') for item in manifest.findall('uses-permission')]
    require(permissions == ['android.permission.INTERNET'], 'Review additional app permissions')
    require([item.get(ns+'name') for item in manifest.findall('queries/package')] == ['com.mojang.minecraftpe'],
            'Only query the official Android game package')
    provider = manifest.find('application/provider')
    require(provider is not None and provider.get(ns+'name') == '.DeployProvider'
            and provider.get(ns+'authorities') == 'app.ime.bridgemobile.deploy'
            and provider.get(ns+'exported') == 'false' and provider.get(ns+'grantUriPermissions') == 'true',
            'Quick Deploy provider must be private and support individual URI grants')
    return manifest


def check_package(apk, temp, manifest, source):
    with ZipFile(apk) as data:
        dex = data.read('classes.dex')
        for cls in ('MinecraftTarget', 'MinecraftStorage', 'DeployProvider', 'PackFiles'):
            require(('Lapp/ime/bridgemobile/'+cls+';').encode() in dex, cls+' missing from DEX')
        for marker in ('connectMinecraftTarget', 'LiveSyncUI', 'com.mojang.minecraftpe', 'development_behavior_packs'):
            require(marker.encode() in dex, marker+' missing from DEX')
        raw = data.read('assets/android.js')
        require(raw == source.read_bytes(), 'Packaged Android adapter differs from this checkout')
        require(b'/android.js' in data.read('assets/index.html'), 'Packaged editor does not load Android adapter')
        target = temp / 'android.js'
        target.write_bytes(raw)
    aapt = TOOLS / ('aapt.exe' if os.name == 'nt' else 'aapt')
    info = run(aapt, 'dump', 'badging', apk, capture=True).decode('utf8')
    for key in ('versionName', 'versionCode'):
        value = manifest.getroot().get('{http://schemas.android.com/apk/res/android}'+key)
        require(key+"='"+value+"'" in info, 'APK '+key+' differs from source')
    xml = run(aapt, 'dump', 'xmltree', apk, 'AndroidManifest.xml', capture=True)
    for marker in (b'com.mojang.minecraftpe', b'app.ime.bridgemobile.deploy', b'.DeployProvider'):
        require(marker in xml, 'Check the packaged provider or package queries')
    print('APK contains the Android Live Sync implementation and matching adapter.', flush=True)
    return target


def main():
    manifest = check_manifest()
    with tempfile.TemporaryDirectory(dir=HERE, prefix='.test-') as directory:
        temp = Path(directory)
        source = ROOT / 'app/assets/android.js'
        if APK:
            source = check_package(APK, temp, manifest, source)
        run('node', HERE/'port-test.mjs', source)
        run('javac', '-encoding', 'UTF-8', '-d', temp, 'app/PackFiles.java', HERE/'PackFilesTest.java')
        run('java', '-cp', temp, 'app.ime.bridgemobile.PackFilesTest', temp)


if __name__ == '__main__':
    main()

"""Build Brisa Lab for a disposable test emulator with SDK 35 tools.

No release key is used. The disposable test key lives only in the temporary
build directory. None of this fixture is included in the editor's APK.
"""
import hashlib
import os
from pathlib import Path
import secrets
import subprocess
from tempfile import TemporaryDirectory
from zipfile import ZipFile

SOURCE = Path(__file__).resolve().parent
ROOT = SOURCE.parents[1]
OUT = ROOT / 'build'
RESOURCES = ('RP/models/entity/brisa.geo.json', 'RP/animations/brisa.animation.json',
             'RP/textures/entity/brisa_skin_1.png')


def build():
    win = os.name == 'nt'
    if win:
        sdk = ROOT / 'bin'
        tools, api = sdk / 'win/android-15', sdk / 'api.jar'
    else:
        sdk = Path(os.environ['ANDROID_HOME'])
        tools, api = sdk / 'build-tools/35.0.0', sdk / 'platforms/android-35/android.jar'

    def exe(name):
        return name+'.exe' if win else name

    def jdk(name):
        return Path(os.environ['JAVA_HOME']) / 'bin' / exe(name) if os.getenv('JAVA_HOME') else exe(name)

    def run(*args, **kwargs):
        subprocess.run(list(map(str, args)), check=True, **kwargs)

    OUT.mkdir(exist_ok=True)
    with TemporaryDirectory(dir=OUT) as temp:
        folder = Path(temp)
        assets, classes = folder/'assets', folder/'classes'
        assets.mkdir()
        classes.mkdir()
        with ZipFile(ROOT/'examples/Brisa.brproject') as project:
            for index, path in enumerate(RESOURCES):
                (assets/f'resource{index}').write_bytes(project.read(path))
        run(jdk('javac'), '-proc:none', '-encoding', 'UTF-8', '--release', 8,
            '-classpath', api, '-d', classes, *sorted(SOURCE.glob('*.java')))
        run(jdk('java'), '-cp', tools/'lib/d8.jar', 'com.android.tools.r8.D8',
            '--min-api', 26, '--lib', api, '--output', folder, *sorted(classes.rglob('*.class')))
        apk = folder/'fixture.apk'
        run(tools/exe('aapt'), 'package', '-M', SOURCE/'AndroidManifest.xml',
            '-I', api, '-A', assets, '-F', apk)
        with ZipFile(apk, 'a') as archive:
            archive.write(folder/'classes.dex', 'classes.dex')
        aligned = folder/'aligned.apk'
        run(tools/exe('zipalign'), '4', apk, aligned)
        key = folder/'lab.p12'
        env = dict(os.environ, LAB_PASS=secrets.token_hex(16))
        run(jdk('keytool'), '-genkeypair', '-storetype', 'PKCS12', '-keystore', key,
            '-storepass:env', 'LAB_PASS', '-alias', 'lab', '-keyalg', 'RSA', '-keysize', 2048,
            '-validity', '7', '-dname', 'CN=Ephemeral Picker Test', env=env)
        final = OUT/'picker-fixture.apk'
        signer = [jdk('java'), '-jar', tools/'lib/apksigner.jar']
        run(*signer, 'sign', '--ks', key, '--ks-pass', 'env:LAB_PASS', '--out', final, aligned, env=env)
        run(*signer, 'verify', final)
        print(final.name, hashlib.sha256(final.read_bytes()).hexdigest())


if __name__ == '__main__':
    build()

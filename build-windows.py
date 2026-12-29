"""Windows path for build.sh, using Google's Build Tools 35.0.0 and JDK 21."""
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import zipfile

ROOT = Path(__file__).resolve().parent
os.chdir(ROOT)
TOOLS = Path('bin/win/android-15')
WIN_URL = 'https://dl.google.com/android/repository/build-tools_r35_windows.zip'
WIN_SHA256 = '5753c679a1b90bcf6fbc9945a2ce39dfb9e74f1df0831a1e1866ae5b594326f0'
run = lambda *args, **kw: subprocess.run(list(map(str,args)), check=True, **kw)


def obtain(path, url, sha256):
    path = Path(path)
    if not path.exists():
        part = path.with_suffix(path.suffix+'.part')
        run('curl.exe','--proto','=https','--proto-redir','=https','-fsSL','--retry','2','-o',part,url)
        if hashlib.sha256(part.read_bytes()).hexdigest() != sha256:
            raise ValueError('Input digest mismatch for '+str(path))
        part.replace(path)
    if hashlib.sha256(path.read_bytes()).hexdigest() != sha256:
        raise ValueError('Input digest mismatch for '+str(path))


def main():
    if len(sys.argv)!=2 or sys.argv[1] not in ('--unsigned','--release','--local'):
        sys.exit('Use --local, --unsigned or --release on Windows.')
    mode = sys.argv[1][2:]
    password = os.environ.pop('KEY_PASS', None)
    key = Path(os.environ.pop('BRIDGE_KEYSTORE','')).resolve()
    if mode == "release" and (not key.is_file() or ROOT in key.parents):
        sys.exit('Set BRIDGE_KEYSTORE to the original keystore outside the repository.')
    if not __debug__:
        sys.exit('Keep Python assertions enabled.')
    Path('bin').mkdir(exist_ok=True)
    deps = json.loads(Path('dependencies.json').read_text())
    for name,spec in deps.items():
        if name!='bin/tools.zip':
            obtain(name, **spec)
    types = json.loads(Path('script-update/sources.json').read_text())
    if any(not (Path('script-update/types')/x['file']).is_file() for x in types):
        run(sys.executable,'fetch.py',cwd='script-update')
    obtain('bin/win-tools.zip',WIN_URL,WIN_SHA256)
    with zipfile.ZipFile('bin/win-tools.zip') as z:
        for name in ['aapt.exe','zipalign.exe','libwinpthread-1.dll','lib64/libwinpthread-1.dll',
                     'core-lambda-stubs.jar','lib/apksigner.jar','lib/d8.jar','NOTICE.txt']:
            z.extract('android-15/'+name,'bin/win')
    run(sys.executable,'-X','utf8','changes/prepare.py','--multi')
    run('node','beta9.cjs')
    run('node','changes/manifest-worker.cjs')
    java = (Path(os.environ['JAVA_HOME'])/'bin/java.exe' if os.environ.get('JAVA_HOME') else 'java')
    Path('build').mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(dir='build') as tmp:
        temp=Path(tmp)
        classes,dex=temp/'classes',temp/'dex'
        classes.mkdir()
        dex.mkdir()
        run(java,'-jar','bin/ecj.jar','-proc:none','-nowarn','-encoding','UTF-8','-1.8',
            '-bootclasspath',os.pathsep.join(['bin/api.jar',str(TOOLS/'core-lambda-stubs.jar')]),
            '-d',classes,*sorted(Path('app').glob('*.java')))
        run(java,'-cp',TOOLS/'lib/d8.jar','com.android.tools.r8.D8','--min-api',26,
            '--lib','bin/api.jar','--output',dex,*sorted(classes.rglob('*.class')))
        base,aligned=temp/'base.apk',temp/'aligned.apk'
        manifest=run(sys.executable,'installation/package.py','manifest',mode,capture_output=True,text=True).stdout.strip()
        run(TOOLS/'aapt.exe','package','-f','-M',manifest,'-I','bin/api.jar',
            '-S','app/res','-A','app/assets','-F',base)
        with zipfile.ZipFile(base,'a',compression=zipfile.ZIP_DEFLATED) as apk:
            apk.write(dex/'classes.dex','classes.dex')
        align=TOOLS/'zipalign.exe'
        run(align,'-f','4',base,aligned)
        run(align,'-c','4',aligned)
        aligned.replace('build/aligned.apk')
        sign_env = os.environ.copy()
        if mode == 'release':
            sign_env['BRIDGE_KEYSTORE'] = str(key)
            if password:
                sign_env['KEY_PASS'] = password
        run(sys.executable,'installation/package.py','finish',mode,'build/aligned.apk',env=sign_env)


if __name__=='__main__':
    main()

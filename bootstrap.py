"""Prepare the pinned inputs for Bridge Mobile beta 5. Run from the repository root."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import hashlib
import json
import subprocess
import sys
import os

ROOT = Path(__file__).resolve().parent
os.chdir(ROOT)


def checked(path, digest):
    return path.is_file() and hashlib.sha256(path.read_bytes()).hexdigest() == digest


def download(entry):
    name, spec = entry
    out = Path(name)
    if checked(out, spec['sha256']):
        return
    out.parent.mkdir(parents=True, exist_ok=True)
    tmp = out.with_suffix(out.suffix + '.part')
    try:
        subprocess.run(['curl', '--proto', '=https', '--proto-redir', '=https',
                        '--retry', '2', '--connect-timeout', '20', '--max-time', '150',
                        '--fail', '--silent', '--show-error', '--location',
                        '--output', str(tmp), spec['url']], check=True)
        if not checked(tmp, spec['sha256']):
            raise ValueError('SHA-256 mismatch')
        tmp.replace(out)
    except (ValueError, subprocess.CalledProcessError) as error:
        print(name, str(error), file=sys.stderr, flush=True)
        return name
    finally:
        tmp.unlink(missing_ok=True)


def main():
    if not __debug__:
        raise SystemExit('Use Python without -O to keep all build checks enabled.')
    inputs = json.loads(Path('dependencies.json').read_text())
    print('Verifying', len(inputs), 'pinned inputs...', flush=True)
    with ThreadPoolExecutor(max_workers=8) as pool:
        failed = list(filter(None, pool.map(download, inputs.items())))
    if failed:
        raise SystemExit('Unverified inputs: ' + ', '.join(failed))
    subprocess.run(['unzip', '-qo', 'bin/tools.zip', '-d', 'bin'], check=True)
    sources = json.loads(Path('script-update/sources.json').read_text())
    if not all(checked(Path('script-update/types')/r['file'],r['dts_sha256']) for r in sources):
        subprocess.run([sys.executable,'fetch.py'],cwd='script-update',check=True)
    subprocess.run([sys.executable,'changes/prepare.py','--multi'],check=True)
    print('Ready. Run bash build.sh.')


if __name__ == '__main__':
    main()

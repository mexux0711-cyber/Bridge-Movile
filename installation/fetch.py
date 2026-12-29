"""Fetch only pinned inputs. Never log authorization headers or redirect URLs."""
import hashlib
import json
import os
from pathlib import Path
import subprocess

here = Path(__file__).resolve().parent
dest = here.parent / 'build/incoming'
dest.mkdir(exist_ok=True, parents=True)
candidate = json.loads((here/'candidate.json').read_text())
history = json.loads((here/'public.json').read_text())
rows = history[-2:] if candidate.get('baseline') else (history[-1:] if candidate.get('smoke') else history) + [candidate]
for entry in rows:
    path = dest / f"{int(entry['code'])}.apk"
    args = ['curl', '--proto', '=https', '--retry', '4', '-fsSL', '-o', str(path)]
    if 'url' in entry:
        url = entry['url']
        if not url.startswith('https://github.com/mexux0711-cyber/Bridge-Movile/releases/download/'):
            raise ValueError('Unexpected public source')
    else:
        url = f"https://api.github.com/repos/mexux0711-cyber/Bridge-Movile/releases/assets/{int(entry['asset'])}"
        args += ['-H', 'Accept: application/octet-stream', '-H', '@-']
    token = os.environ.pop('GH_TOKEN', '') if 'asset' in entry else ''
    subprocess.run(args+[url], check=True, input=('Authorization: Bearer '+token+'\n').encode())
    digest = hashlib.sha256(path.read_bytes()).hexdigest()
    if digest != entry['sha256'] or path.stat().st_size != entry['size']:
        raise ValueError(f'Unexpected APK bytes for {path.name}')
    print(path.name, digest)

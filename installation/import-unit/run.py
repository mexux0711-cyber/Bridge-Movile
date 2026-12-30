"""Run from the repository root with JDK 21 and the pinned Android API jar."""
from pathlib import Path
import os
import subprocess
import tempfile

root = Path(__file__).resolve().parents[2]
with tempfile.TemporaryDirectory() as out:
    api = root / 'bin/api.jar'
    sources = ['app/PackFiles.java', 'app/ImportStore.java', 'app/ImportProvider.java', 'app/ImportTypes.java',
               'installation/import-unit/ImportPolicyTest.java']
    subprocess.run(['javac', '-encoding', 'UTF-8', '-cp', str(api), '-d', out, *sources],
                   cwd=root, check=True)
    subprocess.run(['java', '-cp', out + os.pathsep + str(api),
                    'app.ime.bridgemobile.ImportPolicyTest', out], cwd=root, check=True)

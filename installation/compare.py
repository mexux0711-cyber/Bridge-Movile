"""Compare the signed Windows candidate against the independent Linux release layout."""
from zipfile import ZipFile
import json
from verify import HERE, ROOT, TOOLS, check, inspect, run

cfg = json.loads((HERE/'candidate.json').read_text())
linux = ROOT/'build/aligned.apk'
windows = ROOT/'build/incoming'/f"{cfg['code']}.apk"
one = inspect(linux, 'unsigned')
two = inspect(windows)
check(two['sha256'] == cfg['sha256'], 'Wrong release input')
for key in ('package', 'name', 'code', 'minSdk', 'targetSdk', 'compileSdk', 'providers', 'nativeLibraries'):
    check(one[key] == two[key], 'Packaging differs: '+key)
def tree(path):
    return run(TOOLS/'aapt', 'dump', 'xmltree', path, 'AndroidManifest.xml')
check(tree(linux) == tree(windows), 'Compiled manifests differ')
with ZipFile(linux) as left, ZipFile(windows) as right:
    def layout(z):
        return {k for k in z.namelist() if not k.startswith('META-INF/')}
    check(layout(left) == layout(right), 'APK contents differ')
    check(left.read('resources.arsc') == right.read('resources.arsc'), 'Resource tables differ')
    for name in ('assets/android.js', 'assets/live-compile.js', 'assets/live.css', 'assets/assets/toolbar.json'):
        check(left.read(name).replace(b'\r\n', b'\n') == right.read(name).replace(b'\r\n', b'\n'), 'Mismatched '+name)
    print('Manifest, resource table, packaging layout and Android integration matched.',
          'DEX byte match:', left.read('classes.dex') == right.read('classes.dex'))

"""Negative release controls on real signed inputs, without touching any device."""
import json
from pathlib import Path
import shutil
import tempfile
from unittest import TestCase, main
from unittest.mock import patch
import zipfile
import verify as v


class ReleaseChecks(TestCase):
    @classmethod
    def setUpClass(cls):
        cls.candidate = json.loads((v.HERE/'candidate.json').read_text())
        cls.apk = v.ROOT/'build/incoming'/f"{cls.candidate['code']}.apk"
        if not cls.apk.exists():
            cls.apk = v.ROOT/'build'/('SuperiorBridge-'+v.metadata()[1]+'.apk')
        cls.dev = v.ROOT/'build/SuperiorBridge-dev.apk'

    def test_actual_bytes(self):
        result = v.inspect(self.apk)
        for field in ('sha256', 'code', 'size'):
            self.assertEqual(self.candidate[field], result[field])
        print('Verified', json.dumps(result))

    def test_reject_development_build(self):
        v.inspect(self.dev, 'local')
        with self.assertRaisesRegex(ValueError, 'identity'):
            v.inspect(self.dev)

    def test_patch_release_history(self):
        self.assertLess(v.beta_number(17), v.beta_number('17.1'))
        self.assertLess(v.beta_number('17.2'), v.beta_number('17.10'))
        self.assertLess(v.beta_number('17.10'), v.beta_number(18))
        with self.assertRaises(ValueError):
            v.beta_number('17.1.extra')
        label = v.metadata()[1].split('-beta')[1]
        historical = dict(self.candidate, beta=label)
        self.assertEqual(v.inspect(self.apk, previous=historical)['name'], v.metadata()[1])

    def test_signing_key(self):
        with patch.object(v, 'CERT', '1'*64), self.assertRaisesRegex(ValueError, 'certificate'):
            v.inspect(self.apk)

    def test_upgrade_inputs_cover_previous_releases(self):
        # The emulator uses public.json both for its upgrade matrix and for
        # the previous installation in its project retention test.
        current, _ = v.metadata()
        published = [r for r in json.loads((v.HERE/'audit.json').read_text()) if r['code'] < current]
        self.assertEqual([r['code'] for r in published], [r['code'] for r in v.HISTORY])
        for audit, row in zip(published, v.HISTORY):
            self.assertEqual(audit['name'], '2.7.54-beta'+str(row['beta']))
            for key in ('size', 'sha256'):
                self.assertEqual(audit[key], row[key])
            self.assertEqual(audit['certificate'], v.CERT)
            self.assertEqual(audit['package'], v.PACKAGE)

    def test_downgrade_and_reuse(self):
        for code in (v.metadata()[0], v.metadata()[0]+1):
            with patch.object(v, 'HISTORY', [{'code': code}]), self.assertRaisesRegex(ValueError, 'versionCode'):
                v.metadata()

    def test_manifest(self):
        xml = v.run(v.TOOLS/('aapt.exe' if v.os.name == 'nt' else 'aapt'), 'dump', 'xmltree', self.apk,
                    'AndroidManifest.xml')
        v.inspect_manifest(xml, v.PACKAGE)
        for mutation in (xml.replace(v.PACKAGE+'.deploy', 'wrong'), xml.replace(v.PACKAGE+'.imports', v.PACKAGE+'.deploy'), xml+xml, xml+' E: uses-library ',
                         xml.replace('android:grantUriPermissions', 'broken')):
            with self.assertRaises(ValueError):
                v.inspect_manifest(mutation, v.PACKAGE)

    def test_missing_assets_and_native_code(self):
        with zipfile.ZipFile(self.apk) as z:
            names = z.namelist()
            for mutation in (names+['lib/x86/lib.so'], names+['classes2.dex'],
                             [n for n in names if n != 'assets/quality-ui.js'],
                             [n for n in names if n != 'assets/ui-forms-worker.js'],
                             [n for n in names if n != 'assets/entity-view.js'],
                             [n for n in names if n != 'assets/animation-editor.js'],
                             [n for n in names if n != 'assets/animation-editor.css'],
                             [n for n in names if n != 'assets/ui-studio.css']):
                with patch.object(z, 'namelist', return_value=mutation), self.assertRaises(ValueError):
                    v.inspect_archive(z, True)

    def test_stale_designer(self):
        with zipfile.ZipFile(self.apk) as z:
            read = z.read
            def stale(name, *args, **kwargs):
                return b'/* stale */' if name == 'assets/ui-studio.js' else read(name, *args, **kwargs)
            with patch.object(z, 'read', side_effect=stale), self.assertRaisesRegex(ValueError, 'Stale UI Designer'):
                v.inspect_archive(z, True)

    def test_corruption(self):
        with tempfile.TemporaryDirectory() as temp:
            bad = Path(temp)/'bad.apk'
            shutil.copyfile(self.apk, bad)
            with bad.open('r+b') as f:
                f.truncate(2048)
            with self.assertRaises(zipfile.BadZipFile):
                v.inspect(bad)


if __name__ == '__main__':
    main(verbosity=2)

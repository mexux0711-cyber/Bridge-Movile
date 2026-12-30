"""Offline tests for the approval gate. No release is published."""
from copy import deepcopy
import json
from unittest import TestCase, main
from unittest.mock import patch
import emulator
from release import validate, promotion_payload
from verify import HERE, HISTORY
from report import summarize
import tempfile
from pathlib import Path


class Gate(TestCase):
    def setUp(self):
        self.config = json.loads((HERE/'candidate.json').read_text())
        binary = json.loads((HERE/'audit.json').read_text())[-1]
        asset = dict(id=self.config['asset'], digest='sha256:'+binary['sha256'], size=binary['size'],
                     name='SuperiorBridge-'+binary['name']+'.apk', state='uploaded')
        draft = dict(draft=True, prerelease=True, tag_name='v'+binary['name'], assets=[asset])
        runs = [dict(path='.github/workflows/'+k+'.yml', conclusion='success')
                for k in ('android-install', 'android-project', 'android-picker', 'android-entity', 'android-designer', 'android-memory', 'android-recovery', 'quality')]
        jobs = [dict(name=n, conclusion='success')
                for n in ['compatibility']+['device ('+k+')' for k in self.config['images']]]
        assets = [dict(name=row['url'].split('/')[-1], browser_download_url=row['url'],
                       size=row['size'], digest='sha256:'+row['sha256']) for row in HISTORY]
        self.args = [self.config, binary, draft, runs, jobs, [dict(assets=assets, draft=False, tag_name='archive')],
                     (HERE/'RELEASE.md').read_text(encoding='utf8')]

    def test_boot_sampling_does_not_touch_the_package(self):
        with patch.object(emulator, 'shell', return_value='MemTotal: 2532296 kB') as read, \
                patch.object(emulator.time, 'sleep') as sleep, patch.object(emulator, 'record') as record:
            emulator.sample_boot()
            self.assertEqual([i.args[0] for i in sleep.call_args_list], [30] * 4)
            self.assertEqual([i.kwargs['seconds'] for i in record.call_args_list], [0, 30, 60, 90, 120])
            self.assertEqual({i.args for i in read.call_args_list},
                             {('cat', '/proc/meminfo'), ('cat', '/proc/pressure/memory')})

    def test_approval_preconditions(self):
        validate(*self.args)
        for i, key, value in [(1, 'sha256', '0'), (1, 'code', 2), (2, 'draft', False), (2, 'assets', [])]:
            args = deepcopy(self.args)
            args[i][key] = value
            with self.assertRaises(ValueError):
                validate(*args)
        for i in (3, 4, 5, 6):
            args = deepcopy(self.args)
            args[i] = [] if i != 6 else ''
            with self.assertRaises(ValueError):
                validate(*args)

    def test_picker_must_run_on_release_input(self):
        for name in ('android-picker', 'android-entity', 'android-memory', 'android-recovery', 'android-designer'):
            args = deepcopy(self.args)
            args[3][:] = [r for r in args[3] if name not in r['path']]
            with self.assertRaisesRegex(ValueError, name):
                validate(*args)

    def test_promotion_preserves_the_verified_tag(self):
        draft, notes = self.args[2], self.args[-1]
        fresh = deepcopy(draft)
        payload = promotion_payload(draft, fresh, 'reviewed', notes)
        self.assertEqual(payload['tag_name'], draft['tag_name'])
        self.assertEqual(payload['target_commitish'], 'reviewed')
        self.assertTrue(payload['prerelease'])
        self.assertFalse(payload['draft'])
        self.assertEqual(payload['make_latest'], 'false')
        for key, value in [('tag_name', 'untagged-123'), ('draft', False),
                           ('prerelease', False), ('assets', [])]:
            with self.assertRaises(ValueError):
                promotion_payload(draft, {**fresh, key: value}, 'reviewed', notes)

    def test_missing_and_recovery_results_cannot_pass(self):
        with tempfile.TemporaryDirectory() as tmp:
            folder = Path(tmp)
            self.assertTrue(summarize(self.config, HISTORY, folder)[1])
            trial = dict(event='device', api='37', image=self.config['requiredEditor'][0],
                         page='4096', abi='x86_64', webview=[])
            recovery = dict(event='launch', case='clean', editor=False, recovery=True)
            (folder/'results.jsonl').write_text(json.dumps(trial)+'\n'+json.dumps(recovery))
            text, problems = summarize(self.config, HISTORY, folder)
            self.assertIn('editor unavailable', text)
            self.assertTrue(problems)


if __name__ == '__main__':
    main(verbosity=2)

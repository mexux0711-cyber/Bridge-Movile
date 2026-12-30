"""Only use synthetic exit events here. No Android device is required."""
import tempfile
from pathlib import Path
from unittest import TestCase, main
from unittest.mock import patch
import emulator as em


class StartupEvidence(TestCase):
    def test_exit_on_a_later_successful_launch_still_blocks_the_run(self):
        with tempfile.TemporaryDirectory() as temp, patch.object(em, 'OUT', Path(temp)):
            em.record('launch', case='clean', editor=True)
            em.require_uninterrupted()
            em.record('process-exit', case='from-16', attempt=1)
            em.record('launch', case='from-16', editor=True)
            with self.assertRaisesRegex(RuntimeError, 'from-16'):
                em.require_uninterrupted()

    def test_native_memory_warning_requires_an_actual_recovery_panel(self):
        xml = ('<hierarchy><node package="'+em.PACKAGE+'" text="Recovery" '
               'clickable="true" enabled="true" bounds="[0,100][240,200]"/></hierarchy>')
        screen = 'Superior Bridge · Recovery'
        with tempfile.TemporaryDirectory() as temp, patch.object(em, 'OUT', Path(temp)), \
                patch.object(em.time, 'sleep'), patch.object(em, 'adb', return_value=b'image'):
            with patch.object(em, 'shell', side_effect=['MemTotal: 1900000 kB', '', '', screen]) as shell:
                self.assertEqual(em.memory_recovery('low', xml), screen)
                shell.assert_any_call('input','tap','120','150')
            with patch.object(em, 'shell', side_effect=['MemTotal: 1900000 kB', '', '', xml]):
                with self.assertRaisesRegex(RuntimeError, 'Native recovery'):
                    em.memory_recovery('no-panel', xml)
            with self.assertRaisesRegex(RuntimeError, 'Editor appeared'):
                em.memory_recovery('loaded', xml+'android.webkit.WebView')

    def test_exit_reports_survive_retries(self):
        with tempfile.TemporaryDirectory() as temp, patch.object(em, 'OUT', Path(temp)), \
                patch.object(em, 'shell', side_effect=['native failure', 'second failure']), \
                patch.object(em, 'adb', side_effect=['first stack', 'second stack']):
            em.collect_exit('from-16', 1)
            em.collect_exit('from-16', 2)
            self.assertEqual((em.OUT/'from-16-1-exit.txt').read_text(), 'native failure')
            self.assertEqual((em.OUT/'from-16-1-crash.txt').read_text(), 'first stack')
            self.assertEqual((em.OUT/'from-16-2-crash.txt').read_text(), 'second stack')


if __name__ == '__main__':
    main()

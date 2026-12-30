"""Exercise the signed-APK UI driver against a partially covered name field."""
from unittest import TestCase
from unittest.mock import patch
from xml.etree import ElementTree as ET
import designer_test as ui


class FocusChecks(TestCase):
    def test_name_above_review_footer(self):
        def screen(top):
            return ET.fromstring(f'''<hierarchy>
                <node package="{ui.PACKAGE}" class="android.widget.EditText"
                    clickable="true" bounds="[55,{top}][1023,{top+126}]" />
                <node package="{ui.PACKAGE}" class="android.widget.Button"
                    clickable="true" text="Review" bounds="[651,1659][1023,1771]" />
            </hierarchy>''')
        covered, visible = screen(1619), screen(1042)
        with patch.object(ui, 'tree', side_effect=[covered, visible]), \
                patch.object(ui, 'scroll') as scroll, patch.object(ui, 'tap') as tap, \
                patch.object(ui, 'snapshot'), patch.object(ui, 'record'), patch.object(ui.time, 'sleep'):
            ui.step('name', '', click=True, role='EditText$', scrollable=True, above='^Review$')
        scroll.assert_called_once_with(covered)
        tap.assert_called_once_with(visible[0])

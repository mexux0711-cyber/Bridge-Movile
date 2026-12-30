# Android UI Designer in the signed APK

These screenshots come from the [offline Android API 37 emulator session](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52642419828). The device ran the Android application with WebView 145.0.7632.218. The screen inside the editor is the Settings preview. Minecraft was not running.

[Interaction record](android.jsonl) · [Upgrade record](upgrade.jsonl) · [Project exchange](exchange.json) · [Windows gallery](https://github.com/mexux0711-cyber/Bridge-PC/tree/main/evidence/ui16) · [Verification report](../../quality/UI-RESULTS.md)

## Create a design and test it

<a href="designer-gallery.png"><img src="designer-gallery.png" width="255" alt="UI Designer gallery on Android"></a>
<a href="designer-editor.png"><img src="designer-editor.png" width="255" alt="The settings form and editing controls"></a>
<a href="designer-preview.png"><img src="designer-preview.png" width="255" alt="Settings in the Android simulator"></a>

## Test the dependency between Music and Volume

With Music disabled, a tap leaves the slider at 50%. Enabling Music and tapping again changes the slider and the linked label to 85%.

<a href="designer-disabled.png"><img src="designer-disabled.png" width="255" alt="Music disabled and the slider at 50 percent"></a>
<a href="designer-volume.png"><img src="designer-volume.png" width="255" alt="Music enabled and volume changed to 85 percent"></a>

The files prefixed with `api35-` and `probe-` in this folder belong to the [earlier startup investigation](../../installation/BETA16-STARTUP.md). They are kept separately from the current signed package's interaction record.

## Separate startup investigation

The [early startup report](../../installation/BETA16-RELEASE-STARTUP.md) covers ten disposable emulators. Its records and [recovery screenshot](release-api36-recovery.png) come from different runs than the UI Designer session above.

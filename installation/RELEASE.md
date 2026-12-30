# Superior Bridge for Android · 2.7.54-beta18

**Pre-release** · Universal APK · Android 8 or later · versionCode 20 · IMe and Hirxs

`SuperiorBridge-2.7.54-beta18.apk` · 16,845,653 bytes

SHA-256 `47776d602b4e126728d2557a76c1879ad86ff09f3000c4e437e5c802fb20d679`

## Entity Designer

- Choose **Create → Entity**, then start with one of nine templates, including the original golem. Switch between basic and advanced controls without resetting your work.
- Import Bedrock cube geometry, PNGs and animations. Inspect bones, collision size and UVs, paint a texture copy and play existing clips on the model.
- Set up native behaviors, a spawn egg, sound and particle references. Review proposed file changes before saving. Use Project Diagnostics to find missing resources.
- Reopen supported entities from the workshop or file explorer. Keep project assets and authoring metadata together in a .brproject backup when moving between phone and desktop.

[Create Brisa step by step](https://github.com/mexux0711-cyber/Bridge-Movile/blob/v2.7.54-beta18/quality/ENTITY-DESIGNER.md) · [Phone troubleshooting](https://github.com/mexux0711-cyber/Bridge-Movile/blob/main/installation/PHONE.md)

Dedicated Server 1.26.71.1 loaded the Brisa behavior pack and summoned the creature. A separate test summoned all nine templates and four additional behavior combinations at seven file formats each. The client appearance and live player interactions still require testing in the game.

Install over a compatible official build with the same signing certificate. Back up your project first and use a current Android System WebView. New visual behavior authoring starts at target 1.20.80. Some controls require newer formats. Use the code editor for custom logic and unsupported controllers. Complex expressions, lighting and animations can look different in Minecraft. Check pack import, gameplay and behavior in a test world.

[Editable Brisa project](https://github.com/mexux0711-cyber/Bridge-Movile/raw/v2.7.54-beta18/examples/Brisa.brproject) · [Brisa add-on](https://github.com/mexux0711-cyber/Bridge-Movile/raw/v2.7.54-beta18/examples/Brisa.mcaddon) · [Windows](https://github.com/mexux0711-cyber/Bridge-PC/releases/tag/v0.1.0-beta.1)

## Compatibility notes

The [review tests](https://github.com/mexux0711-cyber/Bridge-Movile/blob/v2.7.54-beta18/quality/ENTITY-RESULTS.md) cover 16 Android images. Ten opened the editor. Six entered recovery with old or missing WebView versions. Two of three early starts on a freshly booted 2 GB Android 16 emulator stopped at recovery. The third opened with the automatic retry. Allow startup to settle, then retry or use safe mode. Keep your app data.

The [release matrix](https://github.com/mexux0711-cyber/Bridge-Movile/blob/main/installation/BETA18-RELEASE-MATRIX.md) records intermittent startup crashes on an Android 15 x86_64 emulator with simulated 16 KB pages and WebView 124. The editor opened on retry. A later clean run does not establish a fix. If the editor closes during startup, check for an official Android System WebView update, let the device finish starting and reopen the app. Keep your projects and app data. Physical device behavior remains unverified.

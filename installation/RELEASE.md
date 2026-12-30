# Superior Bridge for Android · 2.7.54-beta17.1

**Pre-release** · Universal APK · Android 8 or later · versionCode 19 · IMe and Hirxs

`SuperiorBridge-2.7.54-beta17.1.apk` · 16,746,587 bytes

SHA-256 `e68ce7d8dc4c75ca55f1478f6d9b36d14c82c3c8442f5173ea89378def9a89d0`

## Reliability update

- Automatic pack exports and Quick Deploy now share a version history for each UUID on this device. Existing histories are read automatically. An explicit cancellation releases the proposed version. Project manifests stay unchanged.
- The export review compares individual materials, face textures, states, permutations, geometry, dependencies and required resources. Inspect a difference and check the build again before continuing.
- Failed storage writes release the save queue. Reopen a project text file to inspect a recoverable local draft. If another application changed the file, save your work separately and review both versions.
- Android loads the active mobile dictionary and pauses background work. If Android stops the renderer before the editor is ready, one cancellable safe-start retry is available during normal foreground startup.

Install over an official build with the same signing certificate. Keep a separate .brproject backup. Use a current Android System WebView. After a Quick Deploy handoff, check the import result in Minecraft. A device that stops during handoff may skip a number on retry to avoid a duplicate.

The [review installation matrix](https://github.com/mexux0711-cyber/Bridge-Movile/blob/v2.7.54-beta17.1/installation/BETA171-MATRIX.md) passed after two rechecks on the API 35 simulated 16 KB image. Ten images opened the editor. Six images with old or missing WebView opened recovery. The [memory comparison](https://github.com/mexux0711-cyber/Bridge-Movile/blob/v2.7.54-beta17.1/installation/BETA171-MEMORY.md) includes failures in Beta 17. The final build completed all three sessions without needing the new retry.

[Checks and recovery guide](https://github.com/mexux0711-cyber/Bridge-Movile/blob/v2.7.54-beta17.1/quality/STABILITY.md) · [Package tests](https://github.com/mexux0711-cyber/Bridge-Movile/blob/v2.7.54-beta17.1/quality/STABILITY-RESULTS.md)

The cause of the reported Samsung Galaxy A17 5G installation failure is still unknown. [Phone troubleshooting](https://github.com/mexux0711-cyber/Bridge-Movile/blob/main/installation/PHONE.md) · [Compatibility and limitations](https://github.com/mexux0711-cyber/Bridge-Movile/blob/v2.7.54-beta17.1/installation/BETA171-SUPPORT.md)

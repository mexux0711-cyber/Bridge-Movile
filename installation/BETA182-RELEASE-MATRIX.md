# Android compatibility · versionCode 22

**Verification passed**

Universal APK · 16,965,133 bytes · SHA-256 `6946442926e5a15564d3002d10ef6c8cdb3ed71398eb4d977ab808e4a56f5f05`

Only disposable x86 and x86_64 emulators were used. The 16 KB variants simulate the user space page size. Recovery means the native support interface opened. It does not qualify as an editor start. An upgrade count measures Package Manager replacements that retained the checked installation metadata.

| SDK image | API | ABI | Page bytes | WebView | Offline | Upgrades | Clean start | Latest update | Exits | Complete |
|---|---|---|---|---|---|---|---|---|---|---|
| 26;default;x86 | 26 | x86 | 4096 | Current WebView package is null | unconfirmed | 13/13 | recovery WEBVIEW_INIT | recovery WEBVIEW_INIT | 0 | yes |
| 27;google_apis;x86 | 27 | x86 | 4096 | com.android.chrome, 69.0.3497.100 | yes | 13/13 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 28;google_apis;x86 | 28 | x86 | 4096 | com.android.chrome, 69.0.3497.100 | yes | 13/13 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 29;google_apis;x86 | 29 | x86 | 4096 | com.google.android.webview, 74.0.3729.185 | yes | 13/13 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 30;default;x86_64 | 30 | x86_64 | 4096 | com.android.webview, 83.0.4103.120 | yes | 13/13 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 31;default;x86_64 | 31 | x86_64 | 4096 | com.android.webview, 91.0.4472.114 | yes | 13/13 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 32;default;x86_64 | 32 | x86_64 | 4096 | com.android.webview, 95.0.4638.74 | yes | 13/13 | editor | editor | 0 | yes |
| 33;default;x86_64 | 33 | x86_64 | 4096 | com.android.webview, 101.0.4951.61 | yes | 13/13 | editor | editor | 0 | yes |
| 34;default;x86_64 | 34 | x86_64 | 4096 | com.android.webview, 113.0.5672.136 | yes | 13/13 | editor | editor | 0 | yes |
| 35;default;x86_64 | 35 | x86_64 | 4096 | com.android.webview, 124.0.6367.219 | yes | 13/13 | editor | editor | 0 | yes |
| 35;google_apis_ps16k;x86_64 | 35 | x86_64 | 16384 | com.google.android.webview, 124.0.6367.219 | yes | 13/13 | editor | editor | 0 | yes |
| 36;default;x86_64 | 36 | x86_64 | 4096 | com.android.webview, 133.0.6943.137 | yes | 13/13 | editor | editor | 0 | yes |
| 36;google_apis_ps16k;x86_64 | 36 | x86_64 | 16384 | com.google.android.webview, 133.0.6943.137 | yes | 13/13 | editor | editor | 0 | yes |
| 37.0;default;x86_64 | 37 | x86_64 | 4096 | com.android.webview, 145.0.7632.218 | yes | 13/13 | editor | editor | 0 | yes |
| 37.2;google_apis_ps16k;x86_64 | 37 | x86_64 | 16384 | com.google.android.webview, 149.0.7827.5 | yes | 13/13 | editor | editor | 0 | yes |
| 38.0-beta2;google_apis_ps16k;x86_64 | 37 | x86_64 | 16384 | com.google.android.webview, 157.0.8103.50 | yes | 13/13 | editor | editor | 0 | yes |

- Offline modern editor · passed
- Language and workshop after update · passed
- Separate development package · passed
- Optional PC diagnostic · passed
- Storage test and retry · passed

## Publication checks

The [release matrix](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52724050960) ran on the [approved main commit](https://github.com/mexux0711-cyber/Bridge-Movile/commit/f930ad76fd08ae44a987c02f3a9b2778620d2170) using the signed APK from the [review matrix](BETA182-MATRIX.md). Package Manager replaced 13 historical APKs on each of 16 virtual devices, retaining the checked metadata in all 208 cases. Ten images opened the editor after a clean installation and after updating from Beta 18.1. Six opened native recovery because WebView was missing or outdated. Offline status was confirmed on 15 of the 16 images. SDK image 38.0-beta2 reported API 37.

The [first main report](BETA182-MAIN-FIRST.md) failed on Android 15 with simulated 16 KiB pages and WebView 124. In the [first device job](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52724050960/job/163176865958), the clean start exited in Trichrome's MemoryInfra thread with SIGTRAP at offset `0x3edc194`. The editor opened on retry. After four upgrades, system_server recorded SIGSEGV and the installer disconnected while loading historical APK code 13. On a [fresh emulator](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52724050960/job/163181040936), the same candidate opened on the first attempt in both scenarios and all 13 upgrades completed. The final matrix above retains the other 15 device results and includes this repeat. The intermittent failures remain under investigation.

The [project update test](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52724050880) kept the name “Mi primer add-on”, Spanish language and Bedrock 1.26.70 target through an upgrade from Beta 18.1 and a reinstall. It then created a block. The [system chooser and external provider](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52724050851) preserved the compound model and animation filenames and saved a new entity after the cancellation checks.

[Entity Designer](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52724050783), [UI Designer](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52724050882) and shared editor checks on [Android](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52724050780) and [Windows](https://github.com/mexux0711-cyber/Bridge-PC/actions/runs/52724066855) passed. The [dimension checks](../check_entity_dimensions.py) passed 18/18 and the [import order checks](../check_entity_import_order.py) passed 6/6 against the signed APK and the Windows r11 portable ZIP in Chromium. The [Brisa measurement in Minecraft for Windows](../v3/MEASURE.md#bedrock-movement-box-check) was a separate manual check.

The [review report](BETA182-MATRIX.md) records earlier startup exits with Android 15, simulated 16 KiB pages and WebView 124. Their cause remains unconfirmed. The 2 GB recovery trial and 3, 4 and 6 GB memory comparisons were review-branch checks on this exact commit. The installation matrix does not certify ARM hardware, vendor restrictions or Minecraft for Android.

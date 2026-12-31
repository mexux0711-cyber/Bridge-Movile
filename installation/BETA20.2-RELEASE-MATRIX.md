# Android compatibility · versionCode 27

**Verification passed**

Universal APK · 17,142,752 bytes · SHA-256 `2d7c50e54e8d588589cce0dff44f1eeedb32010725f8190a9157bd4aba65f6d0`

Only disposable x86 and x86_64 emulators were used. The 16 KB variants simulate the user space page size. Recovery means the native support interface opened. It does not qualify as an editor start. An upgrade count measures Package Manager replacements that retained the checked installation metadata.

| SDK image | API | ABI | Page bytes | WebView | Offline | Upgrades | Clean start | Latest update | Exits | Complete |
|---|---|---|---|---|---|---|---|---|---|---|
| 26;default;x86 | 26 | x86 | 4096 | Current WebView package is null | unconfirmed | 18/18 | recovery WEBVIEW_INIT | recovery WEBVIEW_INIT | 0 | yes |
| 27;google_apis;x86 | 27 | x86 | 4096 | com.android.chrome, 69.0.3497.100 | yes | 18/18 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 28;google_apis;x86 | 28 | x86 | 4096 | com.android.chrome, 69.0.3497.100 | yes | 18/18 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 29;google_apis;x86 | 29 | x86 | 4096 | com.google.android.webview, 74.0.3729.185 | yes | 18/18 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 30;default;x86_64 | 30 | x86_64 | 4096 | com.android.webview, 83.0.4103.120 | yes | 18/18 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 31;default;x86_64 | 31 | x86_64 | 4096 | com.android.webview, 91.0.4472.114 | yes | 18/18 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 32;default;x86_64 | 32 | x86_64 | 4096 | com.android.webview, 95.0.4638.74 | yes | 18/18 | editor | editor | 0 | yes |
| 33;default;x86_64 | 33 | x86_64 | 4096 | com.android.webview, 101.0.4951.61 | yes | 18/18 | editor | editor | 0 | yes |
| 34;default;x86_64 | 34 | x86_64 | 4096 | com.android.webview, 113.0.5672.136 | yes | 18/18 | editor | editor | 0 | yes |
| 35;default;x86_64 | 35 | x86_64 | 4096 | com.android.webview, 124.0.6367.219 | yes | 18/18 | editor | editor | 0 | yes |
| 35;google_apis_ps16k;x86_64 | 35 | x86_64 | 16384 | com.google.android.webview, 124.0.6367.219 | yes | 18/18 | editor | editor | 0 | yes |
| 36;default;x86_64 | 36 | x86_64 | 4096 | com.android.webview, 133.0.6943.137 | yes | 18/18 | editor | editor | 0 | yes |
| 36;google_apis_ps16k;x86_64 | 36 | x86_64 | 16384 | com.google.android.webview, 133.0.6943.137 | yes | 18/18 | editor | editor | 0 | yes |
| 37.0;default;x86_64 | 37 | x86_64 | 4096 | com.android.webview, 145.0.7632.218 | yes | 18/18 | editor | editor | 0 | yes |
| 37.2;google_apis_ps16k;x86_64 | 37 | x86_64 | 16384 | com.google.android.webview, 149.0.7827.5 | yes | 18/18 | editor | editor | 0 | yes |
| 38.0-beta2;google_apis_ps16k;x86_64 | 37 | x86_64 | 16384 | com.google.android.webview, 157.0.8103.50 | yes | 18/18 | editor | editor | 0 | yes |

- Offline modern editor · passed
- Language and workshop after update · passed
- Separate development package · passed
- Optional PC diagnostic · passed
- Storage test and retry · passed

## Main branch verification

[Android Beta 20.2](https://github.com/mexux0711-cyber/Bridge-Movile/commit/4f44f7b9cb5663025c811a37d9d52a2c25c8b740) · [Package Manager](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52891814452) · [Windows r16](https://github.com/mexux0711-cyber/Bridge-PC/commit/005296b7f99debd06f42c83a2a23c596d6729888)

On the [first attempt](BETA20.2-MAIN-FIRST.md), startup exits and a system service crash prevented the Android 15 simulated 16 KiB image from completing. The [repeat](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52891814452/attempts/2) reran only that image and the dependent report. It used the same APK and passed the original checks. The other 15 device results were retained. The compatibility table was reproduced locally from the 16 device logs. The 288 replacements verify installation identity and data-directory metadata across 18 published versions. They do not establish that every previous project was edited on each image. Ten images opened the editor. Six older images reached native recovery. Offline status was inconclusive on API 26.

The [project retention workflow](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52891814516) passed on its second attempt. On the [first attempt](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52891814516/attempts/1) UI Automator exited with status 137 while capturing the previous app's screen, before the candidate was installed. It checked the project, target and Spanish language before and after installing over Beta 20.1, repeated the installation and created a block. [External file selection](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52891814637), [Entity Designer](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52891814479), [UI Designer](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52891814490) and the shared checks for [Android](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52891814496) and [Windows](https://github.com/mexux0711-cyber/Bridge-PC/actions/runs/52891824571) passed.

All ten [immediate startup probes](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52891814536) on main showed the editor, eight on code 27 and two on code 26. The memory, 2 GB recovery and repeated page-size comparisons run on the review branch only. The [review records](BETA20.2-MATRIX.md) describe those results on the identical revision and earlier intermittent WebView 124 exits. Their cause remains open. No ARM phone or vendor installer was tested.

Before publication, the approved APK, installer and ZIP matched their recorded digests. The paired package integrity, strict placement, key duplication and animation timing tests passed again. The Windows installer is unsigned and includes the same 287 portable files plus its uninstaller. [Release notes and APK checksum](RELEASE.md) · [Windows download checksums](https://github.com/mexux0711-cyber/Bridge-PC/blob/main/desktop/MAINTENANCE-20.2.md)

# Android compatibility · versionCode 26

**Verification passed**

Universal APK · 17,134,560 bytes · SHA-256 `c08a2a046c39d50f43d5ec58294b84d658d5558c4f6fbc1d3cb5fe79f9571447`

Only disposable x86 and x86_64 emulators were used. The 16 KB variants simulate the user space page size. Recovery means the native support interface opened. It does not qualify as an editor start. An upgrade count measures Package Manager replacements that retained the checked installation metadata.

| SDK image | API | ABI | Page bytes | WebView | Offline | Upgrades | Clean start | Latest update | Exits | Complete |
|---|---|---|---|---|---|---|---|---|---|---|
| 26;default;x86 | 26 | x86 | 4096 | Current WebView package is null | unconfirmed | 17/17 | recovery WEBVIEW_INIT | recovery WEBVIEW_INIT | 0 | yes |
| 27;google_apis;x86 | 27 | x86 | 4096 | com.android.chrome, 69.0.3497.100 | yes | 17/17 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 28;google_apis;x86 | 28 | x86 | 4096 | com.android.chrome, 69.0.3497.100 | yes | 17/17 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 29;google_apis;x86 | 29 | x86 | 4096 | com.google.android.webview, 74.0.3729.185 | yes | 17/17 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 30;default;x86_64 | 30 | x86_64 | 4096 | com.android.webview, 83.0.4103.120 | yes | 17/17 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 31;default;x86_64 | 31 | x86_64 | 4096 | com.android.webview, 91.0.4472.114 | yes | 17/17 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 32;default;x86_64 | 32 | x86_64 | 4096 | com.android.webview, 95.0.4638.74 | yes | 17/17 | editor | editor | 0 | yes |
| 33;default;x86_64 | 33 | x86_64 | 4096 | com.android.webview, 101.0.4951.61 | yes | 17/17 | editor | editor | 0 | yes |
| 34;default;x86_64 | 34 | x86_64 | 4096 | com.android.webview, 113.0.5672.136 | yes | 17/17 | editor | editor | 0 | yes |
| 35;default;x86_64 | 35 | x86_64 | 4096 | com.android.webview, 124.0.6367.219 | yes | 17/17 | editor | editor | 0 | yes |
| 35;google_apis_ps16k;x86_64 | 35 | x86_64 | 16384 | com.google.android.webview, 124.0.6367.219 | yes | 17/17 | editor | editor | 0 | yes |
| 36;default;x86_64 | 36 | x86_64 | 4096 | com.android.webview, 133.0.6943.137 | yes | 17/17 | editor | editor | 0 | yes |
| 36;google_apis_ps16k;x86_64 | 36 | x86_64 | 16384 | com.google.android.webview, 133.0.6943.137 | yes | 17/17 | editor | editor | 0 | yes |
| 37.0;default;x86_64 | 37 | x86_64 | 4096 | com.android.webview, 145.0.7632.218 | yes | 17/17 | editor | editor | 0 | yes |
| 37.2;google_apis_ps16k;x86_64 | 37 | x86_64 | 16384 | com.google.android.webview, 149.0.7827.5 | yes | 17/17 | editor | editor | 0 | yes |
| 38.0-beta2;google_apis_ps16k;x86_64 | 37 | x86_64 | 16384 | com.google.android.webview, 157.0.8103.50 | yes | 17/17 | editor | editor | 0 | yes |

- Offline modern editor · passed
- Language and workshop after update · passed
- Separate development package · passed
- Optional PC diagnostic · passed
- Storage test and retry · passed

## Android Beta 20.1 · 30 December 2026

The [main run](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52871444545) tested the [signed download](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta20.1) at [10c313d](https://github.com/mexux0711-cyber/Bridge-Movile/commit/10c313daf0947afc153df5133b8e774624c24a82). All 18 jobs passed. The 16 images completed 272 replacements from 17 historical packages per image, including both Beta 10 builds and Beta 20. Clean installations are separate. The editor opened on 10 images in both launch tests. The other 6 opened the recovery screen with missing or old WebView versions. The test confirmed offline conditions on 15 images. Four images simulated 16 KiB pages.

The same main revision passed [project retention](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52871444573), [external file selection](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52871444530), [Entity Designer](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52871444488), [UI Designer](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52871444399) and [shared checks](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52871444466). The [memory](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52867050808) and [2 GB recovery](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52867050900) jobs run on the review branch only. They passed on the identical commit. [Windows r15](https://github.com/mexux0711-cyber/Bridge-PC/commit/6ea1521f659743478e91474e82f1d7dd24cab9e4) passed its [shared checks](https://github.com/mexux0711-cyber/Bridge-PC/actions/runs/52871451257) on main.

The [review report](BETA20.1-MATRIX.md) records animation and placement regressions, the isolated Windows host and Bedrock Dedicated Server checks. The [initial Android 15 exit](BETA20.1-REVIEW-FIRST.md) with WebView 124 remains under observation. Neither matrix certifies a physical ARM device, manufacturer installer or in-game appearance.

Before publication we verified the actual package digests and repeated the strict placement and animation checks against the final APK and portable ZIP. In a separate Chromium upgrade test the sample kept 17 pack files, four cards and a personal template. The V3 export excluded recovery data and a fresh import restored the original files after reverting to V2.

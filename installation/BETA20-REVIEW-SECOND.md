# Android compatibility · versionCode 25

**Review required**

Universal APK · 17,109,912 bytes · SHA-256 `4401f7116d5eb0c90d932287944225b539de4d48b9009b9458c5b879d40d5de6`

Only disposable x86 and x86_64 emulators were used. The 16 KB variants simulate the user space page size. Recovery means the native support interface opened. It does not qualify as an editor start. An upgrade count measures Package Manager replacements that retained the checked installation metadata.

| SDK image | API | ABI | Page bytes | WebView | Offline | Upgrades | Clean start | Latest update | Exits | Complete |
|---|---|---|---|---|---|---|---|---|---|---|
| 26;default;x86 | 26 | x86 | 4096 | Current WebView package is null | unconfirmed | 16/16 | recovery WEBVIEW_INIT | recovery WEBVIEW_INIT | 0 | yes |
| 27;google_apis;x86 | 27 | x86 | 4096 | com.android.chrome, 69.0.3497.100 | yes | 16/16 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 28;google_apis;x86 | 28 | x86 | 4096 | com.android.chrome, 69.0.3497.100 | yes | 9/16 | recovery WEBVIEW_FEATURES | missing | 0 | no |
| 29;google_apis;x86 | 29 | x86 | 4096 | com.google.android.webview, 74.0.3729.185 | yes | 16/16 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 30;default;x86_64 | 30 | x86_64 | 4096 | com.android.webview, 83.0.4103.120 | yes | 16/16 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 31;default;x86_64 | 31 | x86_64 | 4096 | com.android.webview, 91.0.4472.114 | yes | 16/16 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 32;default;x86_64 | 32 | x86_64 | 4096 | com.android.webview, 95.0.4638.74 | yes | 16/16 | editor | editor | 0 | yes |
| 33;default;x86_64 | 33 | x86_64 | 4096 | com.android.webview, 101.0.4951.61 | yes | 16/16 | editor | editor | 0 | yes |
| 34;default;x86_64 | 34 | x86_64 | 4096 | com.android.webview, 113.0.5672.136 | yes | 16/16 | editor | editor | 0 | yes |
| 35;default;x86_64 | 35 | x86_64 | 4096 | com.android.webview, 124.0.6367.219 | yes | 16/16 | editor | editor | 0 | yes |
| 35;google_apis_ps16k;x86_64 | 35 | x86_64 | 16384 | com.google.android.webview, 124.0.6367.219 | yes | 16/16 | editor | editor | 0 | yes |
| 36;default;x86_64 | 36 | x86_64 | 4096 | com.android.webview, 133.0.6943.137 | yes | 16/16 | editor | editor | 0 | yes |
| 36;google_apis_ps16k;x86_64 | 36 | x86_64 | 16384 | com.google.android.webview, 133.0.6943.137 | yes | 16/16 | editor | editor | 0 | yes |
| 37.0;default;x86_64 | 37 | x86_64 | 4096 | com.android.webview, 145.0.7632.218 | yes | 16/16 | editor | editor | 0 | yes |
| 37.2;google_apis_ps16k;x86_64 | 37 | x86_64 | 16384 | com.google.android.webview, 149.0.7827.5 | yes | 16/16 | editor | editor | 0 | yes |
| 38.0-beta2;google_apis_ps16k;x86_64 | 37 | x86_64 | 16384 | com.google.android.webview, 157.0.8103.50 | yes | 16/16 | editor | editor | 0 | yes |

- Offline modern editor · passed
- Language and workshop after update · passed
- Separate development package · passed
- Optional PC diagnostic · passed
- Storage test and retry · passed

## Blocking checks

- 28;google_apis;x86 incomplete install, upgrade or candidate record
- 28;google_apis;x86 missing foreground result

## Second review run

The [second matrix](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52840367788) used the final APK. The Android 9 emulator recorded a SurfaceFlinger abort. It completed 9 of 16 replacements and returned no final foreground result. The run failed. This does not establish an application crash.

The [Entity Designer test](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52840367733) reopened the saved entity. WebView reported coordinates for **Add key** below the visible part of the Pose sheet. The test tapped the timeline instead. The driver now scrolls the sheet, reads the accessibility tree again and checks for **Replace key** after tapping. The [final test](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52841429677) saved the clip with the same APK. See the [final review matrix](BETA20-MATRIX.md).

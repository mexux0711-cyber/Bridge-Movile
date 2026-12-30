# Android compatibility · versionCode 24

**Review required**

Universal APK · 17,056,307 bytes · SHA-256 `96783bdb2d233c2dfe34e9cdc17d7bd25f4a9e1f605e5b4dd7b0ed203cf47bc1`

Only disposable x86 and x86_64 emulators were used. The 16 KB variants simulate the user space page size. Recovery means the native support interface opened. It does not qualify as an editor start. An upgrade count measures Package Manager replacements that retained the checked installation metadata.

| SDK image | API | ABI | Page bytes | WebView | Offline | Upgrades | Clean start | Latest update | Exits | Complete |
|---|---|---|---|---|---|---|---|---|---|---|
| 26;default;x86 | 26 | x86 | 4096 | Current WebView package is null | unconfirmed | 15/15 | recovery WEBVIEW_INIT | recovery WEBVIEW_INIT | 0 | yes |
| 27;google_apis;x86 | 27 | x86 | 4096 | com.android.chrome, 69.0.3497.100 | yes | 15/15 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 28;google_apis;x86 | 28 | x86 | 4096 | com.android.chrome, 69.0.3497.100 | yes | 15/15 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 29;google_apis;x86 | 29 | x86 | 4096 | com.google.android.webview, 74.0.3729.185 | yes | 15/15 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 30;default;x86_64 | 30 | x86_64 | 4096 | com.android.webview, 83.0.4103.120 | yes | 15/15 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 31;default;x86_64 | 31 | x86_64 | 4096 | com.android.webview, 91.0.4472.114 | yes | 15/15 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 32;default;x86_64 | 32 | x86_64 | 4096 | com.android.webview, 95.0.4638.74 | yes | 15/15 | editor | editor | 0 | yes |
| 33;default;x86_64 | 33 | x86_64 | 4096 | com.android.webview, 101.0.4951.61 | yes | 15/15 | editor | editor | 0 | yes |
| 34;default;x86_64 | 34 | x86_64 | 4096 | com.android.webview, 113.0.5672.136 | yes | 15/15 | editor | editor | 0 | yes |
| 35;default;x86_64 | 35 | x86_64 | 4096 | com.android.webview, 124.0.6367.219 | yes | 15/15 | editor | editor | 0 | yes |
| 35;google_apis_ps16k;x86_64 | 35 | x86_64 | 16384 | com.google.android.webview, 124.0.6367.219 | yes | 13/15 | editor | missing | 1 | no |
| 36;default;x86_64 | 36 | x86_64 | 4096 | com.android.webview, 133.0.6943.137 | yes | 15/15 | editor | editor | 0 | yes |
| 36;google_apis_ps16k;x86_64 | 36 | x86_64 | 16384 | com.google.android.webview, 133.0.6943.137 | yes | 15/15 | editor | editor | 0 | yes |
| 37.0;default;x86_64 | 37 | x86_64 | 4096 | com.android.webview, 145.0.7632.218 | yes | 15/15 | editor | editor | 0 | yes |
| 37.2;google_apis_ps16k;x86_64 | 37 | x86_64 | 16384 | com.google.android.webview, 149.0.7827.5 | unconfirmed | 15/15 | editor | editor | 0 | yes |
| 38.0-beta2;google_apis_ps16k;x86_64 | 37 | x86_64 | 16384 | com.google.android.webview, 157.0.8103.50 | yes | 15/15 | editor | editor | 0 | yes |

- Offline modern editor · passed
- Language and workshop after update · passed
- Separate development package · passed
- Optional PC diagnostic · passed
- Storage test and retry · passed

## Blocking checks

- 35;google_apis_ps16k;x86_64 incomplete install, upgrade or candidate record
- 35;google_apis_ps16k;x86_64 missing foreground result
- 35;google_apis_ps16k;x86_64 process terminated during startup
- 35;google_apis_ps16k;x86_64 editor unavailable

## First review run

The [initial matrix](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52822001767) recorded an exit on API 35 with simulated 16 KiB pages and WebView 124. The trace showed SIGTRAP on MemoryInfra in Trichrome, offset 0x3edc194. Later, system_server received SIGSEGV during an installation check. The Package Manager query returned a broken pipe after 13 of 15 replacements. These observations do not establish a shared cause.

A [separate UI test](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52822001279) retained the project and reached the workshop. The reported name field bounds extended behind the fixed review bar. The driver tapped the covered area and failed to enter the block name. It now scrolls the field into view, reads it again and checks the typed text before review. The [repeat run](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52823534986) created LunaTest successfully. Both runs used the same APK. See the [review matrix](BETA191-MATRIX.md).

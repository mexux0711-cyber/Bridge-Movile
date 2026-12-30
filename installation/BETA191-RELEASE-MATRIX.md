# Android compatibility · versionCode 24

**Verification passed**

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
| 35;google_apis_ps16k;x86_64 | 35 | x86_64 | 16384 | com.google.android.webview, 124.0.6367.219 | yes | 15/15 | editor | editor | 0 | yes |
| 36;default;x86_64 | 36 | x86_64 | 4096 | com.android.webview, 133.0.6943.137 | yes | 15/15 | editor | editor | 0 | yes |
| 36;google_apis_ps16k;x86_64 | 36 | x86_64 | 16384 | com.google.android.webview, 133.0.6943.137 | yes | 15/15 | editor | editor | 0 | yes |
| 37.0;default;x86_64 | 37 | x86_64 | 4096 | com.android.webview, 145.0.7632.218 | yes | 15/15 | editor | editor | 0 | yes |
| 37.2;google_apis_ps16k;x86_64 | 37 | x86_64 | 16384 | com.google.android.webview, 149.0.7827.5 | yes | 15/15 | editor | editor | 0 | yes |
| 38.0-beta2;google_apis_ps16k;x86_64 | 37 | x86_64 | 16384 | com.google.android.webview, 157.0.8103.50 | unconfirmed | 15/15 | editor | editor | 0 | yes |

- Offline modern editor · passed
- Language and workshop after update · passed
- Separate development package · passed
- Optional PC diagnostic · passed
- Storage test and retry · passed

## Release checks

The [Package Manager matrix](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52827205279) ran on the [approved main commit](https://github.com/mexux0711-cyber/Bridge-Movile/commit/6776efd2597bed0cce1bb642b0726adc6e6ee40c) with the same signed APK as the [review](BETA191-MATRIX.md). The 16 images each tested 15 historical upgrades from Beta 9 through Beta 19, including both Beta 10 packages. All 240 replacements retained the installation metadata checked by the test. Ten images opened the editor after both a clean installation and an update. The six older images opened native recovery.

The [first review failure](BETA191-REVIEW-FIRST.md) remains recorded. In particular, one successful run cannot establish that intermittent startup failures are resolved on Android 15 with WebView 124 and simulated 16 KiB pages. These emulators cannot confirm ARM hardware, Samsung installation policies, physical page sizes or Minecraft gameplay on Android.

### Additional evidence

- [Project retention and block creation](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52827205256), [external file selection](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52827205153), [UI Designer](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52827205154) and [Entity Designer](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52827205248) ran on main. Memory and 2 GB recovery tests ran on the [review branch at the same commit](BETA191-MATRIX.md#recovery-and-memory).
- The [Android](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52827205209) and [Windows](https://github.com/mexux0711-cyber/Bridge-PC/actions/runs/52827214252) builds share 296 pinned editor and test inputs. The Windows installer matched the portable file inventory. Both preserve their Windows Beta 1 identity and use file version 0.1.0.13.
- See the [custom block tests](BETA191-MATRIX.md#custom-block-checks) for editor profiles, the Windows Bedrock client and dedicated server. The [guide](../quality/CUSTOM-BLOCKS.md) includes the replay commands and current limits.

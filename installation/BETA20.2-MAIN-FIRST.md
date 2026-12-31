# Android compatibility · versionCode 27

**Review required**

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
| 35;google_apis_ps16k;x86_64 | 35 | x86_64 | 16384 | com.google.android.webview, 124.0.6367.219 | yes | 9/18 | editor | missing | 2 | no |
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

## Blocking checks

- 35;google_apis_ps16k;x86_64 incomplete install, upgrade or candidate record
- 35;google_apis_ps16k;x86_64 missing foreground result
- 35;google_apis_ps16k;x86_64 process terminated during startup
- 35;google_apis_ps16k;x86_64 editor unavailable

## First main installation attempt

[API 35 device log](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52891814452/job/163745610414) · [Full release record](BETA20.2-RELEASE-MATRIX.md)

The Android 15 emulator with WebView 124 and simulated 16 KiB pages recorded two candidate exits on clean launch before displaying the editor. A captured app stack includes the Trichrome MemoryInfra frame at offset `0x3edc194`. The trace set does not establish the cause of both exits.

The emulator performed nine replacements. Its Android system process then reported SIGSEGV on HeapTaskDaemon. ADB lost its connection to Package Manager during a replacement. This was a separate system failure. There is no evidence that the startup exits and installer interruption share a cause. The remaining fifteen images completed without recorded candidate startup exits.

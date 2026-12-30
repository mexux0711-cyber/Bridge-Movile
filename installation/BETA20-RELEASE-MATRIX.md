# Android compatibility · versionCode 25

**Verification passed**

Universal APK · 17,109,912 bytes · SHA-256 `4401f7116d5eb0c90d932287944225b539de4d48b9009b9458c5b879d40d5de6`

Only disposable x86 and x86_64 emulators were used. The 16 KB variants simulate the user space page size. Recovery means the native support interface opened. It does not qualify as an editor start. An upgrade count measures Package Manager replacements that retained the checked installation metadata.

| SDK image | API | ABI | Page bytes | WebView | Offline | Upgrades | Clean start | Latest update | Exits | Complete |
|---|---|---|---|---|---|---|---|---|---|---|
| 26;default;x86 | 26 | x86 | 4096 | Current WebView package is null | unconfirmed | 16/16 | recovery WEBVIEW_INIT | recovery WEBVIEW_INIT | 0 | yes |
| 27;google_apis;x86 | 27 | x86 | 4096 | com.android.chrome, 69.0.3497.100 | yes | 16/16 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 28;google_apis;x86 | 28 | x86 | 4096 | com.android.chrome, 69.0.3497.100 | yes | 16/16 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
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

## Public Beta 20

The [main run](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52845143791) verified the signed [Beta 20 APK](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta20) at [0765322](https://github.com/mexux0711-cyber/Bridge-Movile/commit/0765322639ab6bc87f60ca7d2236d49ee7b5b6cb). All 18 jobs passed. Each emulator completed 16 replacements from historical packages, including the two Beta 10 builds. The 256 successful replacements are separate from clean installs. Ten images opened the editor on both clean install and upgrade. The other six opened recovery because their WebView was absent or too old. Four images simulated 16 KiB pages. Offline status was unconfirmed on API 26.

The same revision passed [shared editor checks](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52845143828), [project retention](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52845143677), [external selection](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52845143831), [Entity Designer](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52845143792) and [UI Designer](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52845143824) on main. The [memory run](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52841429662) and [2 GB recovery run](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52841429655) ran during review on the same code. No physical phone, ARM device or Minecraft for Android session was tested.

See the [review results](BETA20-MATRIX.md) for animation, registration, Windows and in-game coverage. The [first](BETA20-REVIEW-FIRST.md) and [second](BETA20-REVIEW-SECOND.md) reports preserve the earlier incomplete runs. This matrix reflects the final signed download.

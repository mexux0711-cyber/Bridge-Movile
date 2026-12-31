# Android compatibility · versionCode 28

**Verification passed**

Universal APK · 17,167,398 bytes · SHA-256 `72001db7d0aa6b6c90db2ddf213d06a4c26e43e033c9c6241149c6a9b49be39e`

Only disposable x86 and x86_64 emulators were used. The 16 KB variants simulate the user space page size. Recovery means the native support interface opened. It does not qualify as an editor start. An upgrade count measures Package Manager replacements that retained the checked installation metadata.

| SDK image | API | ABI | Page bytes | WebView | Offline | Upgrades | Clean start | Latest update | Exits | Complete |
|---|---|---|---|---|---|---|---|---|---|---|
| 26;default;x86 | 26 | x86 | 4096 | Current WebView package is null | unconfirmed | 19/19 | recovery WEBVIEW_INIT | recovery WEBVIEW_INIT | 0 | yes |
| 27;google_apis;x86 | 27 | x86 | 4096 | com.android.chrome, 69.0.3497.100 | yes | 19/19 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 28;google_apis;x86 | 28 | x86 | 4096 | com.android.chrome, 69.0.3497.100 | yes | 19/19 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 29;google_apis;x86 | 29 | x86 | 4096 | com.google.android.webview, 74.0.3729.185 | yes | 19/19 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 30;default;x86_64 | 30 | x86_64 | 4096 | com.android.webview, 83.0.4103.120 | yes | 19/19 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 31;default;x86_64 | 31 | x86_64 | 4096 | com.android.webview, 91.0.4472.114 | yes | 19/19 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 32;default;x86_64 | 32 | x86_64 | 4096 | com.android.webview, 95.0.4638.74 | yes | 19/19 | editor | editor | 0 | yes |
| 33;default;x86_64 | 33 | x86_64 | 4096 | com.android.webview, 101.0.4951.61 | yes | 19/19 | editor | editor | 0 | yes |
| 34;default;x86_64 | 34 | x86_64 | 4096 | com.android.webview, 113.0.5672.136 | yes | 19/19 | editor | editor | 0 | yes |
| 35;default;x86_64 | 35 | x86_64 | 4096 | com.android.webview, 124.0.6367.219 | yes | 19/19 | editor | editor | 0 | yes |
| 35;google_apis_ps16k;x86_64 | 35 | x86_64 | 16384 | com.google.android.webview, 124.0.6367.219 | yes | 19/19 | editor | editor | 0 | yes |
| 36;default;x86_64 | 36 | x86_64 | 4096 | com.android.webview, 133.0.6943.137 | yes | 19/19 | editor | editor | 0 | yes |
| 36;google_apis_ps16k;x86_64 | 36 | x86_64 | 16384 | com.google.android.webview, 133.0.6943.137 | yes | 19/19 | editor | editor | 0 | yes |
| 37.0;default;x86_64 | 37 | x86_64 | 4096 | com.android.webview, 145.0.7632.218 | yes | 19/19 | editor | editor | 0 | yes |
| 37.2;google_apis_ps16k;x86_64 | 37 | x86_64 | 16384 | com.google.android.webview, 149.0.7827.5 | unconfirmed | 19/19 | editor | editor | 0 | yes |
| 38.0-beta2;google_apis_ps16k;x86_64 | 37 | x86_64 | 16384 | com.google.android.webview, 157.0.8103.50 | yes | 19/19 | editor | editor | 0 | yes |

- Offline modern editor · passed
- Language and workshop after update · passed
- Separate development package · passed
- Optional PC diagnostic · passed
- Storage test and retry · passed

## Main branch verification

[Android Beta 21](https://github.com/mexux0711-cyber/Bridge-Movile/commit/f4c6cc1b5526aaab62985a21992ddd3a594ee5c7) · [Package Manager](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52907832003) · [Windows r17](https://github.com/mexux0711-cyber/Bridge-PC/commit/c45551ae37524c0a8713a25bbc08fae475070047)

On the [first attempt](BETA21-MAIN-FIRST.md) and the [second attempt](BETA21-MAIN-SECOND.md), ADB timed out while installing a previous version on Android 9. The [third attempt](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52907832003/attempts/3) completed all 19 updates on that image and reran the dependent report. It kept the same APK, timeouts and test criteria. The other 15 device results were retained. A local reconstruction from all 16 device logs matched the GitHub report.

The 304 replacements verified Package Manager installation identity and data-directory metadata across 19 historical versions. Ten images reached the editor, and the six oldest images reached native recovery. Offline status was unconfirmed on API 26 and the 37.2 image with simulated 16 KiB pages.

## Startup before system settling

The [independent startup workflow](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52907831881) passed 12 of 14 jobs. Unlike the Package Manager matrix, these probes started immediately after the standard boot checks. Both failures used Android 15 x86_64, simulated 16 KiB pages and WebView 124.0.6367.219.

- On the [3 GiB first launch](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52907831881/job/163797815362), the process exited before the editor appeared.
- On the [4 GiB upgrade comparison](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52907831881/job/163797815340), a clean start and the third update from Beta 20.2 each recorded an exit before readiness. The editor appeared on retry. Both cold restarts and the first two updates reached the editor.

All three crash records show SIGTRAP on the MemoryInfra thread. The first native frame is in Trichrome's `libmonochrome_64.so`. This does not establish the root cause. The [review matrix](BETA21-MATRIX.md) also documents intermittent failures. Keep this issue open. The emulator results cannot establish the behavior of a physical device, a vendor's installer or a different WebView version.

## Other checks

- [Project retention](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52907832012) kept the test project, Spanish language and target 1.26.70 after updating Beta 20.2 and reinstalling Beta 21. The editor then created a block.
- [External file selection](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52907831914), [Entity Designer](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52907831859) and [UI Designer](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52907831979) passed.
- [Memory and recovery](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52907831885) passed. The [2 GiB recovery test](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52907831915) saved a 14-entry project backup after cancellation and retry. This checks recovery only.
- The shared editor checks passed in [Android](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52907831844) and [Windows](https://github.com/mexux0711-cyber/Bridge-PC/actions/runs/52907836627). Both use the [approved compiler changes](../quality/COMPILER-21-REVIEW.md).

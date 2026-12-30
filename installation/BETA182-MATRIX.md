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

## Review history

The [review workflow](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52718261505) exercised the same signed APK on all attempts. The table above combines the 15 original passing device results and the last repeat of Android 15 with simulated 16 KiB pages. The earlier failures remain relevant.

| Android 15 x86_64, WebView 124.0.6367.219, simulated 16 KiB | Observation |
| --- | --- |
| [First report](BETA182-REVIEW-FIRST.md) · [job](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52718261505/job/163157405647) | A native process exit interrupted the clean start. The editor opened on retry. The installer later disconnected at historical code 17 after eight replacements. |
| [Second report](BETA182-REVIEW-SECOND.md) · [job](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52718261505/job/163163000095) | The clean launch worked. Android recorded SIGSEGV in system_server and the installer lost the connection after five replacements. |
| [Third report](BETA182-REVIEW-THIRD.md) · [job](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52718261505/job/163166437866) | All 13 replacements completed. A process exit after updating from Beta 18.1 failed the check even though the editor opened on retry. |
| [Fourth job](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52718261505/job/163170741116) | Both launches opened the editor on the first attempt. All 13 replacements completed with zero recorded startup exits. |

The two app crashes occurred on the MemoryInfra thread at offset `0x3edc194` in Trichrome's `libmonochrome_64.so`. All 15 recorded offsets in that library matched. The [Beta 18 release history](BETA18-RELEASE-MATRIX.md) also records this location. The ordinary 4 KiB image with the same WebView version passed. The cause and the risk to physical devices remain unknown. A successful repeat cannot confirm a fix.

## Recovery and memory

The [2 GB rescue trial](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52718261741) used a disposable API 33 x86_64 guest. A project created with the signed 18.1 APK survived the update to 18.2. The warning appeared before the editor loaded. Cancelling the system picker and trying again produced a 385,598-byte backup with 14 entries. The archive passed CRC, project configuration and manifest checks. See [what the backup covers](RAM182.md).

The [eight comparison jobs](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52718261525) tested the same example and block preview on Android 16 x86_64 guests with simulated 16 KiB pages. Each value is one proportional set size sample in MiB during preview. Each pair shows app / probable renderer. Isolated processes cannot be attributed with certainty.

| Configured RAM | Startup | 18.1 | 18.2 |
| --- | --- | --- | --- |
| 3 GB | Settled | 95 / 220 | 97 / 218 |
| 3 GB | Early | 93 / 219 | 96 / 245 |
| 4 GB | Settled | 94 / 234 | 94 / 233 |
| 6 GB | Settled | 92 / 225 | 90 / 224 |

The early 3 GB sample increased by 26 MiB for the probable renderer. These observations cannot predict performance with a complex entity or certify any physical device. Both workflows only run on the review branch. [Main branch results](BETA182-RELEASE-MATRIX.md) cover the same signed file.

# Android compatibility · versionCode 23

**Verification passed**

Universal APK · 17,027,362 bytes · SHA-256 `b7aaa78ca0006ba175bc7a24a14339eac8f556cf3440a5f512edcb6de29dd016`

Only disposable x86 and x86_64 emulators were used. The 16 KB variants simulate the user space page size. Recovery means the native support interface opened. It does not qualify as an editor start. An upgrade count measures Package Manager replacements that retained the checked installation metadata.

| SDK image | API | ABI | Page bytes | WebView | Offline | Upgrades | Clean start | Latest update | Exits | Complete |
|---|---|---|---|---|---|---|---|---|---|---|
| 26;default;x86 | 26 | x86 | 4096 | Current WebView package is null | unconfirmed | 14/14 | recovery WEBVIEW_INIT | recovery WEBVIEW_INIT | 0 | yes |
| 27;google_apis;x86 | 27 | x86 | 4096 | com.android.chrome, 69.0.3497.100 | yes | 14/14 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 28;google_apis;x86 | 28 | x86 | 4096 | com.android.chrome, 69.0.3497.100 | yes | 14/14 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 29;google_apis;x86 | 29 | x86 | 4096 | com.google.android.webview, 74.0.3729.185 | yes | 14/14 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 30;default;x86_64 | 30 | x86_64 | 4096 | com.android.webview, 83.0.4103.120 | yes | 14/14 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 31;default;x86_64 | 31 | x86_64 | 4096 | com.android.webview, 91.0.4472.114 | yes | 14/14 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 32;default;x86_64 | 32 | x86_64 | 4096 | com.android.webview, 95.0.4638.74 | yes | 14/14 | editor | editor | 0 | yes |
| 33;default;x86_64 | 33 | x86_64 | 4096 | com.android.webview, 101.0.4951.61 | yes | 14/14 | editor | editor | 0 | yes |
| 34;default;x86_64 | 34 | x86_64 | 4096 | com.android.webview, 113.0.5672.136 | yes | 14/14 | editor | editor | 0 | yes |
| 35;default;x86_64 | 35 | x86_64 | 4096 | com.android.webview, 124.0.6367.219 | yes | 14/14 | editor | editor | 0 | yes |
| 35;google_apis_ps16k;x86_64 | 35 | x86_64 | 16384 | com.google.android.webview, 124.0.6367.219 | yes | 14/14 | editor | editor | 0 | yes |
| 36;default;x86_64 | 36 | x86_64 | 4096 | com.android.webview, 133.0.6943.137 | yes | 14/14 | editor | editor | 0 | yes |
| 36;google_apis_ps16k;x86_64 | 36 | x86_64 | 16384 | com.google.android.webview, 133.0.6943.137 | yes | 14/14 | editor | editor | 0 | yes |
| 37.0;default;x86_64 | 37 | x86_64 | 4096 | com.android.webview, 145.0.7632.218 | yes | 14/14 | editor | editor | 0 | yes |
| 37.2;google_apis_ps16k;x86_64 | 37 | x86_64 | 16384 | com.google.android.webview, 149.0.7827.5 | yes | 14/14 | editor | editor | 0 | yes |
| 38.0-beta2;google_apis_ps16k;x86_64 | 37 | x86_64 | 16384 | com.google.android.webview, 157.0.8103.50 | yes | 14/14 | editor | editor | 0 | yes |

- Offline modern editor · passed
- Language and workshop after update · passed
- Separate development package · passed
- Optional PC diagnostic · passed
- Storage test and retry · passed

## Review history

The [review matrix](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52800806740) used the signed APK identified above on every attempt. The final report combines 15 images from the initial run with a repeat of Android 15 on simulated 16 KiB pages with WebView 124.0.6367.219. The two failures remain open for investigation.

| Attempt | Observation |
| --- | --- |
| [First report](BETA19-REVIEW-FIRST.md) · [job](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52800806740/job/163437650874) | After four successful replacements, system_server recorded SIGSEGV in HeapTaskDaemon while installing over historical code 13. Package Manager no longer reported firstInstallTime or the data directory inode. The identity check stopped. |
| [Second report](BETA19-REVIEW-SECOND.md) · [job](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52800806740/job/163444327710) | Two startup exits preceded a successful clean start. Android recorded a native crash in Trichrome's MemoryInfra thread with SIGTRAP at offset 0x3edc194. The cause of the other exit remains unconfirmed. All 14 upgrades completed. |
| [Third job](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52800806740/job/163448821819) | A fresh guest completed the clean start and all 14 upgrades with no recorded startup exit. |

These observations do not establish a cause or a fix. The 4 KiB Android 15 image completed its checks on the first run.

## Behavior and project data

The [signed Android host](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52800806873) exercised the Behavior panel using Brisa, selected a guardian, stepped through Test, undid the change and saved the original entity. The [two-way Library trial](../v3/AI-LIBRARY.md) used extracted Android and Windows assets in browser profiles. It exercised a 15-block guardian, an independent copy with a different delay, script consent, transfer to a new namespace and undo of only the second import. Delaying a tag write in 18.2 blocked the credit fields temporarily. It did not establish data loss. The new tests retained Brisa, IMe, GPL-3.0 and 1.0.0 before the first save and after restore.

## Recovery and memory

The [2 GB test](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52800806724) updated a saved example from Beta 18.1 and checked the project rescue workflow on API 33. The [memory comparison](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52800806680) ran on Android 16 x86_64 with simulated 16 KiB pages. Each value is a single sample in MiB of proportional set size during the block preview. Each pair shows the app and a probable renderer. Isolated process ownership is uncertain.

| Configured RAM | Startup | 18.2 | 19 |
| --- | --- | --- | --- |
| 3 GB | Settled | 93.7 / 218.3 | 93.6 / 220.7 |
| 3 GB | Early | 93.1 / 230.1 | 93.5 / 228.7 |
| 4 GB | Settled | 91.7 / 234.1 | 94.6 / 221.8 |
| 6 GB | Settled | 92.0 / 224.9 | 93.3 / 223.8 |

The two workflows above run only on the review branch. Each used the same commit as the [main branch installation tests](BETA19-RELEASE-MATRIX.md). These workloads cannot predict behavior on a physical phone or the memory needed by a complex graph.

## Behavior editor in packaged browser profiles

Run the [editor benchmark](../v3/AI-UI.md#regression-and-measurements) with the final APK and r12 portable ZIP. The following samples used Edge 159.0.4402.78. Project time includes creation or import. Inspector time measures synchronous selection and forced layout. JS heap is measured after garbage collection in Nodes. The last column counts JavaScript event listeners after leaving Test three times.

| Profile | Extra entities | Project to gallery, ms | Guided, ms | Nodes, ms | Inspector median, ms | JS heap, MiB | Listeners |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Desktop | 0 | 1230 | 292 | 96 | 3.5 | 30.0 | 608 / 608 / 608 |
| Touch | 0 | 870 | 176 | 86 | 4.4 | 29.8 | 560 / 560 / 560 |
| Desktop | 500 | 4135 | 260 | 239 | 3.7 | 32.8 | 631 / 631 / 631 |
| Touch | 500 | 4820 | 151 | 83 | 2.9 | 32.4 | 583 / 583 / 583 |

The touch profile simulates a 390 × 808 viewport with rotation. These are short browser measurements. They exclude native WebView memory, GPU cost and gameplay. See the [server profile](../v3/AI-MODEL.md) for a separate test with 0, 10 and 50 guardians.

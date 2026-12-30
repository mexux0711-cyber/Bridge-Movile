# Android compatibility · versionCode 20

**Verification passed**

Universal APK · 16,845,653 bytes · SHA-256 `47776d602b4e126728d2557a76c1879ad86ff09f3000c4e437e5c802fb20d679`

Only disposable x86 and x86_64 emulators were used. The 16 KB variants simulate the user space page size. Recovery means the native support interface opened. It does not qualify as an editor start. An upgrade count measures Package Manager replacements that retained the checked installation metadata.

| SDK image | API | ABI | Page bytes | WebView | Offline | Upgrades | Clean start | Latest update | Exits | Complete |
|---|---|---|---|---|---|---|---|---|---|---|
| 26;default;x86 | 26 | x86 | 4096 | Current WebView package is null | unconfirmed | 11/11 | recovery WEBVIEW_INIT | recovery WEBVIEW_INIT | 0 | yes |
| 27;google_apis;x86 | 27 | x86 | 4096 | com.android.chrome, 69.0.3497.100 | yes | 11/11 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 28;google_apis;x86 | 28 | x86 | 4096 | com.android.chrome, 69.0.3497.100 | yes | 11/11 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 29;google_apis;x86 | 29 | x86 | 4096 | com.google.android.webview, 74.0.3729.185 | yes | 11/11 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 30;default;x86_64 | 30 | x86_64 | 4096 | com.android.webview, 83.0.4103.120 | yes | 11/11 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 31;default;x86_64 | 31 | x86_64 | 4096 | com.android.webview, 91.0.4472.114 | yes | 11/11 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 32;default;x86_64 | 32 | x86_64 | 4096 | com.android.webview, 95.0.4638.74 | yes | 11/11 | editor | editor | 0 | yes |
| 33;default;x86_64 | 33 | x86_64 | 4096 | com.android.webview, 101.0.4951.61 | yes | 11/11 | editor | editor | 0 | yes |
| 34;default;x86_64 | 34 | x86_64 | 4096 | com.android.webview, 113.0.5672.136 | yes | 11/11 | editor | editor | 0 | yes |
| 35;default;x86_64 | 35 | x86_64 | 4096 | com.android.webview, 124.0.6367.219 | yes | 11/11 | editor | editor | 0 | yes |
| 35;google_apis_ps16k;x86_64 | 35 | x86_64 | 16384 | com.google.android.webview, 124.0.6367.219 | yes | 11/11 | editor | editor | 0 | yes |
| 36;default;x86_64 | 36 | x86_64 | 4096 | com.android.webview, 133.0.6943.137 | yes | 11/11 | editor | editor | 0 | yes |
| 36;google_apis_ps16k;x86_64 | 36 | x86_64 | 16384 | com.google.android.webview, 133.0.6943.137 | yes | 11/11 | editor | editor | 0 | yes |
| 37.0;default;x86_64 | 37 | x86_64 | 4096 | com.android.webview, 145.0.7632.218 | yes | 11/11 | editor | editor | 0 | yes |
| 37.2;google_apis_ps16k;x86_64 | 37 | x86_64 | 16384 | com.google.android.webview, 149.0.7827.5 | unconfirmed | 11/11 | editor | editor | 0 | yes |
| 38.0-beta2;google_apis_ps16k;x86_64 | 37 | x86_64 | 16384 | com.google.android.webview, 157.0.8103.50 | yes | 11/11 | editor | editor | 0 | yes |

- Offline modern editor · passed
- Language and workshop after update · passed
- Separate development package · passed
- Optional PC diagnostic · passed
- Storage test and retry · passed

## Release evidence

[Package Manager run](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52690691752) · [Tested main commit](https://github.com/mexux0711-cyber/Bridge-Movile/commit/8f482d7924b4cbf6eddadf2f6d12d57f325a2088) · [APK and SHA-256](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta18) · [Earlier review run](BETA18-MATRIX.md)

The table above reports the final result for each device job. It combines the successful jobs with the repeated ones. The [initial report](BETA18-MAIN-FIRST.md) preserves two blocking results. The APK, the commit, the emulator configuration and the release checks stayed the same throughout.

- On [API 37](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52690691752/job/163066565861), UI Automator exited with code 137 during the language selection check on the previously installed Beta 17.1. The crash buffer recorded a bad file descriptor in UiAutomation. The last upgrade could not be evaluated in that job.
- On [API 35 with simulated 16 KB pages](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52690691752/job/163066565900), Android recorded two native startup crashes in the app process during the clean launch check. Both traces showed SIGTRAP on the MemoryInfra thread in TrichromeLibrary's `libmonochrome_64.so` at offset `0x3edc194`. The WebView provider was 124.0.6367.219. The editor eventually opened and the upgrade from Beta 17.1 opened normally. The two exits still failed the check. The APK contains no native libraries. The trace identifies where the process stopped. The underlying cause remains unconfirmed.

The [second report](BETA18-MAIN-SECOND.md) completed all upgrades. The [API 37 repeat](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52690691752/job/163070198800) retained the language and verified the workshop. On [API 35](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52690691752/job/163070198756) the clean start worked, then the same MemoryInfra failure occurred once after the update from Beta 17.1. The editor opened on retry. The interrupted start failed this job again. Retain both earlier reports when assessing the risk.

The same APK digest opened on clean and upgrade launches in two earlier API 35 runs with the same provider and page size ([review job one](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52683675193/job/163043649878), [review job two](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52683675193/job/163046943316)). The three other simulated 16 KB images ran different providers and completed without recorded exits. The [Android page size checks](https://developer.android.com/guide/practices/page-sizes) include runtime testing as well as APK alignment. The package check verified alignment and the emulators reported a page size of 16384. These observations do not establish a page-size bug or confirm a fix. They do not explain the separate Galaxy A17 installation report.

The [third API 35 run](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52690691752/job/163073745151) completed both launches with no recorded process exit. Across the final 16 device results, all 176 updates completed. Ten images opened the editor and six opened native recovery with an outdated or unavailable WebView. Four images opened the editor with 16 KB pages. Network isolation was confirmed on 14 images.

The separate [project retention run](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52690691809) preserved the project name, Spanish language and Minecraft 1.26.70 target from Beta 17.1 through the update and a reinstall. It then created a block in the same project. [Entity Designer](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52690691783) and [UI Designer](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52690691740) passed their separate emulator checks.

The [2 GB startup trials](MEMORY.md) ran on the signed review build. They remain a separate low-memory limitation. A successful rerun cannot rule out intermittent exits on a physical device. No physical ARM64 device, Galaxy A17 5G or Minecraft client was tested in this release matrix.

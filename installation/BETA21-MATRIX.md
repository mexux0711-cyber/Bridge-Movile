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
| 37.2;google_apis_ps16k;x86_64 | 37 | x86_64 | 16384 | com.google.android.webview, 149.0.7827.5 | yes | 19/19 | editor | editor | 0 | yes |
| 38.0-beta2;google_apis_ps16k;x86_64 | 37 | x86_64 | 16384 | com.google.android.webview, 157.0.8103.50 | unconfirmed | 19/19 | editor | editor | 0 | yes |

- Offline modern editor · passed
- Language and workshop after update · passed
- Separate development package · passed
- Optional PC diagnostic · passed
- Storage test and retry · passed

## Evidence

See the [main branch installation matrix and startup results](BETA21-RELEASE-MATRIX.md) for the published APK. The table above records the earlier review of the same signed file.

[GitHub Actions matrix](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52902633093) on [the signed review build](https://github.com/mexux0711-cyber/Bridge-Movile/commit/588d33a15655b824c1634fd64d65c07fef5708dc). Each of 16 images performed 19 replacements. The editor started on 10 images. The other six opened native recovery. Offline status was unconfirmed on two images.

The [first review build](BETA21-REVIEW-FIRST.md) and [repeat startup probes](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52902633079/attempts/1) showed intermittent startup exits on Android 15 with simulated 16 KiB pages and WebView 124. In the separate repeated update probe on this APK, the first replacement exited before readiness. The next two reached the editor. The previous build also showed a recovery result. Keep this issue open. A successful installation or subsequent start does not establish a fix.

### Follow-up on a fresh emulator

The [second attempt](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52902633079/attempts/2) retained the original launch criteria. Thirteen of fourteen jobs passed, including the previous release comparison. The candidate cold start check below failed. In [the candidate job](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52902633079/job/163787682755), a clean start reached the editor. The first cold restart required a retry. On the next cold restart all three attempts exited before readiness, so this job stopped before its upgrade loop. The crash records show SIGTRAP in the MemoryInfra thread, with the first native frame in Trichrome's libmonochrome_64.so. The image used API 35 with simulated 16 KiB pages, 4 GiB RAM and WebView 124.0.6367.219.

This repeated startup probe is separate from the successful Package Manager matrix. Keep both observations. A native frame alone cannot identify the underlying cause or establish that physical phones are affected. Compare WebView versions on a matching test device before closing the issue.

# Android compatibility · versionCode 21

**Verification passed**

Universal APK · 16,878,421 bytes · SHA-256 `ca3b9257f3e2f6d8bb22f00338e137ecdee824c4ac89cf920da8ffea9065bace`

Only disposable x86 and x86_64 emulators were used. The 16 KB variants simulate the user space page size. Recovery means the native support interface opened. It does not qualify as an editor start. An upgrade count measures Package Manager replacements that retained the checked installation metadata.

| SDK image | API | ABI | Page bytes | WebView | Offline | Upgrades | Clean start | Latest update | Exits | Complete |
|---|---|---|---|---|---|---|---|---|---|---|
| 26;default;x86 | 26 | x86 | 4096 | Current WebView package is null | unconfirmed | 12/12 | recovery WEBVIEW_INIT | recovery WEBVIEW_INIT | 0 | yes |
| 27;google_apis;x86 | 27 | x86 | 4096 | com.android.chrome, 69.0.3497.100 | yes | 12/12 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 28;google_apis;x86 | 28 | x86 | 4096 | com.android.chrome, 69.0.3497.100 | yes | 12/12 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 29;google_apis;x86 | 29 | x86 | 4096 | com.google.android.webview, 74.0.3729.185 | yes | 12/12 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 30;default;x86_64 | 30 | x86_64 | 4096 | com.android.webview, 83.0.4103.120 | yes | 12/12 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 31;default;x86_64 | 31 | x86_64 | 4096 | com.android.webview, 91.0.4472.114 | yes | 12/12 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 32;default;x86_64 | 32 | x86_64 | 4096 | com.android.webview, 95.0.4638.74 | yes | 12/12 | editor | editor | 0 | yes |
| 33;default;x86_64 | 33 | x86_64 | 4096 | com.android.webview, 101.0.4951.61 | yes | 12/12 | editor | editor | 0 | yes |
| 34;default;x86_64 | 34 | x86_64 | 4096 | com.android.webview, 113.0.5672.136 | yes | 12/12 | editor | editor | 0 | yes |
| 35;default;x86_64 | 35 | x86_64 | 4096 | com.android.webview, 124.0.6367.219 | yes | 12/12 | editor | editor | 0 | yes |
| 35;google_apis_ps16k;x86_64 | 35 | x86_64 | 16384 | com.google.android.webview, 124.0.6367.219 | yes | 12/12 | editor | editor | 0 | yes |
| 36;default;x86_64 | 36 | x86_64 | 4096 | com.android.webview, 133.0.6943.137 | yes | 12/12 | editor | editor | 0 | yes |
| 36;google_apis_ps16k;x86_64 | 36 | x86_64 | 16384 | com.google.android.webview, 133.0.6943.137 | yes | 12/12 | editor | editor | 0 | yes |
| 37.0;default;x86_64 | 37 | x86_64 | 4096 | com.android.webview, 145.0.7632.218 | yes | 12/12 | editor | editor | 0 | yes |
| 37.2;google_apis_ps16k;x86_64 | 37 | x86_64 | 16384 | com.google.android.webview, 149.0.7827.5 | yes | 12/12 | editor | editor | 0 | yes |
| 38.0-beta2;google_apis_ps16k;x86_64 | 37 | x86_64 | 16384 | com.google.android.webview, 157.0.8103.50 | yes | 12/12 | editor | editor | 0 | yes |

- Offline modern editor · passed
- Language and workshop after update · passed
- Separate development package · passed
- Optional PC diagnostic · passed
- Storage test and retry · passed

## Publication checks

The [release matrix](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52703908058) used the [approved main revision](https://github.com/mexux0711-cyber/Bridge-Movile/commit/e5f49304a33f47eb75a0901d566eabe7ffc77f1c) and the same signed bytes as the [review matrix](BETA181-MATRIX.md). It exercised 12 previous official APKs on each of 16 emulator images, including both Beta 10 builds. All 192 replacements retained the checked installation metadata. Ten images opened the editor both after a clean install and after updating from Beta 18, including four images with simulated 16 KiB pages. Six opened native recovery with an unavailable or outdated WebView. Network isolation was confirmed on 15 images.

The [project update check](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52703908153) verified the project name, Spanish language and 1.26.70 target across the Beta 18 update and a reinstall, then created a block. [Entity Designer](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52703908073), [UI Designer](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52703908051) and the [shared editor tests](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52703908109) passed.

The [external picker check](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52703908076) used the system chooser and an independent test provider on API 37. It confirmed that cancelling three different operations kept the editor open. The provider returned three unknown-length streams with misleading MIME types and overlapping URI results. The editor kept the compound model and animation names, proposed a portable PNG path and saved the entity. The [Brisa regression test](../check_entity_import_order.py) was repeated on the approved APK and Windows ZIP. All six cases passed.

These results do not establish physical device, commercial file manager, cloud, removable drive or in-game compatibility. The [early boot limitation on the 2 GiB emulator](../quality/IMPORT-RESULTS.md#startup-observations) remains under investigation. The separate memory comparison is configured for the review branch only.

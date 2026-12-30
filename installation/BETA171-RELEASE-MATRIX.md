# Android compatibility · versionCode 19

**Verification passed**

Universal APK · 16,746,587 bytes · SHA-256 `e68ce7d8dc4c75ca55f1478f6d9b36d14c82c3c8442f5173ea89378def9a89d0`

Only disposable x86 and x86_64 emulators were used. The 16 KB variants simulate the user space page size. Recovery means the native support interface opened. It does not qualify as an editor start. An upgrade count measures Package Manager replacements that retained the checked installation metadata.

| SDK image | API | ABI | Page bytes | WebView | Offline | Upgrades | Clean start | Latest update | Exits | Complete |
|---|---|---|---|---|---|---|---|---|---|---|
| 26;default;x86 | 26 | x86 | 4096 | Current WebView package is null | unconfirmed | 10/10 | recovery WEBVIEW_INIT | recovery WEBVIEW_INIT | 0 | yes |
| 27;google_apis;x86 | 27 | x86 | 4096 | com.android.chrome, 69.0.3497.100 | yes | 10/10 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 28;google_apis;x86 | 28 | x86 | 4096 | com.android.chrome, 69.0.3497.100 | yes | 10/10 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 29;google_apis;x86 | 29 | x86 | 4096 | com.google.android.webview, 74.0.3729.185 | yes | 10/10 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 30;default;x86_64 | 30 | x86_64 | 4096 | com.android.webview, 83.0.4103.120 | yes | 10/10 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 31;default;x86_64 | 31 | x86_64 | 4096 | com.android.webview, 91.0.4472.114 | yes | 10/10 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 32;default;x86_64 | 32 | x86_64 | 4096 | com.android.webview, 95.0.4638.74 | yes | 10/10 | editor | editor | 0 | yes |
| 33;default;x86_64 | 33 | x86_64 | 4096 | com.android.webview, 101.0.4951.61 | yes | 10/10 | editor | editor | 0 | yes |
| 34;default;x86_64 | 34 | x86_64 | 4096 | com.android.webview, 113.0.5672.136 | yes | 10/10 | editor | editor | 0 | yes |
| 35;default;x86_64 | 35 | x86_64 | 4096 | com.android.webview, 124.0.6367.219 | yes | 10/10 | editor | editor | 0 | yes |
| 35;google_apis_ps16k;x86_64 | 35 | x86_64 | 16384 | com.google.android.webview, 124.0.6367.219 | yes | 10/10 | editor | editor | 0 | yes |
| 36;default;x86_64 | 36 | x86_64 | 4096 | com.android.webview, 133.0.6943.137 | yes | 10/10 | editor | editor | 0 | yes |
| 36;google_apis_ps16k;x86_64 | 36 | x86_64 | 16384 | com.google.android.webview, 133.0.6943.137 | yes | 10/10 | editor | editor | 0 | yes |
| 37.0;default;x86_64 | 37 | x86_64 | 4096 | com.android.webview, 145.0.7632.218 | yes | 10/10 | editor | editor | 0 | yes |
| 37.2;google_apis_ps16k;x86_64 | 37 | x86_64 | 16384 | com.google.android.webview, 149.0.7827.5 | unconfirmed | 10/10 | editor | editor | 0 | yes |
| 38.0-beta2;google_apis_ps16k;x86_64 | 37 | x86_64 | 16384 | com.google.android.webview, 157.0.8103.50 | unconfirmed | 10/10 | editor | editor | 0 | yes |

- Offline modern editor · passed
- Language and workshop after update · passed
- Separate development package · passed
- Optional PC diagnostic · passed
- Storage test and retry · passed

## Release evidence

[Package Manager run](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52674323889) · [Tested source](https://github.com/mexux0711-cyber/Bridge-Movile/commit/2b75c750d93777594afa09afdf2d04bcdb96e232) · [Signed APK and checksums](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta17.1) · [Earlier review matrix](BETA171-MATRIX.md)

The release run passed on the first attempt. All 16 emulator profiles completed the 10 historical upgrades, for 160 Package Manager checks. The editor opened on 10 images after both a clean installation and the upgrade from Beta 17. On 6 other images the native recovery screen reported an unavailable or outdated WebView. 4 images opened the editor with a simulated 16 KB page size. Network isolation was confirmed for 13 images.

The separate [project retention test](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52674323945) checked the project name, Spanish language and Minecraft 1.26.70 target before the update, after installation over Beta 17 and after reinstallation. It then created a block in the retained project. The [UI Designer test](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52674323947) exercised preview controls on an emulator.

These tests do not cover the Galaxy A17 5G installer, physical ARM hardware or confirmation of imports in Minecraft. See [device support](BETA171-SUPPORT.md) and the [memory comparison](BETA171-MEMORY.md).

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

## Release history

The [release matrix](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52805755707) ran on the [approved main commit](https://github.com/mexux0711-cyber/Bridge-Movile/commit/d07a938f9b1d6c39dfde465c941b9dde58f4fb88) with the same signed APK as the [review matrix](BETA19-MATRIX.md). Package Manager completed 14 historical upgrades per image from Beta 9 through 18.2, including both Beta 10 packages. All 224 replacements retained the checked installation metadata. The ten images with a compatible WebView started the editor after a clean installation and an upgrade from 18.2. The six older images opened native recovery. Image 38.0-beta2 reported API 37.

The release run passed on the first attempt on main.

Intermittent exits on Android 15 with simulated 16 KiB pages and WebView 124 remain under investigation. See the [first](BETA19-REVIEW-FIRST.md) and [second](BETA19-REVIEW-SECOND.md) review runs. These virtual devices cannot certify ARM hardware, Samsung installation behavior, game compatibility on Android or physical 16 KiB devices.

## Additional checks

- [Project retention](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52805755589) checked the project name, language and Bedrock target after an upgrade from Beta 18.2 and a reinstall. The test then created a block.
- [External selection](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52805755723) exercised a controlled Android provider, cancellation and compound model and animation filenames.
- [Entity Designer](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52805755758) applied a guardian to Brisa, stepped through the first 0.1 seconds of Test, undid the change and saved the entity. [UI Designer](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52805755640) ran separately.
- Shared editor checks passed on [Android](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52805755586) and [Windows](https://github.com/mexux0711-cyber/Bridge-PC/actions/runs/52805774691). Both versions share 281 pinned inputs. With the signed APK and Windows r12 portable ZIP, [dimensions](../check_entity_dimensions.py) passed 18/18 and [import order](../check_entity_import_order.py) passed 6/6. Each package also passed 16 behavior Library tests. For test commands see [transferring a guardian](../v3/AI-LIBRARY.md).
- The [review-only memory and recovery workflows](BETA19-MATRIX.md#recovery-and-memory) ran on the same commit. The 2 GB workload exercises project rescue.
- The [editable Vigía samples](../examples/VIGIA.md) include a native variant and an optional Script API variant. On Bedrock Dedicated Server 1.26.71.1 for Windows, a scripted game pack created in a browser profile from the APK assets recorded zombie hits on ticks 288, 308 and 328. The guard reached 12.058 blocks from the post and returned within 1.690 blocks. A second test with two guards showed one resuming combat after two seconds without sight while the other returned. One auxiliary estimate of more than nine blocks at tick 437 was high. We measured 8.604 blocks and observed hits at ticks 426 and 448. The observer was separate from the game packs.
- In a disposable world, Minecraft for Windows 26.71 displayed the model and texture. Further play tests are needed for two players, complex paths, sound and particle playback, owner interactions, trades and mount controls.

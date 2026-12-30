# Android compatibility · versionCode 24

**Verification passed**

Universal APK · 17,056,307 bytes · SHA-256 `96783bdb2d233c2dfe34e9cdc17d7bd25f4a9e1f605e5b4dd7b0ed203cf47bc1`

Only disposable x86 and x86_64 emulators were used. The 16 KB variants simulate the user space page size. Recovery means the native support interface opened. It does not qualify as an editor start. An upgrade count measures Package Manager replacements that retained the checked installation metadata.

| SDK image | API | ABI | Page bytes | WebView | Offline | Upgrades | Clean start | Latest update | Exits | Complete |
|---|---|---|---|---|---|---|---|---|---|---|
| 26;default;x86 | 26 | x86 | 4096 | Current WebView package is null | unconfirmed | 15/15 | recovery WEBVIEW_INIT | recovery WEBVIEW_INIT | 0 | yes |
| 27;google_apis;x86 | 27 | x86 | 4096 | com.android.chrome, 69.0.3497.100 | yes | 15/15 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 28;google_apis;x86 | 28 | x86 | 4096 | com.android.chrome, 69.0.3497.100 | yes | 15/15 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 29;google_apis;x86 | 29 | x86 | 4096 | com.google.android.webview, 74.0.3729.185 | yes | 15/15 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 30;default;x86_64 | 30 | x86_64 | 4096 | com.android.webview, 83.0.4103.120 | yes | 15/15 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 31;default;x86_64 | 31 | x86_64 | 4096 | com.android.webview, 91.0.4472.114 | yes | 15/15 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 32;default;x86_64 | 32 | x86_64 | 4096 | com.android.webview, 95.0.4638.74 | yes | 15/15 | editor | editor | 0 | yes |
| 33;default;x86_64 | 33 | x86_64 | 4096 | com.android.webview, 101.0.4951.61 | yes | 15/15 | editor | editor | 0 | yes |
| 34;default;x86_64 | 34 | x86_64 | 4096 | com.android.webview, 113.0.5672.136 | yes | 15/15 | editor | editor | 0 | yes |
| 35;default;x86_64 | 35 | x86_64 | 4096 | com.android.webview, 124.0.6367.219 | yes | 15/15 | editor | editor | 0 | yes |
| 35;google_apis_ps16k;x86_64 | 35 | x86_64 | 16384 | com.google.android.webview, 124.0.6367.219 | yes | 15/15 | editor | editor | 0 | yes |
| 36;default;x86_64 | 36 | x86_64 | 4096 | com.android.webview, 133.0.6943.137 | yes | 15/15 | editor | editor | 0 | yes |
| 36;google_apis_ps16k;x86_64 | 36 | x86_64 | 16384 | com.google.android.webview, 133.0.6943.137 | yes | 15/15 | editor | editor | 0 | yes |
| 37.0;default;x86_64 | 37 | x86_64 | 4096 | com.android.webview, 145.0.7632.218 | yes | 15/15 | editor | editor | 0 | yes |
| 37.2;google_apis_ps16k;x86_64 | 37 | x86_64 | 16384 | com.google.android.webview, 149.0.7827.5 | yes | 15/15 | editor | editor | 0 | yes |
| 38.0-beta2;google_apis_ps16k;x86_64 | 37 | x86_64 | 16384 | com.google.android.webview, 157.0.8103.50 | yes | 15/15 | editor | editor | 0 | yes |

- Offline modern editor · passed
- Language and workshop after update · passed
- Separate development package · passed
- Optional PC diagnostic · passed
- Storage test and retry · passed

## Reviewed candidate

[Review run](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52823534970) · [Android source](https://github.com/mexux0711-cyber/Bridge-Movile/commit/6776efd2597bed0cce1bb642b0726adc6e6ee40c) · [Windows source](https://github.com/mexux0711-cyber/Bridge-PC/commit/7bbb64a1e395532d22c8696e6a6d5ce18932c371)

Each image ran 15 replacements from Beta 9 through Beta 19, including both Beta 10 packages. All 240 retained the checked installation metadata. Ten images started the editor on clean installation and after upgrading Beta 19. Six had missing or incompatible WebView versions and entered the native recovery interface. API 26 did not confirm offline status. The 38.0 beta image reported API 37. See the [earlier failure](BETA191-REVIEW-FIRST.md) and the [main release run](BETA191-RELEASE-MATRIX.md).

### Recovery and memory

- [Memory and recovery](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52823535153) and [2 GB project rescue](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52823534935) passed on the reviewed commit. Editing requires at least 3 GB of physical RAM.
- [Project retention](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52823534986) checked the selected language and project after an update and reinstall. The retained project opened in the workshop and the test created a block. Separate checks covered the [file picker](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52823535086), [UI Designer](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52823534928) and [Entity Designer](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52823535004).

### Custom block checks

- The [independent harness](../check_block_custom_components.py) recorded 24 missing checks with the published Beta 19 and r12 assets. Repeating all eleven cases per platform and injecting two losses per profile returned zero gaps. The ordinary test exports retained their components. The test profiles used Chromium with the packaged editor assets.
- The visual workflow retained nested JSONC values and permutations across save, reopen, a visual change and undo. A project with a linked module retained all 14 BP and RP files byte for byte across both round trips. Each platform passed 44 local quality commands. The shared lock pins 296 inputs.
- The fixtures targeted Bedrock 1.21.100 and @minecraft/server 2.0.0. Separate worlds on Bedrock Dedicated Server 1.26.71.1 loaded both blocks and produced one placement signal per test block. In Minecraft for Windows 26.71 the two exports each passed Creative search, both /give commands, rendering and manual placement of the green block with its chat message. The blue control was also placed manually in the Windows export.
- We have no original project or first content error for the community report. These tests cannot establish its cause. No physical Android game client, phone or tablet was tested. See the [guide and reproduction commands](../quality/CUSTOM-BLOCKS.md).

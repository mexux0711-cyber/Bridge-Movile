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
| 38.0-beta2;google_apis_ps16k;x86_64 | 37 | x86_64 | 16384 | com.google.android.webview, 157.0.8103.50 | unconfirmed | 16/16 | editor | editor | 0 | yes |

- Offline modern editor · passed
- Language and workshop after update · passed
- Separate development package · passed
- Optional PC diagnostic · passed
- Storage test and retry · passed

## Review results

The [review matrix](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52841429624) ran on the [approved revision](https://github.com/mexux0711-cyber/Bridge-Movile/commit/0765322639ab6bc87f60ca7d2236d49ee7b5b6cb). Each of 16 images completed 16 upgrades from Beta 9 through Beta 19.1, including both Beta 10 packages. Ten images launched the editor. Six with missing or older WebViews opened recovery. Offline status was unconfirmed on images 26 and 38.0-beta2. Keep the [first](BETA20-REVIEW-FIRST.md) and [second](BETA20-REVIEW-SECOND.md) results with the [release evidence](BETA20-RELEASE-MATRIX.md).

- The [project test](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52841429608) retained the project, Spanish language and target 1.26.70 while upgrading from code 24 and reinstalling code 25. The [external provider](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52841429644) returned a model, texture and animation. [UI Designer](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52841429808) and [Entity Designer](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52841429677) passed. The signed app created Brisa, reopened the project, added a key and saved an unassigned animation.
- [Memory checks](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52841429662) covered 3, 4 and 6 GB emulators. The [2 GB rescue check](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52841429655) saved a 14-entry project archive after cancel and retry. Editing still requires at least 3 GB of physical RAM and a compatible WebView.

## Animation and registration

- Both repositories passed 46 local quality commands. The shared editor lock pins 307 inputs. The [registration harness](../check_registration_paths.py) reproduced four gaps per profile on Android Beta 19.1 and Windows r13. The new APK and ZIP passed all ten cases per profile and the [custom component suite](../check_block_custom_components.py), including controlled losses of keys and registrations.
- The [animation suite](../v3/ANIMATION.md) used the packaged web editor in offline Chromium profiles. Four round trips covered a guided loop and the imported 39-key animation in both directions. Changing head Y from 22° to 30° at 0.80 s left the remaining data intact. At 0.725 s the result was 24°. The guided project kept the animation, controller and client aliases through .brproject, .mcaddon and resource .mcpack exports. Live Sync and Quick Deploy produced the same clip data without changing the source manifests. Delivery to an external app does not prove installation in the game.
- In the Windows WebView2 host, projects saved and reopened on NTFS. The [Windows code](https://github.com/mexux0711-cyber/Bridge-PC/commit/cd0836936411c65d183491c920a4198ccf884e70) also passed isolated installer, update and rollback checks.
- Bedrock Dedicated Server 1.26.71.1 accepted the entity and animation requests from each guided export. Both final exports matched the pack contents used for that test. In Minecraft for Windows 26.71, a world with just the example BP and RP showed Brisa walking toward a player holding an apple and returning to the idle head turn with her ears following. The game accepted a second summon. No physical Android device or Minecraft for Android session was available.

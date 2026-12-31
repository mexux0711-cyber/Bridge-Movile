# Android compatibility · versionCode 26

**Verification passed**

Universal APK · 17,134,560 bytes · SHA-256 `c08a2a046c39d50f43d5ec58294b84d658d5558c4f6fbc1d3cb5fe79f9571447`

Only disposable x86 and x86_64 emulators were used. The 16 KB variants simulate the user space page size. Recovery means the native support interface opened. It does not qualify as an editor start. An upgrade count measures Package Manager replacements that retained the checked installation metadata.

| SDK image | API | ABI | Page bytes | WebView | Offline | Upgrades | Clean start | Latest update | Exits | Complete |
|---|---|---|---|---|---|---|---|---|---|---|
| 26;default;x86 | 26 | x86 | 4096 | Current WebView package is null | unconfirmed | 17/17 | recovery WEBVIEW_INIT | recovery WEBVIEW_INIT | 0 | yes |
| 27;google_apis;x86 | 27 | x86 | 4096 | com.android.chrome, 69.0.3497.100 | yes | 17/17 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 28;google_apis;x86 | 28 | x86 | 4096 | com.android.chrome, 69.0.3497.100 | yes | 17/17 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 29;google_apis;x86 | 29 | x86 | 4096 | com.google.android.webview, 74.0.3729.185 | yes | 17/17 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 30;default;x86_64 | 30 | x86_64 | 4096 | com.android.webview, 83.0.4103.120 | yes | 17/17 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 31;default;x86_64 | 31 | x86_64 | 4096 | com.android.webview, 91.0.4472.114 | yes | 17/17 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 32;default;x86_64 | 32 | x86_64 | 4096 | com.android.webview, 95.0.4638.74 | yes | 17/17 | editor | editor | 0 | yes |
| 33;default;x86_64 | 33 | x86_64 | 4096 | com.android.webview, 101.0.4951.61 | yes | 17/17 | editor | editor | 0 | yes |
| 34;default;x86_64 | 34 | x86_64 | 4096 | com.android.webview, 113.0.5672.136 | yes | 17/17 | editor | editor | 0 | yes |
| 35;default;x86_64 | 35 | x86_64 | 4096 | com.android.webview, 124.0.6367.219 | yes | 17/17 | editor | editor | 0 | yes |
| 35;google_apis_ps16k;x86_64 | 35 | x86_64 | 16384 | com.google.android.webview, 124.0.6367.219 | yes | 17/17 | editor | editor | 0 | yes |
| 36;default;x86_64 | 36 | x86_64 | 4096 | com.android.webview, 133.0.6943.137 | yes | 17/17 | editor | editor | 0 | yes |
| 36;google_apis_ps16k;x86_64 | 36 | x86_64 | 16384 | com.google.android.webview, 133.0.6943.137 | yes | 17/17 | editor | editor | 0 | yes |
| 37.0;default;x86_64 | 37 | x86_64 | 4096 | com.android.webview, 145.0.7632.218 | yes | 17/17 | editor | editor | 0 | yes |
| 37.2;google_apis_ps16k;x86_64 | 37 | x86_64 | 16384 | com.google.android.webview, 149.0.7827.5 | unconfirmed | 17/17 | editor | editor | 0 | yes |
| 38.0-beta2;google_apis_ps16k;x86_64 | 37 | x86_64 | 16384 | com.google.android.webview, 157.0.8103.50 | yes | 17/17 | editor | editor | 0 | yes |

- Offline modern editor · passed
- Language and workshop after update · passed
- Separate development package · passed
- Optional PC diagnostic · passed
- Storage test and retry · passed

## Review evidence, 30 December 2026

The [review run](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52867050864) tested [10c313d](https://github.com/mexux0711-cyber/Bridge-Movile/commit/10c313daf0947afc153df5133b8e774624c24a82). The [first attempt](BETA20.1-REVIEW-FIRST.md) recorded an Android 15 startup exit. The job and summary were repeated without changing the signed package. The table above combines the successful device results. A clean repeat does not rule out an intermittent problem. See also the independent [release run](BETA20.1-RELEASE-MATRIX.md).

- [Project retention](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52867050832) preserved the project, Spanish language and 1.26.70 target through the update from code 25 and reinstall of code 26. The [picker](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52867050993), [UI Designer](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52867050815) and [Entity Designer](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52867050842) passed on emulators. Brisa reopened and a clip was saved without an assignment.
- The [memory matrix](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52867050808) and [2 GB recovery check](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52867050900) used the same revision. Editing still requires at least 3 GB physical RAM and a compatible WebView.
- The two repositories passed 47 local quality commands each. The shared lock covers 313 inputs. [Android](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52867050822) and [Windows](https://github.com/mexux0711-cyber/Bridge-PC/actions/runs/52867161540) also passed the shared checks on GitHub.

## Animation and placement

- The [animation regression](../check_animation_20_1.py) reported 18 gaps across two Chromium profiles on Beta 20 and r14. The new pair reported zero. After thirty steps at 30 FPS, both the project and resource pack contained only keys 0 and 1, with Y at 30 degrees on the second key. Off-grid times, two close keys, JSONC, relative rotation protection, overlay conflicts, undo and cancellation were checked separately. Four round trips covered the guided Brisa loop and a 39-key import in both directions.
- The [placement test](../check_placement_20_1.py) recreated the four-block laboratory. The new profiles reported all six misconfigurations and provided both sets of Monaco suggestions. Both old and new compilers preserved the four valid blocks and detected four simulated losses in export review. Formats 1.26.40, 1.26.50, 1.26.60 and 1.26.70 retained both traits and the geometry link. The packaged worker rejected experimental sixteen-way rotation at 1.26.30, including with Upcoming Creator Features enabled.
- [Workshop tests](../quality/placement-workshop.py) checked all 32 height and direction pairs, custom fields, comments, removal guards, undo and reopening across both profiles. Browser checks simulate file delivery and keyboard height. [Windows r15](https://github.com/mexux0711-cyber/Bridge-PC/commit/6ea1521f659743478e91474e82f1d7dd24cab9e4) also passed native WebView2 checks on two NTFS projects, isolated installation, update and rollback.
- Bedrock Dedicated Server 1.26.71.1 read all 54 laboratory states and 32 workshop slab states after command placement and again after restart. The previous and updated editors used identical block, model and texture files for the laboratory. Player placement, visible angles, light, selection, collision and animation playback still require a Bedrock client. No physical phone was used.

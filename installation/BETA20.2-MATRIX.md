# Android compatibility · versionCode 27

**Verification passed**

Universal APK · 17,142,752 bytes · SHA-256 `2d7c50e54e8d588589cce0dff44f1eeedb32010725f8190a9157bd4aba65f6d0`

Only disposable x86 and x86_64 emulators were used. The 16 KB variants simulate the user space page size. Recovery means the native support interface opened. It does not qualify as an editor start. An upgrade count measures Package Manager replacements that retained the checked installation metadata.

| SDK image | API | ABI | Page bytes | WebView | Offline | Upgrades | Clean start | Latest update | Exits | Complete |
|---|---|---|---|---|---|---|---|---|---|---|
| 26;default;x86 | 26 | x86 | 4096 | Current WebView package is null | unconfirmed | 18/18 | recovery WEBVIEW_INIT | recovery WEBVIEW_INIT | 0 | yes |
| 27;google_apis;x86 | 27 | x86 | 4096 | com.android.chrome, 69.0.3497.100 | yes | 18/18 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 28;google_apis;x86 | 28 | x86 | 4096 | com.android.chrome, 69.0.3497.100 | yes | 18/18 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 29;google_apis;x86 | 29 | x86 | 4096 | com.google.android.webview, 74.0.3729.185 | yes | 18/18 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 30;default;x86_64 | 30 | x86_64 | 4096 | com.android.webview, 83.0.4103.120 | yes | 18/18 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 31;default;x86_64 | 31 | x86_64 | 4096 | com.android.webview, 91.0.4472.114 | yes | 18/18 | recovery WEBVIEW_FEATURES | recovery WEBVIEW_FEATURES | 0 | yes |
| 32;default;x86_64 | 32 | x86_64 | 4096 | com.android.webview, 95.0.4638.74 | yes | 18/18 | editor | editor | 0 | yes |
| 33;default;x86_64 | 33 | x86_64 | 4096 | com.android.webview, 101.0.4951.61 | yes | 18/18 | editor | editor | 0 | yes |
| 34;default;x86_64 | 34 | x86_64 | 4096 | com.android.webview, 113.0.5672.136 | yes | 18/18 | editor | editor | 0 | yes |
| 35;default;x86_64 | 35 | x86_64 | 4096 | com.android.webview, 124.0.6367.219 | yes | 18/18 | editor | editor | 0 | yes |
| 35;google_apis_ps16k;x86_64 | 35 | x86_64 | 16384 | com.google.android.webview, 124.0.6367.219 | yes | 18/18 | editor | editor | 0 | yes |
| 36;default;x86_64 | 36 | x86_64 | 4096 | com.android.webview, 133.0.6943.137 | yes | 18/18 | editor | editor | 0 | yes |
| 36;google_apis_ps16k;x86_64 | 36 | x86_64 | 16384 | com.google.android.webview, 133.0.6943.137 | yes | 18/18 | editor | editor | 0 | yes |
| 37.0;default;x86_64 | 37 | x86_64 | 4096 | com.android.webview, 145.0.7632.218 | yes | 18/18 | editor | editor | 0 | yes |
| 37.2;google_apis_ps16k;x86_64 | 37 | x86_64 | 16384 | com.google.android.webview, 149.0.7827.5 | yes | 18/18 | editor | editor | 0 | yes |
| 38.0-beta2;google_apis_ps16k;x86_64 | 37 | x86_64 | 16384 | com.google.android.webview, 157.0.8103.50 | yes | 18/18 | editor | editor | 0 | yes |

- Offline modern editor · passed
- Language and workshop after update · passed
- Separate development package · passed
- Optional PC diagnostic · passed
- Storage test and retry · passed

## Review of Android Beta 20.2 and Windows Beta 1 r16

The [signed build](https://github.com/mexux0711-cyber/Bridge-Movile/commit/4f44f7b9cb5663025c811a37d9d52a2c25c8b740) and [review workflow](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52885650710) use the same pinned APK. Only failed jobs and their dependent report ran again. The table above combines retained device results and successful repeats. The [main release run](BETA20.2-RELEASE-MATRIX.md) is a separate verification.

### Installation attempts

| Attempt | Findings |
| --- | --- |
| [First](BETA20.2-REVIEW-FIRST.md) | API 35 with simulated 16 KiB pages completed 18 replacements but exited on the first launch after code 26. API 37.2 did not reach a visible foreground activity. |
| [Second](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52885650710/attempts/2) | API 37.2 passed. On API 35 the installer connection broke during historical package checks after five replacements. The Android system process logged a `NoSuchFieldError` in the backup service. |
| [Third](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52885650710/attempts/3) | On API 35 an early exit preceded native recovery. The guest lost its installer connection during uninstall. `system_server` logged a segmentation fault while persisting permissions. |
| [Fourth](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52885650710/attempts/4) | The same API 35 image had three consecutive exits on clean launch. |
| [Fifth](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52885650710/attempts/5) | A fresh API 35 emulator opened the editor and completed every replacement without a recorded startup exit. |

### Independent Android 15 startup comparison

The [probes](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52885650753) used x86_64, 4,096 MiB and WebView 124.0.6367.219. Each sequence requested a clean start, two forced cold launches and three starts after replacing the preceding build. The early probes install during guest provisioning. The installation matrix samples the 16 KiB guest for 120 seconds before testing.

| APK and page size | Editor openings | Process exits |
| --- | ---: | ---: |
| 20.1 on 4 KiB | 6/6 | 0 |
| 20.2 on 4 KiB | 6/6 | 0 |
| 20.1 on simulated 16 KiB | 6/6 | 0 |
| 20.2 on simulated 16 KiB, first sequence | 1/6, sequence interrupted | 4 |
| 20.2 on simulated 16 KiB, second sequence | 6/6 after retry | 1 |
| 20.2 on simulated 16 KiB, third sequence | 6/6 | 0 |

A separate immediate start of 20.1 also exited. Eight distinct candidate processes with complete traces shared the same first 15 Trichrome frames with this earlier build. They recorded SIGTRAP in MemoryInfra, first offset `0x3edc194` in `libmonochrome_64.so`, build ID `2fdf3a989203643cc036b36c2d7975dfe53e8ca3`. Some exits lacked complete traces. The [Chromium branch 6367 change](https://chromium.googlesource.com/chromium/src/+/b3e04e769be14bc3ffa71f0e68101b6ffe95cb1b) describes a related emulator mitigation. It does not establish the cause of these exits. The two system-service failures have different traces. The startup issue remains open. No startup workaround or change to the pass criteria was made.

### Editor and data checks

- The [retention test](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52885650893) preserved a Spanish project and target 1.26.70 through 26 → 27 → 27. A block could be created after reinstalling. The [external picker](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52885650697), [UI Designer](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52885650658) and [Entity Designer](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52885650649) checks also passed.
- [Eight memory profiles](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52885650762) on API 36 and [2 GB recovery](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52885650734) passed for the reviewed inputs. Earlier probes against a superseded build included two exits and are excluded from this build's results. Editing requires 3 GB of physical RAM and a compatible WebView.
- The [paired regression suite](../quality/MAINTENANCE-20.2.md) reproduced ten cases per previous package and zero per candidate. Each of the two matrices covered 3,840 combinations per platform. There were no discrepancies. The editor lock matched across 320 inputs. Each repository passed 51 local quality commands.
- Combined and individual placement repairs preserved unrelated JSONC. Slab reuse survived repeated restore and save cycles, a pending scan, a conflicting model, sharing and undo. The 12 FPS duplication test kept one target at 0.375 in both the project and resource pack. Cancel kept 30 degrees and replacement stored 14. Additional checks exercised seven frame rates, relative rotations, transfer in both directions, custom components, recovery and export.
- The signed APK and portable ZIP retained placement traits and geometry across formats 1.26.40, .50, .60 and .70. The workshop covered all 32 direction and height pairs. The four-block laboratory caught four simulated export losses. A separate partial-loss test detected the removed material face, state and permutation. Dash preserved the original control blocks.
- An isolated Windows r15 → r16 installation retained the project and WebView2 profile. Rollback passed. WebView2 159.0.4402.78 opened two NTFS test projects. All 287 portable files matched the installer payload, which also includes the uninstaller. Browser file delivery and keyboard height were simulated.
- In the Windows Bedrock 26.71 client, manual placement in isolated test worlds showed both halves, visible light, selection and the transition from 15 to 0. Saved states confirmed the transition and the first world was reopened. The exported guided Brisa clip moved the head in game. A test helper assisted orientation and spawning. Exact key values were checked in the files. The separate imported clip, every collision angle and physical Android hardware still need independent game or device testing. The laboratory block, geometry and texture files matched those used in the earlier dedicated server test. No new server run is counted here.

The original community project was unavailable. These results apply to the reproduced cases and do not establish the cause of the original report.

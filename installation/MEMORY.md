# First launch under memory pressure

## Beta 18

The [Android 16 trials](../quality/ENTITY-RESULTS.md) used the signed APK on emulators. Two of three launches immediately after provisioning a 2 GB image reached recovery. The third opened after the safe-start retry. The settled 2 GB and 4 GB sessions completed. This experiment measures startup under pressure separately from the [release installation matrix](BETA18-RELEASE-MATRIX.md). It cannot establish a minimum RAM requirement for physical phones.

## Beta 17.1

The [Android 16 comparison](BETA171-MEMORY.md) covers early and settled starts with 2,048 MiB requested and a settled start with 4,096 MiB requested. The signed Beta 17.1 build completed all three sessions. No session triggered the new safe-start retry. Memory measurements varied by profile and missed the startup peak. The [release installation matrix](BETA171-RELEASE-MATRIX.md) covers a separate set of emulator checks.

See [Beta 17 early-start results](BETA17-RELEASE-STARTUP.md) and the [previous Beta 16 investigation](BETA16-RELEASE-STARTUP.md).

## Beta 15

These are individual emulator observations, not minimum device specifications. All used Google APIs x86_64 images reporting a **16,384-byte** page size. Android supplied the WebView implementation. The signed Beta 15 APK contains no native library.

## Cold-start probes

On the [memory matrix](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52622359706) each fresh guest received only one APK. The test observed the process for up to 40 seconds before attaching UI Automator, then checked the visible activity and editor readiness. The emulator can override the requested amount. For instance, 2048 MiB requested yielded about 2473 MiB in the guest. A single run cannot establish a reliable RAM threshold.

| System and requested RAM | Guest MemTotal, KiB | Beta 15 observation |
|---|---:|---|
| Android 15, 2 GiB | 2,532,412 | [Editor ready](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52622359706/job/162839825280) |
| Android 15, 3 GiB | 3,048,512 | [Editor ready](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52622359706/job/162839825231) |
| Android 15, 4 GiB | 4,014,392 | [Native process crash](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52622359706/job/162839824834) after 23 seconds, WebView 124.0.6367.219. No verified root cause. |
| Android 16, 2 GiB | 2,532,296 | [App and renderer killed](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52622359706/job/162839825241). Android reported LOW_MEMORY and the low memory killer logged a breached memory watermark. |
| Android 16, 3 GiB | 3,048,392 | [Renderer killed](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52622359706/job/162839825272) for LOW_MEMORY. The native process remained visible. |
| Android 16, 4 GiB | 4,014,272 | [Editor ready](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52622359706/job/162839825257) |
| Android 16, 6 GiB | 6,072,516 | [Editor ready](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52622359706/job/162839825337) |
| Android 16, 8 GiB | 8,136,896 | [Editor ready](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52622359706/job/162839825375) |

In the [first matched comparison](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52621989176) the Android 16 guest recorded a **Beta 14** renderer termination for low memory and the app exited. Beta 15 reached editor readiness on the corresponding guest. Other runs above show that this risk persists. Both Beta 14 controls in the 4 GiB comparison remained visible. Beta 14 has no native readiness marker, so a visible window alone cannot prove its editor was usable.

## Release checks on main

- In the [initial main matrix](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52624900522), the [Android 15 guest](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52624900522/job/162848543875) installed versionCode 16, then recorded three startup process exits. Android recorded LOW_MEMORY terminations. The [Android 16 guest](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52624900522/job/162848543748) opened recovery with RENDERER_KILLED on clean start. Its editor opened after the upgrade. Both used the default 2048 MiB AVD request. The [compatibility report](MAIN-BLOCKED.md) blocked this run.
- A [separate Android 15 startup probe](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52624900539/job/162848416646) at 3072 MiB lost its process after 14 seconds. Exit history recorded a low-memory kill and a native crash on different PIDs. This does not establish the cause of the native crash. A [repeat on a fresh AVD](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52624900539/job/162850743427) kept running through the 40-second observation period and showed the editor.
- In a [full repeat](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52626131448/attempts/1), all 112 upgrades completed. The Android 15 guest opened the editor. The [Android 16 guest](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52626131448/job/162852755798) recorded LOW_MEMORY, a process exit and native recovery after renderer loss on clean start. It opened the editor after the update. The [report](REPEAT-BLOCKED.md) rejected this run. The functional release check requires the editor on both paths for this image.
- An [isolated repeat of Android 16](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52626131448/job/162855975533) again reached recovery on first start and opened the editor after updating. See the [isolated repeat report](ISOLATED-BLOCKED.md). Neither recovery nor a later successful update qualifies as a clean editor start.
- The [release matrix](RELEASE-MATRIX.md) separates system provisioning from APK installation. The four 16 KB images recorded an additional fixed 120 seconds of guest memory data **before installation**. Each guest supplied /proc/meminfo and denied access to /proc/pressure/memory. Free RAM by itself does not establish the cause of the failures. No other AVD had this delay. The signed APK, image list, memory allocation, process observation and editor requirements stayed the same. Replaying the previous failing observations against the updated report still blocked them. Early startup probes retain the original timing. No test on a physical Galaxy A17 5G was available.

### Recorded guest memory during system startup

[First matrix with boot sampling](SAMPLED-BLOCKED.md). Values are KiB from MemAvailable at the start and end of the pre-install observation. All guests used the same requested 2048 MiB. System images may override that request.

| Image | MemTotal | Initial MemAvailable | After 120 s | Clean launch |
|---|---:|---:|---:|---|
| [35](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52628112854/job/162859405822) | 2,532,420 | 1,572,644 | 1,434,852 | Editor |
| [36](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52628112854/job/162859405934) | 2,532,300 | 1,422,036 | 1,322,424 | Editor |
| [37.2](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52628112854/job/162859405845) | 4,007,040 | 2,217,220 | 2,398,560 | Editor |
| [38.0-beta2](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52628112854/job/162859405948) | 4,002,132 | 2,536,304 | 2,686,376 | Editor |

These four clean starts succeeded. The Android 15 guest later recorded a native crash on the first launch after replacing Beta 14. Its next launch reached the editor. The release check rejected the exit. On the [standard API 37 guest](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52628112854/job/162859405927), UI Automator exited with status 137 during language setup on Beta 14. The [independent project test](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52628112853) retained Spanish, the project name and target version. The release report includes the successful retries of [Android 17](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52628112854/job/162863556636) and [Android 15](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52628112854/job/162866085850). It does not establish repeatable startup under memory pressure.

## Interpretation and follow-up

An OS kill of the entire process cannot be intercepted by that process. Beta 15 can present a native panel for renderer loss and check for interrupted startup on the next user launch. Recovery is distinct from editor readiness. An update to a working, supported WebView, using reduced effects and closing unnecessary applications can help. Preserve projects, avoid clearing app data, and record the exact diagnostic code.

The native crash on API 35 needs an attributable stack and a repeat on a maintained WebView and ARM hardware. No change to signing, permissions, target SDK or hardware eligibility can be justified by this result. The [Android exit record](https://developer.android.com/reference/android/app/ApplicationExitInfo) distinguishes native failure, low-memory termination and other reasons. These are startup findings after successful installation. They cannot explain the Galaxy A17 5G installer message.

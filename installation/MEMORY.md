# First launch under memory pressure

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

## Interpretation and follow-up

An OS kill of the entire process cannot be intercepted by that process. Beta 15 can present a native panel for renderer loss and check for interrupted startup on the next user launch. Recovery is distinct from editor readiness. An update to a working, supported WebView, using reduced effects and closing unnecessary applications can help. Preserve projects, avoid clearing app data, and record the exact diagnostic code.

The native crash on API 35 needs an attributable stack and a repeat on a maintained WebView and ARM hardware. No change to signing, permissions, target SDK or hardware eligibility can be justified by this result. The [Android exit record](https://developer.android.com/reference/android/app/ApplicationExitInfo) distinguishes native failure, low-memory termination and other reasons. These are startup findings after successful installation. They cannot explain the Galaxy A17 5G installer message.

# Beta 16 startup investigation on Android 15

## Scope

This investigation covers the earlier review APK with SHA-256 `90b451bf0bdd8550f64a5c58f5dfdc1314c8d801826ea9ddd8bb6936d9cdb1b5`. It predates the compiler fix for Chromium scratch files. The [review report](../quality/UI-RESULTS.md) identifies the current candidate and separates results by package. All images were disposable x86_64 guests. There was no Samsung device in these runs.

## Observation

The [first matrix](BETA16-FIRST.md) recorded eight successful replacements on each image. One image failed the process continuity requirement. On the [first Android 15 guest](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52638946408/job/162895721361), [the exit](../evidence/ui16/api35-after-update.txt) came [after the upgrade](../evidence/ui16/api35-after-update.jsonl). On a [second clean guest](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52638946408/job/162899647817), [the exit](../evidence/ui16/api35-clean.txt) occurred [on clean start](../evidence/ui16/api35-clean.jsonl). The aggregate reports were byte-identical. Android reported native crashes with status 5. Each editor eventually opened on retry. The release gate rejected both runs.

A [combined comparison](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52640370387) then used two fresh API 35 Google APIs ps16k emulators. Each requested 2,048 MiB of RAM and measured guest memory over the same 120 seconds before installation. The tests used the built-in WebView 124.0.6367.219, waited for the editor after a clean installation and then performed three independent upgrades. Every upgrade started by installing the public predecessor on an empty guest profile for the package.

| Comparison | Clean start | Upgrades without a process exit | Evidence |
| --- | --- | --- | --- |
| Beta 14 to published Beta 15 | Editor | 3 of 3 | [Results](../evidence/ui16/probe-prior.jsonl) |
| Beta 15 to earlier Beta 16 | Editor | 2 of 3 | [Results](../evidence/ui16/probe-candidate.jsonl) |

During the third upgrade, process 9085 received SIGTRAP on the MemoryInfra thread. The first fifteen frames are in `TrichromeLibrary.apk!libmonochrome_64.so`. The [captured stack](../evidence/ui16/api35-native-stack.txt) keeps the library names, PC offsets and build ID and omits temporary install directories. The editor opened on retry. The [device job](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52640370387/job/162900391163) correctly stayed red. The harness now captures both exit information and crash-buffer evidence per attempt, including the cold-start window.

## Interpretation and next checks

The stack locates this observed failure inside the system WebView library running in the app process. It cannot explain the two unsymbolized earlier exits or establish that a particular feature caused the crash. The sample is too small to estimate a failure rate. [Earlier Beta 15 evidence](MEMORY.md) also recorded intermittent native failures. An earlier [superseded UI Designer test run](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52637286124) had an Android activity service broken pipe after installation, a separate observation.

Use a maintained WebView, preserve the original project and test on a physical 16 KB ARM device before drawing conclusions about phones. Record the WebView build and the Android exit reason. See [Android page-size guidance](https://developer.android.com/guide/practices/page-sizes) and [ApplicationExitInfo](https://developer.android.com/reference/android/app/ApplicationExitInfo). The Galaxy A17 5G **installer** report remains a separate open issue. No change to the signing key, package ID, storage permissions, target SDK or device eligibility is warranted by the evidence above.

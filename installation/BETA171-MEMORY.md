# Android 16 memory comparison · Beta 17.1

The [test](memory171.py) used separate fresh x86_64 guests with simulated 16 KB pages and WebView 133.0.6943.137. Early runs installed after the standard boot checks. Settled runs observed the guest for another 120 seconds first. The 2,048 and 4,096 MiB settings yielded approximately 2,473 and 3,920 MiB of guest RAM respectively.

Each cell shows **app / possible WebView renderer** proportional set size in MiB, rounded to one decimal. A new WebView sandbox is a candidate for attribution. Keep its sample separate from the host process. The test created an example project, opened the block preview, waited 30 seconds, then sent the app to the background for 12 seconds twice and checked the preview after each return. A dash marks missing data.

## [First comparison](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52668464384)

Beta 17 (`d9b346adbe1f`) and the first 17.1 candidate (`4820659e61b2`), identified by SHA-256 prefixes. All six installations succeeded. The network check found no route on all six guests. All 73 individual PSS readings matched the raw process reports.

| Requested MiB / boot | Build | Editor ready | Project | Preview | Idle | First hidden | Second return |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 2,048 early | 17 | — | — | — | — | — | — |
| 2,048 early | 17.1 RC1 | 94.0 / 192.0 | 95.5 / 223.9 | 96.1 / 222.3 | 94.4 / 221.9 | 93.7 / 221.6 | 94.3 / 223.1 |
| 2,048 settled | 17 | 94.2 / 194.1 | 97.1 / 225.9 | 95.2 / 223.7 | 94.0 / 220.8 | 116.6 / — | — |
| 2,048 settled | 17.1 RC1 | 94.1 / 188.3 | 97.8 / 230.7 | 96.6 / 229.5 | 94.8 / 229.5 | 94.5 / 229.4 | 95.0 / 231.0 |
| 4,096 settled | 17 | 89.3 / 196.5 | 92.6 / 230.8 | 90.8 / 226.1 | 89.6 / 223.0 | 89.4 / 220.1 | 90.2 / 221.6 |
| 4,096 settled | 17.1 RC1 | 74.3 / 171.7 | 83.7 / 217.1 | 81.4 / 213.7 | 80.2 / 213.7 | 79.9 / 211.8 | 80.2 / 213.3 |

Android recorded two Beta 17 WebView exits with `LOW_MEMORY`. The early 2,048 MiB guest reached native recovery with `RENDERER_KILLED` before editor readiness. On the settled guest, PID 6217 disappeared during the first background cycle and the preview did not return. Only the 4,096 MiB baseline finished. RC1 completed all three sessions.

Memory use varied by profile. At idle, the 4,096 MiB RC1 app used 9.4 MiB less and the sandbox used 9.3 MiB less than Beta 17. At 2,048 MiB settled, they used **0.8 MiB more** and **8.7 MiB more** respectively.

## [Second comparison](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52669756572)

This run paired the same Beta 17 APK with RC2 (`5213ede2623b`), before the one-time safe-start retry. All six installations succeeded. Only the early Beta 17 guest retained a network route. The 64 available PSS readings matched the raw reports. At 4,096 MiB, an additional sandbox PID 5502 disappeared before its first measurement. The Beta 17 row uses the observed sandbox PID 5329 throughout.

| Requested MiB / boot | Build | Editor ready | Project | Preview | Idle | First hidden | Second return |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 2,048 early | 17 | — | — | — | — | — | — |
| 2,048 early | 17.1 RC2 | — | — | — | — | — | — |
| 2,048 settled | 17 | 95.6 / 193.4 | 97.5 / 224.4 | 95.9 / 222.3 | 94.1 / 222.3 | 93.7 / 222.3 | 94.4 / 223.8 |
| 2,048 settled | 17.1 RC2 | 93.5 / 190.4 | 96.5 / 222.6 | 94.6 / 221.2 | 93.4 / 218.2 | 93.0 / 217.4 | 93.1 / 219.0 |
| 4,096 settled | 17 | 78.9 / 187.3 | 81.6 / 220.7 | 81.9 / 216.3 | 80.7 / 216.3 | 80.5 / 214.4 | 81.1 / 215.9 |
| 4,096 settled | 17.1 RC2 | 94.0 / 198.5 | 97.2 / 232.2 | 95.2 / 226.1 | 94.1 / 223.3 | 93.9 / 220.9 | 94.2 / 221.8 |

Both early guests reached recovery with `RENDERER_KILLED` before editor readiness. Android recorded `LOW_MEMORY` for the RC2 renderer and for both app and renderer processes on Beta 17. The baseline needed a relaunch after losing its initial process. Both builds completed both settled sessions.

From the unrounded idle samples, RC2 used 0.6 MiB less app PSS and 4.1 MiB less sandbox PSS at 2,048 MiB. At 4,096 MiB, RC2 used **13.4 MiB more** and **7.0 MiB more** respectively. Even the unchanged 4,096 MiB baseline varied by 8.9 MiB of app PSS between comparisons.

## [Final comparison](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52670803769)

The signed 17.1 build (`e68ce7d8dc4c`) completed all three sessions. Beta 17 completed the two settled sessions. All six APK installations succeeded, all six network checks reported no route and all 80 PSS measurements matched the raw process reports.

| Requested MiB / boot | Build | Editor ready | Project | Preview | Idle | First hidden | Second return |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 2,048 early | 17 | — | — | — | — | — | — |
| 2,048 early | 17.1 | 94.0 / 187.1 | 97.5 / 229.1 | 94.5 / 228.8 | 93.1 / 225.6 | 92.9 / 224.0 | 93.6 / 225.7 |
| 2,048 settled | 17 | 92.9 / 193.2 | 96.3 / 234.2 | 93.6 / 233.0 | 92.9 / 230.1 | 92.5 / 229.1 | 93.1 / 230.4 |
| 2,048 settled | 17.1 | 94.2 / 193.9 | 94.2 / 230.4 | 95.1 / 229.8 | 94.2 / 229.8 | 94.0 / 229.7 | 94.5 / 231.3 |
| 4,096 settled | 17 | 93.7 / 198.4 | 96.1 / 239.7 | 94.0 / 235.0 | 93.0 / 231.9 | 92.8 / 229.4 | 93.0 / 230.9 |
| 4,096 settled | 17.1 | 92.7 / 194.5 | 95.4 / 229.6 | 94.2 / 224.6 | 92.7 / 224.8 | 92.4 / 223.2 | 93.0 / 224.6 |

In the early 2,048 MiB baseline, Android recorded a WebView `LOW_MEMORY` exit and the app displayed recovery with `RENDERER_KILLED`. Every 17.1 `renderer-startup` event reported `killedBeforeReady=false` and `safeRetries=0`. The new one-time safe-start retry remained unexercised in this run. Its effectiveness after a real renderer loss still needs verification.

At idle, 17.1 used **1.3 MiB more** app PSS and 0.4 MiB less sandbox PSS at 2,048 MiB settled. At 4,096 MiB it used 0.3 MiB less app PSS and 7.1 MiB less sandbox PSS. Deltas use unrounded samples. The early baseline never reached an idle measurement.

## Interpretation

The results vary by run and profile. They cannot establish a failure rate or isolate the effect of any change. These snapshots miss the startup peak. The readiness checks include a fixed 40-second wait and UI automation. CPU windows were stale or lacked matching process rows. No conclusion about CPU savings, time to first frame, long-session leaks or physical ARM64 devices follows from these comparisons. See the [installation and support review](BETA171-SUPPORT.md) for the separate Galaxy A17 report.

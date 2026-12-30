# Beta 17 first launch on freshly booted 16 KB emulator images

[Investigation](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52659941961) · [First attempts](../evidence/blocks17/release-first-launch.jsonl) · [Separate retry](../evidence/blocks17/release-first-launch-retry.jsonl) · [Probe code](startup.py) · [Standard release matrix](BETA17-RELEASE-MATRIX.md)

The early-start probe installed the APK immediately after the standard emulator boot checks. It skipped the additional 120-second observation used by the release matrix. All ten initial installations succeeded. Seven of eight Beta 17 guests and both Beta 16 guests showed the editor. The API 35 image used WebView 124. The API 36 image used WebView 133. Both simulate 16 KB user space pages on x86_64.

| Attempt | Beta | API | Requested MiB | Guest MemTotal KiB | Offline confirmed | Result |
| --- | ---: | ---: | ---: | ---: | --- | --- |
| Initial | 16 | 35 | 4096 | 4014404 | Yes | [Editor](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52659941961/job/162965458397) |
| Initial | 16 | 36 | 4096 | 4014284 | Yes | [Editor](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52659941961/job/162965458217) |
| Initial | 17 | 35 | 2048 | 2532416 | Yes | [Editor](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52659941961/job/162965458154) |
| Initial | 17 | 35 | 3072 | 3048516 | Yes | [Editor](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52659941961/job/162965458204) |
| Initial | 17 | 35 | 4096 | 4014392 | Yes | [Editor](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52659941961/job/162965458124) |
| Initial | 17 | 36 | 2048 | 2532300 | Unconfirmed | [Process lost](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52659941961/job/162965458161) |
| Initial | 17 | 36 | 3072 | 3048392 | Yes | [Editor](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52659941961/job/162965458295) |
| Initial | 17 | 36 | 4096 | 4014272 | Yes | [Editor](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52659941961/job/162965458175) |
| Initial | 17 | 36 | 6144 | 6072516 | Yes | [Editor](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52659941961/job/162965458439) |
| Initial | 17 | 36 | 8192 | 8136892 | Yes | [Editor](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52659941961/job/162965457806) |
| Retry | 17 | 36 | 2048 | 2532296 | Yes | [Native recovery](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52659941961/job/162968497943) |

Android recorded LOW_MEMORY for both the editor and its WebView renderer on the initial API 36 guest with 2,048 MiB requested. The probe lost the app process at 13 seconds. A network route was present, so this observation does not demonstrate offline use. Android reported a larger guest memory total than the requested setting.

On the retry, Android again reported LOW_MEMORY for WebView. The app process stayed alive and displayed [native recovery](../evidence/blocks17/release-api36-recovery.png) with RENDERER_KILLED. The editor did not open. Both attempts failed the early-start check. The retry is listed separately and does not replace the original result. These limited observations cannot establish a device failure rate, a safe memory threshold or a regression relative to Beta 16. See [previous startup evidence](BETA16-RELEASE-STARTUP.md).

If startup fails soon after boot, let Android finish starting, close other memory-intensive apps, check for WebView updates and try again. Keep project data and use native recovery or safe mode when available. See [phone support](PHONE.md).

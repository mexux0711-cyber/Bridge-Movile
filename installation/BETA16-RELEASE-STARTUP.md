# Beta 16 first launch with simulated 16 KB pages

The [startup investigation](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52644690581) ran the public Beta 16 APK (versionCode 17, SHA-256 `5b5752274c5081f96c6a7d7f4ac3675bcc3e7943e931b1672460d8d80622683f`) and Beta 15 on ten fresh x86_64 guests. All ten accepted the APK. Six of eight Beta 16 runs reached the editor on the first attempt. One of two Beta 15 runs did. Each configuration has one observation. These counts cannot establish device failure rates or minimum memory requirements.

[Recorded events by job](../evidence/ui16/release-first-launch.jsonl) · [Test code](startup.py) · [Standard install and upgrade suite](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52644690789)

| Beta | API | Requested MiB | Offline confirmed | First launch |
| --- | --- | ---: | --- | --- |
| 15 | 35 | 4096 | Yes | [Process lost](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52644690581/job/162914882154) |
| 15 | 36 | 4096 | Yes | [Editor](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52644690581/job/162914882002) |
| 16 | 35 | 2048 | Yes | [Editor](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52644690581/job/162914882107) |
| 16 | 35 | 3072 | Yes | [Process lost](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52644690581/job/162914882083) |
| 16 | 35 | 4096 | Yes | [Editor](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52644690581/job/162914881584) |
| 16 | 36 | 2048 | Unconfirmed | [Recovery](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52644690581/job/162914882021) |
| 16 | 36 | 3072 | Yes | [Editor](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52644690581/job/162914882180) |
| 16 | 36 | 4096 | Yes | [Editor](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52644690581/job/162914882129) |
| 16 | 36 | 6144 | Yes | [Editor](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52644690581/job/162914881997) |
| 16 | 36 | 8192 | Yes | [Editor](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52644690581/job/162914882113) |

The probe starts after the normal emulator boot script and skips the extra 120-second settling window of the install matrix. Each image uses the WebView packaged by Google. API 35 supplied 124.0.6367.219 and API 36 supplied 133.0.6943.137. Requested memory can differ from the guest's reported memory.

- On API 35 with 3072 MiB requested, Android recorded a native crash of the Beta 16 process. The [stack excerpt](../evidence/ui16/release-api35-stack.txt) shows SIGTRAP on MemoryInfra inside the Chromium library. This reproduces a symptom from the [earlier investigation](BETA16-STARTUP.md) on the distributed APK. The excerpt omits generated installation directories. It does not establish a root cause.
- On API 36 with 2048 MiB requested, Android reported LOW_MEMORY for the WebView renderer. The app stayed alive and showed [native recovery](../evidence/ui16/release-api36-recovery.png). A network route was still available on this guest. This case provides no evidence of offline startup.
- The Beta 15 process disappeared on API 35 at 4096 MiB. Its recorded crash buffer included a different process. The cause remains unknown.

If startup fails, keep your project data, check for a system WebView update, close memory-intensive apps and try recovery or safe mode. See [phone troubleshooting](PHONE.md). ARM phones and Samsung's installer still require physical verification.

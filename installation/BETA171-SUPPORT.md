# Android support review · Beta 17.1

Reviewed 30 December 2026. [Phone checklist](PHONE.md) · [En español](PHONE.es.md) · [Manufacturer guide](OEM.md)

## Galaxy A17 5G

**The reported installation failure remains unresolved.** The owner removed a previous version and received a generic installation message. We have no installer status, confirmed security prompt or reproduction on this handset. The [Beta 17 memory failures](BETA17-RELEASE-STARTUP.md) occurred **after successful installation** on a disposable x86_64 Android 16 emulator. They provide no evidence for the Galaxy installation failure.

1. Record the exact message, Android and One UI versions, previous beta, source app, free internal storage and any applicable profile. [Samsung lists multiple A17 5G configurations](https://news.samsung.com/in/samsung-launches-stylish-galaxy-a17-5g-with-ai-innovations-enhanced-durability-and-ois-enabled-no-shake-camera). The model name cannot identify installed firmware or available memory.
2. Distinguish a [Samsung Auto Blocker alert](https://www.samsung.com/us/support/answer/ANS10003636/) from [source-specific installation permission](https://www.samsung.com/us/support/troubleshoot/TSG10001913/), [Play Protect](https://support.google.com/android/answer/2812853?hl=en) or [administrator restrictions](https://developer.android.com/reference/android/os/UserManager#DISALLOW_INSTALL_UNKNOWN_SOURCES_GLOBALLY). Keep security protections enabled. [Xiaomi](https://www.mi.com/global/support/faq/details/KA-06974/) also documents per-source authorization. Menu names vary.
3. If relevant, check for a retained copy in another user profile or [Secure Folder](https://www.samsung.com/ca/support/mobile-devices/use-secure-folder-on-your-samsung-galaxy/). Preserve all copies and data. For an update, verify the [application ID, signing certificate and version code](https://developer.android.com/google/play/app-updates). Compare the downloaded file with the release size and SHA-256 before retrying.
4. If permitted, use the optional read-only diagnostic linked in the phone checklist. Redact personal data. A past failure may leave no readable installer code. A successful ADB install cannot validate the interactive phone installer.

[Android developer verification](https://developer.android.com/developer-verification/guides) initially covers specified partner stores in Brazil, Indonesia, Singapore and Thailand, with wider rollout planned in 2027. A GitHub APK opened in Files falls outside that initial store list. Verify the exact source and warning before attributing a block. This review establishes no developer account or package registration status.

## Installation and launch boundaries

The [manifest](../app/AndroidManifest.xml) retains `app.ime.bridgemobile`, minimum API 26 and target API 35. Beta 17.1 uses version code 19 after Beta 17's 18. The [release verifier](verify.py) checks the signing certificate and rejects bundled native libraries. The WebAssembly asset executes inside WebView. It requires no APK-specific ARM or x86 build. Android's [16 KB guidance](https://developer.android.com/guide/practices/page-sizes) distinguishes native library alignment from runtime testing. Simulated 16 KB x86_64 results cannot certify an ARM64 phone.

The [Beta 17 matrix](BETA17-RELEASE-MATRIX.md) recorded recovery on API 26–31 images with missing or old WebView providers. Check official provider updates when the editor fails **after** installation. Beta 17.1 distinguishes recorded low-memory startup exits on API 30+, keeps [renderer recovery](https://developer.android.com/develop/ui/views/layout/webapps/managing-webview) native and uses [WebView pause and resume](https://developer.android.com/reference/android/webkit/WebView#onPause()) when fully hidden and shown. Safe mode skips project and tab restoration. Unsaved edits may be lost if Android kills the process.

The [comparison workflow](../.github/workflows/android-memory.yml) separates early and settled launches, requested and observed RAM, and app PSS from possible renderer PSS. Readiness checks include observation time. Neither a smaller translation payload nor a successful installation establishes a reduction in peak memory. Physical ARM64, manufacturer-specific installers and the reported A17 remain unverified.

## Installation evidence · 30 December

The signed candidate was exercised on disposable hosted emulators. The [project test](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52670803883) retained the project and language across the update from Beta 17 and a same-version reinstall. It then created a block. The [UI Designer test](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52670803822) exercised the packaged editor. The separate [memory study](BETA171-MEMORY.md) retains results for the older control, including the failure that makes that comparison workflow red.

### API 35, 16 KB image

The [first attempt](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52670803858/job/163001551006) installed versionCode 19 cleanly, opened the editor offline and successfully reinstalled the same package. It then installed and removed versionCode 18. Installing 19 again failed. The retained stack tail mentions ActivityManagerService and PackageManagerService. The cause was truncated.

On a [second fresh guest](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52670803858/job/163004808513), installation failed on historical versionCode 10 with a broken pipe to the package service. The Android runtime logged DeadSystemException for multiple system applications. The failures occurred at different steps. Neither establishes a link to the physical Galaxy A17 report. Future tests preserve the beginning and end of long ADB errors and a longer crash buffer. Test assertions and release requirements remain unchanged.

The [third guest](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52670803858/job/163007451774) completed the full sequence with the same binary. The [combined matrix](BETA171-MATRIX.md) covers 16 images and 160 upgrade checks. The [verified run](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52670803858) ended successfully after two rechecks. Ten images reached the editor and six reached recovery. The API 26 image lacked a provider. The API 27–31 providers did not meet the feature checks. The 38.0-beta2 image reported API 37. Offline status was unconfirmed on two images. Physical 16 KB ARM64 and sustained low-memory operation remain unverified.

Before publication, the Android release gate must run again on the approved main revision. The review gate verified the signed draft against the exact tested build commit. The later documentation, diagnostic output and historical patch-number checks do not change the APK.

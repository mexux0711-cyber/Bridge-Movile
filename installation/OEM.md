# Android installation compatibility by device

Reviewed on **29 December 2026** for the Superior Bridge Beta 15 installation work. [Phone-only instructions](PHONE.md) · [Ayuda en español](PHONE.es.md)

This is a review of platform rules, manufacturer guidance and the reported Beta 14 incident. **No physical handset result is inferred from these sources.** Menu labels and policies vary by model, regional firmware, update level and device management.

## Galaxy A17 5G incident

The owner reported “No se instaló la aplicación” after removing an earlier version. The [official Beta 14 APK](public.json) passed initial integrity, alignment and signature checks and used the Beta 13 signing certificate. We have no Package Manager status, confirmed blocking prompt or reproduction on the reporting phone. **The cause remains open.**

1. Ask for the exact message and which app displayed it, the Android and One UI versions, the previous beta and its origin, the APK filename and size, and approximate free internal space. Do not request a device identifier, a full system log or a screenshot of the entire About phone page. Samsung lists [4 GB](https://www.samsung.com/ae/smartphones/galaxy-a/galaxy-a17-5g-gray-128gb-sm-a176bzaemea/buy/) and [8 GB](https://www.samsung.com/in/smartphones/galaxy-a/galaxy-a17-5g-blue-128gb-sm-a176bzbmins/) variants and [multiple OS upgrades](https://news.samsung.com/in/samsung-launches-stylish-galaxy-a17-5g-with-ai-innovations-enhanced-durability-and-ois-enabled-no-shake-camera). The model name alone establishes neither the installed Android version nor RAM.
2. Check **Security and privacy → Auto Blocker** and record any explicit alert. [Samsung Auto Blocker](https://www.samsung.com/us/support/answer/ANS10003636/) can stop outside-store installs and restrict USB commands. [Authorization for the opening app](https://www.samsung.com/us/support/troubleshoot/TSG10001913/) is a separate control. An enabled feature is only a lead. Respect the block and keep protections enabled.
3. Check for another copy in [Secure Folder](https://www.samsung.com/ca/support/mobile-devices/use-secure-folder-on-your-samsung-galaxy/) if configured, other authorized users or managed profiles. A copy can preserve data the user still needs. Leave it in place.
4. If an explicit installer code becomes available, match it to the checks below. A blank screen **after** successful installation belongs in startup triage. No editor code runs while Android is deciding whether to install the APK.

## Decide who can act

| Evidence | Safe next step |
| --- | --- |
| Truncated download, different SHA-256, parse or no-certificates error | Recheck the exact APK against the matching release. Maintainers should inspect the distributed file, packaged resources, DEX and signature if a matching download fails. A transfer error can occur after release checks. |
| Incompatible update or downgrade | Check the installed version and origin in the intended profile. [Android update rules](https://developer.android.com/google/play/app-updates) require a matching app identity, compatible signing and a nondecreasing version code. Our releases require a strictly increasing code. Beta 14 has code 15. The file hash and signing certificate fingerprint serve different purposes. Preserve all copies. |
| `INSTALL_FAILED_CONFLICTING_PROVIDER` | Verify the authority named in the failure. The Beta 14 Live Sync provider uses `app.ime.bridgemobile.deploy`. [Android's authority check](https://android.googlesource.com/platform/frameworks/base/+/HEAD/services/core/java/com/android/server/pm/resolution/ComponentResolver.java) allows an update of the same package. Another installed package declaring that authority can collide even when the provider is private. Check development variants before changing the production authority or blaming Live Sync. |
| Administrator restriction, locked source setting or security warning | A [device or profile policy](https://developer.android.com/reference/android/os/UserManager#DISALLOW_INSTALL_UNKNOWN_SOURCES_GLOBALLY) can cover other users too. Contact the administrator. [Play Protect](https://support.google.com/android/answer/2812853?hl=en) can evaluate and block external apps independently of source authorization. Preserve the exact alert for review. |
| App absent from launcher, reported removal or inactive profile | Check [other users](https://support.google.com/android/answer/2865483?hl=en), work profile, [Private Space](https://developer.android.com/about/versions/15/behavior-changes-all), and any clone. Users can share app updates while keeping separate data. [Archiving](https://support.google.com/googleplay/answer/15523443) can retain app data while removing the software. Presence alone proves no conflict. Never clear data or remove a profile to diagnose. |
| Insufficient storage | Check usable internal space for download, staging and the installed app. An SD card or extra RAM is no measure of internal free space. Avoid a fixed minimum based on compressed APK size. |
| Unknown or ambiguous failure | [PackageInstaller](https://developer.android.com/reference/android/content/pm/PackageInstaller) separates blocked, conflict, invalid, incompatible and storage failures. Request only the specific code or redacted text, and leave the cause unclassified if none is available. |

## Developer verification and GitHub distribution

[Google's rollout schedule](https://developer.android.com/developer-verification) starts on **30 September 2026** for certified Android 8+ devices in Brazil, Indonesia, Singapore and Thailand. The first phase covers [specific participating stores](https://support.google.com/android/answer/17065026?hl=en). The [developer FAQ](https://developer.android.com/developer-verification/guides/faq) explicitly excludes direct APK downloads during that phase. A GitHub release opened directly from Files is outside that initial store rollout. Google describes broader coverage in 2027. Recheck the applicable date, installation source and exact warning for each report.

Maintainers should confirm developer identity and registration of `app.ime.bridgemobile` with the existing signing key in the appropriate developer console ahead of expansion. This review does not establish account status. A valid signature establishes no registration status. ADB tests exercise a different installation path and cannot certify the phone's interactive store, browser or Files experience. Never prescribe ADB to override policy.

## Manufacturer checklist

Use [Android's per-source model](https://developer.android.com/about/versions/oreo/android-8.0-changes) as the starting point. Identify the browser or file manager actually handing the APK to Android. Do not grant broad file access or disable a security service to install Superior Bridge.

| Device or software | What to inspect |
| --- | --- |
| Samsung One UI | Follow the Galaxy checks above. Record whether the alert names Auto Blocker, the installer, an administrator or Play Protect. |
| Xiaomi HyperOS, Redmi, POCO | Search for **Install unknown apps** under [Special permissions](https://www.mi.com/global/support/faq/details/KA-06974/). Record the warning verbatim. [Redmi guidance](https://www.mi.com/global/support/faq/details/KA-483389/) notes risks of external packages. Availability varies by model. |
| Xiaomi MIUI and older Redmi or POCO builds | Look for [Special app access under Privacy](https://www.mi.com/sg/support/faq/details/KA-06974/). Where present, [Dual apps](https://www.mi.com/global/support/article/KA-12531/) can hold separate data. Disabling the clone can erase it. |
| Motorola | Identify the source and installer step using [Motorola's external app guidance](https://help.motorola.com/hc/3266/12/global/en-us/CGd0e265.html). A browser download failure precedes installation. |
| Google Pixel | Distinguish [the opening app's authorization](https://support.google.com/pixelphone/answer/7391672?hl=en) from a Play Protect verdict or a separate private profile. |
| realme UI | [realme's version table](https://www.realme.com/in/support/kw/doc/2070195) places **Installation sources** under System security in UI 3–4 and More security and privacy in UI 5–7. Some editions use Special app access. |
| OPPO ColorOS | [OPPO's guidance for ColorOS 7+](https://support.oppo.com/eg/answer/?aid=2021288) distinguishes source authorization and a subsequent security scan. Record which one stopped the install. |
| OnePlus OxygenOS | Check the source named in [Special app access](https://service.oneplus.com/ae/search/search-detail?id=op450) and confirm the download is an APK. |
| REDMAGIC OS | Record the OS version and regional build family. [REDMAGIC distinguishes regional firmware](https://help.redmagic.gg/hc/en-us/articles/360033542691-Global-ROMs-and-Updates). No specific installer exception was verified. Use the Android checks and leave the firmware unchanged. |
| Nothing OS | [Nothing's download troubleshooting](https://support.nothing.tech/hc/en-us/articles/7456179628561-What-do-I-do-if-I-can-t-download-an-app-to-my-phone) covers network and space. Verify a completed download before attributing failure to the installer. |
| Huawei EMUI | [Huawei documents a Files-specific source block](https://consumer.huawei.com/cn/support/content/zh-cn00766399/) on listed builds including EMUI 11. Check the APK-capable Android version and actual WebView provider. Do not assume Google services or generalize to other operating systems. |
| Honor MagicOS | Check storage, installer interruptions and exact signature or parsing notices described by [HONOR support](https://www.honor.com/cn/support/content/zh-cn00406756/). Verify any region-specific warning on the affected build. |
| Android Go edition | Check storage first. Once installed, use [Android Go's memory guidance](https://developer.android.com/guide/topics/androidgo/best-practices) to test a cold start, returning from the background and reopening a project under memory pressure. |

## Android versions to exercise

The [Android API level table](https://developer.android.com/guide/topics/manifest/uses-sdk-element) maps platform releases to SDKs. These are regression checks. A passing manifest or emulator result leaves manufacturer-specific hardware, retail security policy and physical installation unverified.

| Android | What to verify |
| --- | --- |
| 8.0, 8.1, 9 (26–28) | Check the API 26 minimum, the opening app's permission and offline first launch. [WebView can come from Chrome](https://chromium.googlesource.com/chromium/src/+/HEAD/android_webview/docs/faq.md) here. [Chrome 138 was the last Chrome release for Android 8 and 9](https://support.google.com/chrome/blog/352616098/sunsetting-chrome-support-for-android-8-0-oreo-and-android-9-0-pie?hl=en-gb). Record actual provider and version. |
| 10, 11 (29–30) | Check standalone WebView availability and reopen existing projects with retained folder grants. [Android 11 storage restrictions](https://developer.android.com/about/versions/11/privacy/storage) can limit folders after installation. |
| 12, 12L, 13 (31–33) | Verify [explicit exported flags](https://developer.android.com/about/versions/12/behavior-changes-12) on filtered components in the packaged manifest. Exercise launcher, file opening and tablet recovery layout. |
| 14, 15 (34–35) | Minimum target levels for new installs rose to [23](https://developer.android.com/about/versions/14/behavior-changes-all) and [24](https://developer.android.com/about/versions/15/behavior-changes-all). Beta 14 targets 35. Check Private Space and archiving where offered. |
| 15, 16 (35–36) | Test both memory page sizes on supported images. [Android's 16 KB guidance](https://developer.android.com/guide/practices/page-sizes) covers Java-only APKs and bundled native dependencies. Recheck the final archive after each dependency change. Include a 64-bit-only device and its system WebView. |
| 17 (37) and subsequent available builds | Record the exact system image. Exercise startup recovery and large projects under [Android 17 per-app memory limits](https://developer.android.com/about/versions/17/behavior-changes-all). Review new platform rules before extending coverage. |

For a retail test, use an owner-authorized device and a disposable test project. Record installation via the phone's own installer, first offline launch, reopening the saved project, retained settings and permissions separately. Compare small and large projects across 2, 3, 4, 6 and 8+ GB variants when available. Do not erase a user's app to obtain a clean-install result.

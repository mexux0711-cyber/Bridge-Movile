# Android installation and startup

[Download the signed Beta 21 APK](https://github.com/mexux0711-cyber/Bridge-Movile/releases/download/v2.7.54-beta21/SuperiorBridge-2.7.54-beta21.apk) · [GitHub release](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta21) · [SHA-256](https://github.com/mexux0711-cyber/Bridge-Movile/blob/v2.7.54-beta21/installation/RELEASE.md) · [Recovery and export guide](../quality/STABILITY.md)

[Help on a phone](PHONE.md) · [Español](PHONE.es.md) · [Manufacturers](OEM.md) · [Release notes](RELEASE.md) · [SDK decision](SDK.md) · [Release procedure](MAINTAINERS.md)

**The Samsung Galaxy A17 5G report remains open.** The owner saw “No se instaló la aplicación” with Beta 14 after removing an earlier copy. No installer status or test on that handset was available. None of the virtual devices ran One UI. An ADB update on a development image cannot verify Samsung's interactive installer, work policies, Play Protect, developer verification or the settings of any other user.

## Android Beta 21 · Compiler and export checks

The [universal APK](https://github.com/mexux0711-cyber/Bridge-Movile/releases/download/v2.7.54-beta21/SuperiorBridge-2.7.54-beta21.apk) is 17,167,398 bytes, versionCode 28. SHA-256 `72001db7d0aa6b6c90db2ddf213d06a4c26e43e033c9c6241149c6a9b49be39e`.

[Back up your projects](../GUIDE.md#install-or-update), library and private templates before updating in place. The package ID `app.ime.bridgemobile` and certificate are unchanged. Editing requires Android 8 or later, a compatible WebView and at least **3 GB of physical RAM**. We recommend 4 GB. On a 2 GB device, use [project recovery](RAM182.md) to save backups.

Reopen a project, check your files and language, then [review an export](../GUIDE.md#review-an-export). Use a new empty document to protect older exports. Transfer a complete `.brproject` backup to [Windows Beta 1 r17](https://github.com/mexux0711-cyber/Bridge-PC/releases/tag/v0.1.0-beta.1) to continue there.

**Startup issue under investigation.** The review reproduced intermittent exits during cold starts and after an update on an Android 15 emulator with WebView 124 and simulated 16 KiB pages. The underlying cause and impact on physical devices remain unknown. Read the installation result, editor start and native recovery status separately.

[Review and startup tests](BETA21-MATRIX.md) · [Release tests](BETA21-RELEASE-MATRIX.md) · [Checksums and update notes](RELEASE.md)

## Android Beta 20.2 · Block repairs and animation timing

The [universal APK](https://github.com/mexux0711-cyber/Bridge-Movile/releases/download/v2.7.54-beta20.2/SuperiorBridge-2.7.54-beta20.2.apk) is 17,142,752 bytes, versionCode 27. SHA-256 `2d7c50e54e8d588589cce0dff44f1eeedb32010725f8190a9157bd4aba65f6d0`.

[Back up each project](../GUIDE.md#install-or-update), your library and private templates. Update the official app in place. The package ID `app.ime.bridgemobile` and certificate are unchanged. Editing requires Android 8 or later, a compatible WebView and at least **3 GB of physical RAM**. We recommend 4 GB. On a 2 GB device, use [project recovery](RAM182.md) to save backups.

Reopen a project and check its files and language. Try the [placement and animation checks](../quality/MAINTENANCE-20.2.md#for-creators). To continue on [Windows Beta 1 r16](https://github.com/mexux0711-cyber/Bridge-PC/commit/16f431fee2e5bf6c9ff848d9e14326d099f80540), transfer the full `.brproject` backup.

**Startup issue under investigation.** The Android 15 emulator with WebView 124 and simulated 16 KiB pages showed intermittent process exits during review. A later start succeeded on the same APK. The underlying cause and impact on physical devices remain unknown. Review the installation result, editor start and native recovery screen separately.

[Review tests](BETA20.2-MATRIX.md) · [Release tests](BETA20.2-RELEASE-MATRIX.md) · [Checksums and update notes](https://github.com/mexux0711-cyber/Bridge-Movile/blob/v2.7.54-beta20.2/installation/RELEASE.md)

## Android Beta 20.1 · Animation timing and block placement

The [universal APK](https://github.com/mexux0711-cyber/Bridge-Movile/releases/download/v2.7.54-beta20.1/SuperiorBridge-2.7.54-beta20.1.apk) is 17,134,560 bytes, versionCode 26. SHA-256 `c08a2a046c39d50f43d5ec58294b84d658d5558c4f6fbc1d3cb5fe79f9571447`.

[Back up each project](../GUIDE.md#install-or-update), your library and private templates. Update your official copy in place. The package ID `app.ime.bridgemobile` and certificate are unchanged. Editing requires Android 8 or later, a compatible WebView and at least **3 GB of physical RAM**. We recommend 4 GB. On a 2 GB device, use [project recovery](RAM182.md) to save backups.

Reopen a project and check its files and language. Try [Brisa’s first animation](../v3/ANIMATION.md), [check block placement](../quality/PLACEMENT.md) or move the entire .brproject to [Windows Beta 1 r15](https://github.com/mexux0711-cyber/Bridge-PC/commit/be540fa97da24eb3d486d4f6b27a2d7c2c38cd4f). The tests distinguish a successful installation, a working editor and a recovery screen. Continue monitoring Android 15 with WebView 124 and simulated 16 KiB pages.

[Review tests](BETA20.1-MATRIX.md) · [Release tests](BETA20.1-RELEASE-MATRIX.md) · [Checksums and update notes](https://github.com/mexux0711-cyber/Bridge-Movile/blob/v2.7.54-beta20.1/installation/RELEASE.md)

## Android Beta 20 · Animation editor

The [universal APK](https://github.com/mexux0711-cyber/Bridge-Movile/releases/download/v2.7.54-beta20/SuperiorBridge-2.7.54-beta20.apk) is 17,109,912 bytes, versionCode 25. SHA-256 `4401f7116d5eb0c90d932287944225b539de4d48b9009b9458c5b879d40d5de6`.

[Back up each project](../GUIDE.md#install-or-update), your library and private templates. Update your official copy in place. The package ID `app.ime.bridgemobile` and certificate are unchanged. Editing requires Android 8 or later, a compatible WebView and at least **3 GB of physical RAM**. We recommend 4 GB. On a 2 GB device, use [project recovery](RAM182.md) to save backups.

Reopen a project and check its files and language. Try [Brisa’s first animation](../v3/ANIMATION.md) or move the entire .brproject to [Windows Beta 1 r14](https://github.com/mexux0711-cyber/Bridge-PC/commit/cd0836936411c65d183491c920a4198ccf884e70). The tests distinguish a successful installation, a working editor and a recovery screen. Continue monitoring Android 15 with WebView 124 and simulated 16 KiB pages.

[Review tests](BETA20-MATRIX.md) · [Release tests](BETA20-RELEASE-MATRIX.md) · [Checksums and update notes](https://github.com/mexux0711-cyber/Bridge-Movile/blob/v2.7.54-beta20/installation/RELEASE.md)

## Android Beta 19.1 · Custom block components

The [universal APK](https://github.com/mexux0711-cyber/Bridge-Movile/releases/download/v2.7.54-beta19.1/SuperiorBridge-2.7.54-beta19.1.apk) is 17,056,307 bytes, versionCode 24. SHA-256 `96783bdb2d233c2dfe34e9cdc17d7bd25f4a9e1f605e5b4dd7b0ed203cf47bc1`.

[Back up each project](../GUIDE.md#install-or-update) and export your Library and private templates separately. Install over your official copy. This build retains `app.ime.bridgemobile` and the original certificate. The editor requires Android 8 or later, a compatible WebView and at least **3 GB of physical RAM**. We recommend 4 GB. On devices below the threshold, use [project recovery](RAM182.md) to save copies without opening the editor.

After updating, reopen an existing project and check its language and files. Read the [custom block guide](../quality/CUSTOM-BLOCKS.md) or transfer the complete `.brproject` to [Windows Beta 1 r13](https://github.com/mexux0711-cyber/Bridge-PC/commit/7bbb64a1e395532d22c8696e6a6d5ce18932c371).

[Review tests](BETA191-MATRIX.md) · [Release tests](BETA191-RELEASE-MATRIX.md) · [Checksums and update notes](https://github.com/mexux0711-cyber/Bridge-Movile/blob/v2.7.54-beta19.1/installation/RELEASE.md)

Keep Android 15 emulation with simulated 16 KiB pages and WebView 124 under observation. The first review run recorded both a startup exit and a Package Manager interruption. The full repeat passed on the same APK. Native recovery on older WebViews is recorded separately from successful editor launches.

## Android Beta 19 · Entity behavior

The [signed universal APK](https://github.com/mexux0711-cyber/Bridge-Movile/releases/download/v2.7.54-beta19/SuperiorBridge-2.7.54-beta19.apk) is 17,027,362 bytes, versionCode 23. [Back up your projects](../GUIDE.md#install-or-update) and Library separately, then install over your official copy. Keep the original installation. The editor requires Android 8 or newer, a compatible WebView and **3 GB of physical RAM**. We recommend 4 GB. On a 2 GB device, use [project recovery](RAM182.md) to export saved projects without starting the editor.

Open **Create → Entity → Vigía → Behavior**. Follow the [illustrated guide](../v3/VIGIA.md) or move a project to [Windows Beta 1 r12](https://github.com/mexux0711-cyber/Bridge-PC/releases/tag/v0.1.0-beta.1). Keep the editable project when exporting a game pack.

[Review tests](BETA19-MATRIX.md) · [Release tests](BETA19-RELEASE-MATRIX.md) · [Checksums and update notes](https://github.com/mexux0711-cyber/Bridge-Movile/blob/v2.7.54-beta19/installation/RELEASE.md)

The Android 15 emulator with simulated 16 KiB pages and WebView 124 showed intermittent startup failures. The earlier reports are linked from the test records. Emulator checks do not confirm physical ARM or vendor-specific compatibility.

## Android Beta 18.2 · Library and measurements

The [signed universal APK](https://github.com/mexux0711-cyber/Bridge-Movile/releases/download/v2.7.54-beta18.2/SuperiorBridge-2.7.54-beta18.2.apk) is 16,965,133 bytes, versionCode 22. [Back up your projects and private templates](../GUIDE.md#install-or-update) and install over the previous official version. Keep library backups separate from your project files.

The editor requires Android 8 or later, a compatible Android System WebView and **at least 3 GB of physical RAM**. We recommend 4 GB. Memory expansion and swap do not count. Beta 18.1 was the last version targeting 2 GB. If the startup warning appears, choose **Back up without opening the editor**. Save each project outside the app and verify the files on a supported device before changing the installation. [Project rescue and memory policy](RAM182.md).

The Android 15 emulator with simulated 16 KiB pages and WebView 124 recorded intermittent startup exits during review. The editor opened on retry. See the [review matrix](BETA182-MATRIX.md) and the [release matrix](BETA182-RELEASE-MATRIX.md) for the separate results. The cause remains unconfirmed.

## Android Beta 18.1 · File selection

The [signed universal APK](https://github.com/mexux0711-cyber/Bridge-Movile/releases/download/v2.7.54-beta18.1/SuperiorBridge-2.7.54-beta18.1.apk) is 16,878,421 bytes, versionCode 21. Keep your existing installation and [back up projects and templates](../GUIDE.md#install-or-update) before updating. The private import provider and the existing Quick Deploy provider use different authorities. The picker requires no additional storage permissions. See the [release matrix](BETA181-RELEASE-MATRIX.md), [review matrix](BETA181-MATRIX.md) and [native picker results](../quality/IMPORT-RESULTS.md).

## Android Beta 18

The signed universal APK is `SuperiorBridge-2.7.54-beta18.apk` (versionCode 20, 16,845,653 bytes). [Back up projects and templates](../GUIDE.md#install-or-update), then update over your official installation from Beta 9 or later. If installation fails, keep the existing app and check the [phone guide](PHONE.md).

Open **Create → Entity** in a project with both packs. [Create Brisa](../quality/ENTITY-DESIGNER.md) or open her [.brproject backup](../examples/Brisa.brproject). On a low-memory device, let Android finish starting before opening the editor. If the native recovery screen appears, retry or start in safe mode. Keep your app data.

[Release installation matrix](BETA18-RELEASE-MATRIX.md) · [Review matrix](BETA18-MATRIX.md) · [Startup results and limits](../quality/ENTITY-RESULTS.md) · [Memory study](MEMORY.md)

## Android Beta 17.1

The signed universal APK is `SuperiorBridge-2.7.54-beta17.1.apk` (versionCode 19, 16,746,587 bytes). [Back up your projects and private templates](../GUIDE.md#install-or-update), then install over your official Beta 9 or newer. Keep your existing installation if an update fails.

See the [release installation matrix](BETA171-RELEASE-MATRIX.md) for the public build. The separate [review matrix](BETA171-MATRIX.md) covered 160 upgrade checks across 16 emulator images after two rechecks. Ten images opened the editor and six opened native recovery with an old or unavailable WebView.

[Device support and review retries](BETA171-SUPPORT.md) · [Memory comparison](BETA171-MEMORY.md) · [Package tests](../quality/STABILITY-RESULTS.md)

## Android Beta 17

The signed universal APK is `SuperiorBridge-2.7.54-beta17.apk` (versionCode 18, 16,734,232 bytes). Keep the existing installation. [Back up your projects and templates](../GUIDE.md#install-or-update) before applying the update.

The [release run](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52659883859) passed on its first attempt on main. The [release matrix](BETA17-RELEASE-MATRIX.md) matches the [review results](BETA17-MATRIX.md). All 16 emulator images completed nine historical upgrade paths each. The 144 replacements kept the checked Package Manager identity. Ten images opened the editor. Six showed native recovery with an old or unavailable WebView. The simulated 16 KB images use a fixed 120-second observation window before installation. The earlier [review retries](../quality/BLOCK-RESULTS.md#android-installation-matrix) remain relevant.

The [project test](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52659883798) verified the active project, language and target through an update from Beta 16 and a same-version reinstall, then created a new block. The [UI Designer test](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52659883877) also passed. [Block guide](../quality/BLOCKS.md) · [Windows game tests](../quality/BLOCK-RESULTS.md#real-minecraft-test)

A [separate early-start investigation](BETA17-RELEASE-STARTUP.md) recorded a low-memory process exit on one freshly started Android 16 virtual device. A second guest showed native recovery after Android stopped WebView. The virtual-device results cannot establish a memory minimum, physical ARM compatibility or Samsung installer behavior.

## Android Beta 16

The universal APK is `SuperiorBridge-2.7.54-beta16.apk` (`versionCode` 17, 16,668,423 bytes). Android 8 or later is required to install it. The editor also needs a compatible WebView. [Back up your projects before updating](../GUIDE.md#install-or-update).

The [signed APK matrix](BETA16-MATRIX.md) records eight successful upgrades on each of 16 disposable x86 or x86_64 emulator images. All 128 replacements from Beta 9 through Beta 15, including both builds of Beta 10, retained the checked installation metadata. A [separate project test](../evidence/ui16/upgrade.jsonl) checked the project name, Spanish preference and target version after upgrading from Beta 15 and reinstalling Beta 16.

| After clean install and after updating from Beta 15 | Images | Emulator configuration |
| --- | ---: | --- |
| Editor opened | 10 | API 32 and later, including four images with simulated 16 KB pages |
| Native recovery only | 6 | No provider on API 26, older providers on API 27–31 |

The review matrix recorded zero startup process exits. The [publication workflow](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52644690789) used the same signed APK on main. The [first run](BETA16-MAIN-FIRST.md) was incomplete in two guests. On [API 35 with simulated 16 KB pages](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52644690789/job/162915095187), ADB reported a broken pipe calling the package service after three upgrades. On [API 37](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52644690789/job/162915095410), UI Automator exited with status 137 after seven upgrades. Both guests had already opened the editor on a clean installation. The [second report](BETA16-MAIN-SECOND.md) shows that API 37 passed. On [the new API 35 guest](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52644690789/job/162918985590) the fourth upgrade succeeded. ADB then lost the package service when installing Beta 12 as the next starting point. Both API 35 interruptions coincided with Android reporting DeadSystemException in other processes. See [log excerpts](../evidence/ui16/release-interruptions.txt) with runner paths shortened. The available logs do not identify the initial cause. These interruptions left update checks outstanding.

The [third API 35 run](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52644690789/job/162922161606) completed all eight upgrades and both editor starts without a recorded exit. The [release matrix](BETA16-RELEASE-MATRIX.md) combines the completed jobs across all three attempts. The final results match the review matrix. The checks for [project retention](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52644690454) and the [offline designer](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52644690596) also ran on main.

A separate [cold-start test on the distributed APK](BETA16-RELEASE-STARTUP.md) reproduced a native process exit on Android 15 with WebView 124. Another guest showed native recovery when Android 16 killed the renderer under memory pressure. See the [earlier Beta 16 investigation](BETA16-STARTUP.md). Physical ARM devices, Samsung One UI and Minecraft still need testing.

[Optional Windows diagnostics](https://github.com/mexux0711-cyber/Bridge-PC/releases/download/v0.1.0-beta.1/SuperiorBridge-Android-Diagnostics.zip) · [Device-specific notes](OEM.md) · [Beta 15 installation history](#published-beta-15)

## Published Beta 15

[Signed APK](https://github.com/mexux0711-cyber/Bridge-Movile/releases/download/v2.7.54-beta15/SuperiorBridge-2.7.54-beta15.apk) · [Beta 15 release notes](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta15) · [Optional Windows diagnostic ZIP](https://github.com/mexux0711-cyber/Bridge-PC/releases/download/v0.1.0-beta.1/SuperiorBridge-Android-Diagnostics.zip)

The [release checks on main](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52628112854) exercised the same signed file as the review. See the [release matrix](RELEASE-MATRIX.md) for the individual results, including network status. For the four simulated 16 KB guests, the release check starts installation after an additional 120 seconds of system boot observation. The [first run](MAIN-BLOCKED.md), [full repeat](REPEAT-BLOCKED.md) and [Android 16 retry](ISOLATED-BLOCKED.md) failed at the earlier timing. The [first sampled run](SAMPLED-BLOCKED.md) also required retries for an Android 15 process exit and an interrupted Android 17 UI automation check. Those results remain relevant to low-memory devices. A [separate project test](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52628112853) retained the project, Spanish language and target version across both the update and same-version installation. [Memory stress findings](MEMORY.md) remain separate from the installer results.

## Beta 15 review repeat on the signed APK

The [final per-image report](FINAL-MATRIX.md) and [GitHub run](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52622706188) passed on all 16 virtual devices. Each completed a clean install, same-version reinstall, install after removing a test copy and seven historical updates. **112 updates** retained the checked Package Manager metadata. The editor opened on 10 images. Six images reached native recovery only. Connectivity was confirmed off on 14 images and remained unconfirmed on API 26 and the 37.2 image. No process exits were recorded in this run.

The APK remained byte-identical to the [earlier blocked run](RESULTS.md). On the simulated 16 KB images the repeat tracked the process for 40 seconds before attaching UI Automator to reduce measurement overhead. A process exit still fails the check. [Separate stress tests](MEMORY.md) showed real low-memory terminations and an intermittent native crash. The successful repeat does not resolve these risks.

## What changed in the package

| Release | Code | APK bytes | DEX bytes | Providers |
|---|---:|---:|---:|---:|
| Beta 12 | 13 | 13,885,374 | 61,496 | 0 |
| Beta 13 | 14 | 16,450,014 | 61,496 | 0 |
| Beta 14 | 15 | 16,495,393 | 89,900 | 1 |
| Beta 15 | 16 | 16,511,777 | 111,880 | 1 |
| Beta 16 | 17 | 16,668,423 | 111,880 | 1 |

The [static record](audit.json) covers [eight earlier APKs](public.json), including both Beta 10 builds, plus Beta 16. Beta 16 adds 156,646 bytes over Beta 15. The DEX size, provider count and compiled resource table hash are unchanged. It retains Android 8 as the minimum and API 35 as both compile and target SDK.

Beta 13 expanded editor data and scripts. Beta 14 added native Live Sync code, the game package query and the Quick Deploy provider. Beta 15 changed Android startup handling, translations and the authority lookup for development builds. Beta 16 adds [UI Designer](../quality/UI-DESIGNER.md) and [filters temporary Chromium files from compiled output](../quality/UI-RESULTS.md#compiler-regression).

- All nine archives verified with the same certificate (`2260a257037a121715295a7964a1ec986c4c5f9a0858c5d70dbba3b488ba9a4b`), v2/v3 signatures, alignment and a single DEX 038. No native library, ABI-specific split or separate installation file was present. See [verification code](verify.py).
- Betas 12–16 have byte-identical uncompressed resource tables. Betas 12–15 have 22 stored ZIP entries and Beta 16 has 24. AAPT decoded the compiled manifest, resources and both icon XML files. Android 13+ has a monochrome layer. The manifest declares no required sensor or special hardware. AAPT infers basic touchscreen emulation.
- Production keeps `app.ime.bridgemobile`, its existing WebView origin and data, disabled system backup, no cleartext traffic, hardware acceleration and the Internet permission. Only Main is exported. Its launcher and content document filters remain in place. TextEditor stays private.
- Beta 14 introduced one private provider at `app.ime.bridgemobile.deploy`. Quick Deploy hands out individual temporary read grants. The tested updates retained the provider, including when the Linux development build was installed alongside production. A different package claiming the same authority on a particular phone remains possible. Check ownership before drawing a conclusion.
- The old Linux local build used the production ID with a separate key. This could block an official update on a device that had installed that build. Test installations now use `app.ime.bridgemobile.dev`, a private development key and `app.ime.bridgemobile.dev.deploy` on both hosts. No evidence shows that the Galaxy owner used a test key.
- Windows signed the Beta 15 candidate. Linux independently rebuilt the unsigned production layout and a separate signed test app. The [Linux comparison](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52621245331/job/162836187600) found matching manifest, resource table, DEX bytes and entry layout. Differences in ZIP metadata or signatures can still change the entire file hash.

## Beta 15 emulator installations and limitations

Read the [earlier per-image report](RESULTS.md) alongside the [workflow](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52621245331). Tests only modified disposable GitHub-hosted emulators. Before installation the runner checked byte count and SHA-256, disabled guest connectivity and recorded the network route. It exercised a fresh installation, same-code replacement, installation following removal of the previous test fixture and each public APK upgraded individually. It checked the Package Manager path, code, registered authority and continuity of available UID, first-install time and data-directory inode fields. This is separate from reading project contents.

A launcher result requires a running foreground app and UI evidence. The editor check waits for project readiness, the workshop, a laid-out root and an Android visual callback. Recovery counts as an accessible native interface only. On Android 17, the API 37 AVD switched Beta 14 to Spanish, upgraded, confirmed the selection and opened the workshop. The initial [Windows checker](https://github.com/mexux0711-cyber/Bridge-PC/tree/a13cab7cc53513ae998f4033927dafa3bb55ad82/android-diagnostics) also ran as a .NET CLI against that authorized virtual device and reported the correct profile, authority owner and code. The [final Windows revision](https://github.com/mexux0711-cyber/Bridge-PC/tree/bd8e6184788945dfe31ea5184812d67e999c571e/android-diagnostics) also interprets the observed storage message when a code is absent. It passed 201 offline checks with simulated ADB and WinForms. The normal PC editor still runs independently.

The Android 16 default image had approximately 144 MiB free after reserving temporary test blocks. Package Manager returned an installation-volume exception. Installation succeeded after removing only the fixture. A [repeat of the storage check](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52622706188/job/162841328887) recorded “Requested internal only, but not enough space” without an INSTALL_FAILED code. This is a test condition, not a recommended storage threshold.

In the [first full run](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52620284965), Android 10's system process ran out of heap during fixture setup, and a Quickstep system dialog obscured Android 16. The retest set a realistic Android 10 VM heap and waited for first boot and Quickstep. It never dismissed an app crash or an Android security prompt. An earlier experimental build also mistook a relative dynamic import failure in WebView for a failed editor. The signed Beta 15 APK resolves both module loads against the editor origin.

### What worked and what remains open

The [earlier matrix](RESULTS.md) recorded **16 fresh installations, 16 same-version replacements, 16 installs after removing a test fixture and 112 in-place upgrades**. The last figure is 16 images times seven actual APKs. It does not represent 112 different phones. The standard API 35 image additionally opened the editor after every historical upgrade. The 38.0-beta2 simulator reported API 37, so there is no claim of coverage of a final API 38 release.

The first full compatibility report blocked distribution. In the API 35 Google APIs 16 KB guest the process exited and the editor came up after relaunch. In the corresponding API 36 guest Android stopped the renderer and the recovery screen remained accessible. An [independent cold-start investigation](MEMORY.md) recorded low-memory kills as well as an intermittent native crash. Android 8 through Android 12 images shipped with either no provider or one too old for required JavaScript features. They reached recovery. Android 12L and newer default images reached the editor. These are observations of the listed system images and WebView versions. An up-to-date supported WebView is necessary across all Android releases.

### Opening an existing project

In the [project retention test](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52621825167), the Android 17 emulator created “Mi primer add-on” from the Moon Gem example on the actual Beta 14 APK. The test reopened the Projects panel after updating in place to Beta 15 and again after reinstalling Beta 15. It verified the active project name, target 1.26.70, Spanish preference and Package Manager identity each time. The test reads the user interface without accessing private files. Byte-level pack checks run separately in the browser.

| Beta 14 | After upgrading | Reinstalled Beta 15 |
|---|---|---|
| ![Original project](screens/project-before.png) | ![Updated](screens/project-after.png) | ![Same version](screens/project-reinstall.png) |

## Beta 15 recovery and project checks

- [Native recovery](../android-recovery/README.md) checks WebView and handles initialization errors, foreground timeouts, interrupted starts and lost renderers. Safe start suppresses project and tab restore for that session. The recovery panel only resets temporary startup attempts. Backups require an accessible project and working WebView. No code removes projects, templates, preferences or grants.
- JVM checks cover the low-memory policy at 2, 3, 4, 6, 8 and 12 GiB. Browser tests on the final APK exercised normal, safe and missing-module paths, selected project restoration, reversible reduced effects, backup without activation and UTF-8/CRLF preservation. These tests do not measure physical memory, sustained heat or graphics-driver behavior.
- A same-profile upgrade in desktop Chromium using Beta 14 and Beta 15 packaged assets retained pack hashes, four editable cards and a private template. Both transfer directions with Windows r5 retained scripts, editable nodes, settings and backup data. The packaged comparison matched 631 entries, eight code assets and three test suites. Android Live Sync, recovery and permission-loss checks passed on the host.
- Earlier paired compiler tests twice surfaced a transient missing Chromium `.crswap` file on the unchanged Windows r5 build. An isolated trace and the final paired run passed, including 15 output files, incremental compilation and a rename. The [Beta 16 regression tests](../quality/UI-RESULTS.md#compiler-regression) later reproduced this issue and verified the fix.
- No physical Android, ARMv7, ARM64, 64-bit-only ARM, ARM 16 KB kernel, Samsung Remote Test Lab, real OEM installer, Android Go hardware, archived package, managed profile or retail Minecraft result was obtained. Persisted file grants and large-project behavior under actual memory pressure remain device checks. Do not clear data or uninstall a user's app to reproduce an emulator procedure.

## Beta 15 emulator screenshots

Unmodified screenshots from [the signed candidate run](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52620284965). The Android 8 image had no WebView provider.

| Android 17 fresh start | Spanish workshop after update | Android 8 fallback | Android 15 after update, 16 KB |
|---|---|---|---|
| ![Editor](screens/android17-editor.png) | ![Workshop](screens/android17-after-update.png) | ![Recovery](screens/android8-no-webview.png) | ![16 KB](screens/android15-16k-after-update.png) |

# Superior Bridge won't install on Android

**English** · [Español](PHONE.es.md) · [Device and Android version notes](OEM.md)

You can do these checks on your phone. **Keep your existing installation and its data.** If the app still opens, save your work, use **Create → Projects → Save .brproject backup** for each project and [export private templates separately](../GUIDE.md#share-or-import-one-template). Store the copies outside the app. If you already uninstalled, preserve any backups and skip this step.

## 1. Record what happened

Before dismissing the message, tap **Details** or **More info** if offered. Write down the exact words, any code starting with `INSTALL_` and which app showed the message. If you only see “App not installed”, record that. Android sometimes gives no other detail.

**On a Galaxy A17 5G**, open **Settings → About phone → Software information** and note Android and One UI versions. Search Settings for **Auto Blocker** and note whether it is active. [Samsung explains what it can block](https://www.samsung.com/us/support/answer/ANS10003636/). An enabled setting alone cannot establish why an installation failed. Keep security protections on.

## 2. Check the download

1. Check **Settings → About phone** for Android 8.0 or newer and **Settings → Storage** for free **internal** space. Android needs working space beyond the downloaded file. If needed, move only your own backed-up files to another location.
2. Use the **APK** under **Assets** on the [official GitHub release](https://github.com/mexux0711-cyber/Bridge-Movile/releases). One file covers all supported processors. Skip the source ZIP, development builds and forwarded copies.
3. Wait for the download to finish. Open the file's **Details** in Downloads or Files. Compare the exact byte count to the release when available. A rounded size in MB is inconclusive. If your phone already shows SHA-256, compare the entire value. If either value differs, stop and download a fresh copy from the official release. No extra app is required.

Beta 21 requires at least 3 GB of physical RAM for editing. We recommend 4 GB. Beta 18.1 was the last version targeting 2 GB. If the startup warning appears, choose **Back up without opening the editor**. Save each project outside the app and verify the files on a supported device before changing the installation. [Recovery guide](RAM182.md).

The [Beta 21 APK](https://github.com/mexux0711-cyber/Bridge-Movile/releases/download/v2.7.54-beta21/SuperiorBridge-2.7.54-beta21.apk) is **17,167,398 bytes**. Check its [exact SHA-256](https://github.com/mexux0711-cyber/Bridge-Movile/blob/v2.7.54-beta21/installation/RELEASE.md).

SHA-256 · Beta 21

`72001db7d0aa6b6c90db2ddf213d06a4c26e43e033c9c6241149c6a9b49be39e`

For the [Beta 14 report](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta14) only, the file is `SuperiorBridge-2.7.54-beta14.apk`, **16,495,393 bytes**. Its [file SHA-256](public.json) is `d4f6cbce7ec0165041a396d55509b82ecbc2aa108a00df336e8deec6e60abc81`. Each release has its own values.

**If installation succeeded but the editor closes**, see the [startup notes](README.md). An Android 15 emulator with WebView 124 and simulated 16 KiB pages showed intermittent exits. The cause and impact on physical devices remain unknown.

## 3. Match the message

- **The phone asks which app may install the file.** Android checks the app that opens the APK, such as My Files or your browser. On a personal phone, if you trust the verified download and local policy permits it, review the system's **Install unknown apps** prompt for that app alone. Revoke any temporary permission afterwards. [Android's guidance on external sources](https://support.google.com/pixelphone/answer/7391672?hl=en) explains the risks.
- **Auto Blocker, Play Protect, administrator, security scan or unverified developer.** Stop if the phone blocks installation. Keep the exact warning. Contact your administrator for a managed device or the project maintainers for a developer warning. Leave [Play Protect](https://support.google.com/android/answer/2812853?hl=en) and vendor security features enabled. Do not use another installer to get around a block.
- **Conflict, different signature or older version.** Check **Settings → Apps** for both Superior Bridge and Bridge Mobile. If available, check your own other users, work profile, Secure Folder, Private Space, Dual apps and archived apps. A missing home screen icon does not rule out an existing copy. Leave copies and profiles intact. Tell support the previous beta and where you got it. Never force a downgrade.
- **Invalid package or parse error.** Check Android version and repeat the download checks. If the official file still fails, report the exact message. Do not unpack, rename or re-sign it.
- **Generic failure only.** If no protection blocked installation, save your work and restart the phone once. Open the checked APK in the intended profile. From an official Beta 9 or later choose **Update** when offered. If you expected an update and Android proposes a separate installation, pause and check the profile and file. [Beta 8 has a separate transfer procedure](../GUIDE.md#install-or-update).

### If the app installed but won't open

A blank screen or a crash after installation is a launch problem. Check for official system and WebView updates. [Older phones can use Chrome for WebView](https://chromium.googlesource.com/chromium/src/+/HEAD/android_webview/docs/faq.md).

If the recovery screen appears, record the error and check WebView. Safe mode skips reopening the last project and tabs. Project recovery needs a working WebView to copy saved files. Keep app storage intact.

## 4. Ask for help safely

Send the following short report to the maintainers. [GitHub issues](https://github.com/mexux0711-cyber/Bridge-Movile/issues) are public. Redact screenshots before posting or just type the message.

- Phone model, Android version and manufacturer software version.
- APK filename, release, exact size if shown and whether the download matched.
- Previous beta if known, fresh install or update, and app used to open the APK.
- Approximate free internal space. Note any managed profile or security warning without naming the organization.
- Stage of failure and exact message or code. If no code appeared, say so.

Exclude account names, device identifiers, personal paths, project files and full logs. **A computer is optional.** If the owner later permits USB diagnostics and device policy allows them, the [PC diagnostic tool](https://github.com/mexux0711-cyber/Bridge-PC/tree/bd8e6184788945dfe31ea5184812d67e999c571e/android-diagnostics) has a read-only mode. It cannot guarantee recovery of a past installer error. [Download the Windows ZIP](https://github.com/mexux0711-cyber/Bridge-PC/releases/download/v0.1.0-beta.1/SuperiorBridge-Android-Diagnostics.zip).

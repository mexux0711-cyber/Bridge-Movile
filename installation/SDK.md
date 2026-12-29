# Beta 15 SDK and packaging decision

Reviewed 29 December 2026. Keep the [release manifest](../app/AndroidManifest.xml) at **minimum API 26, target 35** and compile against API 35 for this GitHub update. The [minimum governs platform eligibility](https://developer.android.com/guide/topics/manifest/uses-sdk-element), the target selects compatibility behavior and the [compile SDK](https://developer.android.com/build) supplies APIs at build time. No installer status from the [Galaxy A17 5G report](OEM.md) points to a target or toolchain defect.

## Distribution and SDK choices

[Google Play](https://developer.android.com/google/play/requirements/target-sdk) requires API 36+ for new mobile apps and updates from 31 August 2026. Its separate availability threshold for existing mobile listings is 35. This candidate targets [direct APK distribution](https://developer.android.com/distribute/marketing-tools/alternative-distribution) through GitHub. Android's installer, signing, device management and [source verification rules](OEM.md#developer-verification-and-github-distribution) still apply. Revisit Play policy before any store submission.

| SDK | Applicability |
| --- | --- |
| 35 · Android 15 | Current compile and target pair. Exercise [edge-to-edge](https://developer.android.com/about/versions/15/behavior-changes-15) in the WebView, recovery screen and native editor. |
| 36 · Android 16 | Next target candidate. Test [predictive Back and insets](https://developer.android.com/about/versions/16/behavior-changes-16) before changing it. Both activities handle Back, including unsaved text, and the manifest currently opts out of predictive Back. |
| 37 · Android 17 | Test the current APK first. Before retargeting, verify [large-screen resizing](https://developer.android.com/blog/posts/prepare-your-app-for-the-resizability-and-orientation-changes-in-android-17) and [local network access](https://developer.android.com/privacy-and-security/local-network-permission). Folder-based Live Sync alone needs no LAN permission. |
| 38 preview | [Google's SDK catalog](https://dl.google.com/android/repository/repository2-3.xml) lists Platform 37.2 and Build Tools 37.0.0. Platform 38.0-beta2 still declares API 37.2 and codename `DEV`. Build Tools 38.0.0-rc2 is a release candidate. Keep these previews in separate exploratory tests. |

## Universal APK

The [final APK checks](verify.py) require one DEX, no split and no packaged native libraries. Android supplies the runtime and WebView. The same APK can serve ARMv7, ARM64, x86, x86_64 and 64-bit-only systems with a compatible Android runtime. Verify each separately. [Android supports managed code on 16 KB devices](https://developer.android.com/guide/practices/page-sizes). [AOSP distinguishes ARM64 kernels from x86_64 simulation](https://source.android.com/docs/core/architecture/16kb-page-size/16kb). Record ABI and `getconf PAGE_SIZE` on the test system. An emulator reporting 16384 does not establish ARM64 hardware coverage.

- [Android 11 requirements](https://developer.android.com/about/versions/11/behavior-changes-11) apply. Store `resources.arsc` uncompressed on a four-byte boundary. [Align before signing](https://developer.android.com/tools/zipalign). Verification with `zipalign -c -P 16 4` checks ZIP placement. Any future native library also requires ELF segment checks.
- Verify the pinned release certificate and [v2 and v3 signatures](https://source.android.com/docs/security/features/apksigning). Android 8 understands v2 and Android 9 adds v3. [v4](https://source.android.com/docs/security/features/apksigning/v4) supports incremental installation with a separate file. Regular single-APK delivery uses the embedded signatures.
- [Android checks provider authorities across packages](https://android.googlesource.com/platform/frameworks/base/+/HEAD/services/core/java/com/android/server/pm/resolution/ComponentResolver.java). Updates retain `app.ime.bridgemobile.deploy`. [Local builds](package.py) use a separate ID and `app.ime.bridgemobile.dev.deploy` to prevent collisions.

## Build maintenance

[Windows](../build-windows.py) and [Linux](../build.sh) use ECJ, D8, AAPT and Build Tools 35.0.0. The [pinned Android API JAR](../dependencies.json) matched `android.jar` in [Google's Platform 35 revision 2](https://dl.google.com/android/repository/platform-35_r02.zip) byte for byte in this review. Its SHA-256 is `4566663c3876e022b4fa4ced8c8697c4ab1688267f090114fd92d027b32e619b`.

Windows uses Python ZIP handling and sorted class inputs. Linux uses `zip` and filesystem traversal. Compare manifests, resources, editor assets, DEX contents and behavior on both hosts. Publish the digest of the exact signed artifact. ZIP metadata and input ordering can change archive hashes.

Pilot [standalone AAPT2](https://developer.android.com/tools/aapt2) with pinned newer Build Tools before a target increase. It supports incremental resource compilation without changing the editor. [Android Gradle Plugin](https://developer.android.com/build/releases/about-agp) could unify variants and reduce duplicated host scripts, at the cost of migrating the editor preparation, signing and offline dependency steps. Require equivalent resource IDs, icon layers, offline startup and signed update tests before switching. Keep historical APK checks tied to their original SDK values.

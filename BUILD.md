# Build and test Superior Bridge for Android

## Android Beta 21 · Release checks

Follow the [compiler verification guide](quality/COMPILER-21.md#reproduce-with-synthetic-data) with Android version code 28 and Windows file version 0.1.0.17. Run the tests against the exact files intended for distribution. The Windows update test uses a temporary profile and a retained installer listed in the [r16 archive](https://github.com/mexux0711-cyber/Bridge-PC/blob/main/desktop/MAINTENANCE-20.2.md). Verify its SHA-256 before use. [Review evidence](quality/COMPILER-21-REVIEW.md).

```powershell
python quality/shared.py --peer ../Bridge-PC
python -B installation/verify.py build/SuperiorBridge-2.7.54-beta21.apk
node quality/compiler21.mjs
node quality/script-compiler21.mjs
node quality/placement-compiler21.mjs
node quality/pack-integrity21.mjs
python -B quality/pack-integrity21-native.py
```

### Packaged editor tests

Run the native helper from each checkout. Android requires a JDK. Windows needs the .NET Framework compiler.

Use Python 3.10+ with assertions enabled, Node.js 22.12 or later, Playwright and a local Chromium executable in `CHROME`. From the Android checkout, pass the signed APK, portable ZIP and setup program. First run the [module and matrix checks](quality/MAINTENANCE-20.2.md#source-and-packaged-modules) on both extracted packages. [Placement tests](quality/PLACEMENT.md) and [animation support](v3/ANIMATION.md) describe expected outcomes.

```sh
python quality/compiler21-browser.py candidate.apk portable.zip
python quality/pack-integrity21-browser.py candidate.apk portable.zip
python repair.py candidate.apk portable.zip
python repair.py candidate.apk portable.zip --separate
python duplicate.py candidate.apk portable.zip
python slab_reuse.py candidate.apk portable.zip
python check_animation_20_1.py candidate.apk portable.zip
python check_placement_20_1.py candidate.apk portable.zip --strict --addon placement.mcaddon
python quality/placement-workshop.py candidate.apk portable.zip
python v3/animation-maintenance.py candidate.apk portable.zip
python quality/artifacts.py candidate.apk portable.zip setup.exe
```

Run the [import and cancellation checks](quality/IMPORT-RESULTS.md#repeat-the-checks) with the final APK, ZIP and installer. Playwright verifies the packaged editor. The separate Android emulator job checks actual URI grants and the external chooser.

**Android Beta 21 · Compiler and export checks** · `2.7.54-beta21` · Android `versionCode` 28. See [Entity Designer verification](quality/ENTITY-RESULTS.md#repeat-the-checks), [UI Designer verification](#ui-designer-verification), [Live Sync notes](quality/LIVE-SYNC.md) and [shared editor verification](#shared-editor-verification).

Run the [stability checks](quality/STABILITY.md) against the final APK, portable ZIP and setup executable after packaging.

[Project home](README.md) · [Creator guide](GUIDE.md) · [Contributing](CONTRIBUTING.md) · [Script API completions](script-update/SCRIPT-API.md) · [Visual identity](brand/README.md)

Use the [published Beta 20.2 APK](https://github.com/mexux0711-cyber/Bridge-Movile/releases/download/v2.7.54-beta20.2/SuperiorBridge-2.7.54-beta20.2.apk) as the upgrade baseline for Beta 21. Check its digest in [public.json](installation/public.json). Keep the [Beta 20.2 results](installation/BETA20.2-RELEASE-MATRIX.md) separate. Copy the signed `SuperiorBridge-beta21.apk` to `build/SuperiorBridge-2.7.54-beta21.apk` for the package checks below. Verify both copies have identical SHA-256 digests.

## Animation editor verification

[Visual guide](v3/ANIMATION.md) · [Review results](installation/BETA21-MATRIX.md) · [Release results](installation/BETA21-RELEASE-MATRIX.md)

Use Python 3.10+, Playwright for Python and Node.js 22 or newer. Set `CHROME` to a Chromium executable. The single Windows download now serves r17. For Beta 20.2 comparisons, check a retained r16 ZIP against the [r16 checksums](https://github.com/mexux0711-cyber/Bridge-PC/blob/main/desktop/MAINTENANCE-20.2.md). Use the [r15 checksums](https://github.com/mexux0711-cyber/Bridge-PC/blob/main/desktop/MAINTENANCE-RELEASE.md) to identify a retained ZIP for the Beta 20.1 comparisons. Use retained [r14 packages](https://github.com/mexux0711-cyber/Bridge-PC/blob/main/desktop/ANIMATION-RELEASE.md) with Beta 20 to reproduce the maintenance issues. The older registration baseline uses Beta 19.1 and [r13](https://github.com/mexux0711-cyber/Bridge-PC/blob/main/desktop/BLOCK-COMPONENTS-RELEASE.md). Adapt local paths and keep Python assertions enabled.

```sh
export CHROME=/path/to/chromium
APK=build/SuperiorBridge-2.7.54-beta21.apk
ZIP=../Bridge-PC/build/desktop/SuperiorBridge-0.1.0-beta.1-win-x64-r17-portable.zip
SETUP=../Bridge-PC/build/desktop/SuperiorBridge-0.1.0-beta.1-win-x64-r17-setup.exe
python3 -B installation/verify.py build/SuperiorBridge-2.7.54-beta19.1.apk --mode history
python3 -B installation/verify.py build/SuperiorBridge-2.7.54-beta20.apk --mode history
python3 -B installation/verify.py build/SuperiorBridge-2.7.54-beta20.1.apk --mode history
python3 -B installation/verify.py build/SuperiorBridge-2.7.54-beta20.2.apk --mode history
python3 -B check_animation_20_1.py build/SuperiorBridge-2.7.54-beta20.apk ../Bridge-PC/build/desktop/SuperiorBridge-0.1.0-beta.1-win-x64-r14-portable.zip --baseline
python3 -B check_placement_20_1.py build/SuperiorBridge-2.7.54-beta20.apk ../Bridge-PC/build/desktop/SuperiorBridge-0.1.0-beta.1-win-x64-r14-portable.zip
python3 -B installation/verify.py "$APK"
python3 -B check_registration_paths.py build/SuperiorBridge-2.7.54-beta19.1.apk ../Bridge-PC/build/desktop/SuperiorBridge-0.1.0-beta.1-win-x64-r13-portable.zip --baseline
node v3/animation-keys-test.mjs
node v3/entity-view-test.cjs
node v3/entity-clip-test.mjs
python3 -B check_registration_paths.py "$APK" "$ZIP"
python3 -B check_block_custom_components.py "$APK" "$ZIP"
python3 -B quality/artifacts.py "$APK" "$ZIP" "$SETUP"
python3 -B v3/animation-viewport.py "$APK" "$ZIP" --out build/qa21/viewport
python3 -B v3/animation-browser.py "$APK" "$ZIP" --out build/qa21/browser
python3 -B v3/animation-browser.py "$APK" "$ZIP" --interactions --out build/qa21/browser
```

The historical runs record known timing, placement and registration gaps. Use the strict placement check and run the animation and registration suites without `--baseline` on the new pair. Keep the original compiled component and registration loss checks.

The [Brisa walkthrough](v3/ANIMATION.md) starts with [the original project](examples/Brisa.brproject). Keep [the editable result](examples/Brisa-Look.brproject) separate. Four browser trips use fresh profiles for each leg. Compare the files inside `.brproject`, `.mcaddon` and the RP `.mcpack` after both directions. The [import fixture](v3/fixtures/brisa_look.animation.json) has 39 keys. Only head Y at 0.80 s changes from 22° to 30°. The separate interaction run covers cancelled edits, key movement, undo, selection, keyboard shortcuts and saving without assignment.

The browser harness serves archived editor files offline. It simulates Android file delivery and reduces the viewport to model a keyboard. A 2 MiB limit applies to each animation JSON file. Inspect unsupported tracks in code. Check idle, walking and the return to idle in a Bedrock client with only the example packs active. The isolated viewer cannot reproduce the full controller blend or game state.

[Android Entity Designer](.github/workflows/android-entity.yml) runs the signed candidate on an emulator. The [installation matrix](.github/workflows/android-install.yml) tests upgrades from all pinned historical APKs through Beta 20.2. Keep physical touch, keyboard and resume checks separate. See the [release procedure](installation/MAINTAINERS.md) before publishing.

## Block registration and entity behavior checks

The [Android Beta 21 source](https://github.com/mexux0711-cyber/Bridge-Movile/commit/f4c6cc1b5526aaab62985a21992ddd3a594ee5c7) pairs with [Windows Beta 1 r17](https://github.com/mexux0711-cyber/Bridge-PC/commit/959d08a4e42f91e21f477560a865c74293a59091). Set `CHROME` to a Chromium executable and install Python Playwright. Use the signed APK and portable ZIP, adjusting the paths below to match your copies. Use [the block component checks](quality/CUSTOM-BLOCKS.md#reproduce-the-checks) for both versions, including the compiled behavior pack and both deployment paths. The entity walkthrough generates both variants of Vigía. The Library test needs the resulting Windows project.

```sh
APK=build/SuperiorBridge-2.7.54-beta21.apk
ZIP=../Bridge-PC/build/desktop/SuperiorBridge-0.1.0-beta.1-win-x64-r17-portable.zip
python3 check_block_custom_components.py "$APK" "$ZIP"
python3 quality/custom-ast-test.py "$APK" "$ZIP"
python3 quality/custom-dist-browser.py "$APK" "$ZIP"
python3 quality/custom-guide-browser.py "$APK" "$ZIP"
python3 quality/custom-support-browser.py "$APK" "$ZIP"
node v3/ai-model-test.mjs
node v3/ai-output-test.mjs
node v3/ai-library-test.mjs
python3 v3/ai-browser.py "$APK" "$ZIP" --out build/qa21/walk
python3 v3/ai-library-browser.py "$APK" "$ZIP" --project build/qa21/walk/pc-script.brproject
python3 v3/ai-ui-test.py "$APK" "$ZIP" --out build/qa21/ai-view
python3 v3/entity-measure-test.py "$APK" "$ZIP" --matrix
python3 check_entity_dimensions.py "$APK" "$ZIP"
python3 check_entity_import_order.py "$APK" "$ZIP"
```

Keep browser measurements separate from [dedicated server observations](v3/AI-MODEL.md#dedicated-server-checks) and native app checks. See [UI measurements](v3/AI-UI.md#regression-and-measurements) and [Library transfer checks](v3/AI-LIBRARY.md#regression-checks).

## Library and measurement checks

Run the [packaged acceptance tests](v3/LIBRARY.md#packaged-acceptance) on the signed Beta 21 APK and the Windows r17 portable ZIP. The [measurement tests](v3/MEASURE.md#regression-checks) cover high and fractional dimensions, saving, reopening and export. The [Bedrock test](v3/MEASURE.md#bedrock-movement-box-check) records the difference between base and scaled collision sizes.

The Android editor targets at least 3 GB of physical RAM, with 4 GB recommended. Check [project rescue on 2 GB and memory classification](installation/RAM182.md) separately. Keep the approved review commit intact when advancing both main branches. The memory and 2 GB recovery workflows run on the trusted review branch. The installation gate needs those results for the exact commit and a successful Package Manager run on main.

## Custom block verification

Use [the release checks](quality/BLOCK-RESULTS.md#reproduce-the-checks) for the packaged editor, portable ZIP, installer and both transfer directions. The [rule guide](changes/BEDROCK.md) explains the version gates. Follow [the update procedure](quality/UPDATES.md) to compare and lock the two checkouts. Check both final archives before updating the public downloads.

## Requirements

Run the commands from the repository root on **Linux x86_64**.

- To build the APK, install JDK 21 with `keytool`, Python 3.10 or later, Bash, `curl`, `unzip` and `zip`.
- Install Node.js 20 or later. Every build runs the offline JSON completion test before packaging.
- For browser tests, install Playwright for Python and a Chromium executable. The offline completions test also uses `timeout`.

## Prepare the editor and sign a local APK

```bash
python3 bootstrap.py
bash build.sh
```

[bootstrap.py](bootstrap.py) downloads the tools and editor assets listed in [dependencies.json](dependencies.json). It verifies each input against its SHA-256 digest and reuses verified local files on subsequent runs. It also checks the Script API declarations against [script-update/sources.json](script-update/sources.json) and fetches them from npm if needed. Run Python with assertions enabled. If a download fails verification, check the source before changing a recorded hash.

Run `bash build.sh --local` for a development installation. It uses `app.ime.bridgemobile.dev`, a separate provider authority, a distinct launcher label and a disposable local key under `build/dev/`. Retain this key only to update that test installation. This mode never uses a public signing key. Android isolates its data from the release.

Beta 9 and later use `app.ime.bridgemobile`. The public certificate SHA-256 is `2260a257037a121715295a7964a1ec986c4c5f9a0858c5d70dbba3b488ba9a4b`. Keep the original key, app ID and storage origin for every release update. Never remove an installed release as an installation test. See [phone support](installation/PHONE.md).

The signed build writes **`SuperiorBridge-beta21.apk`** with version name `2.7.54-beta21` and code 28. Windows and Linux run [the same final signing and verification step](installation/package.py). Public signing always requires an existing external keystore. Run `python3 installation/verify.py SuperiorBridge-beta21.apk` to repeat verification. [SDK decision](installation/SDK.md).

For unsigned checks run `bash build.sh --unsigned`. This creates `build/aligned.apk`, which Android cannot install until signed. For a public update, use `BRIDGE_KEYSTORE=/private/path/to/release.p12 bash build.sh --release`. The release path requires an existing keystore and compares the APK's signing certificate against the public release fingerprint. Keep an encrypted backup under the maintainer's control and verify restoration before publishing. Never put passwords or private keys in source control, release assets or chat.

## Shared editor verification

Use Node.js 22 or newer for the full quality suite. Run these checks after preparing the assets and before distributing a candidate. Each application includes a local copy of the editor and [reviewed definitions](changes/BEDROCK.md). The second checkout is needed only for the peer comparison. For the earlier stability baseline, see the [Android and Windows package checks](quality/STABILITY-RESULTS.md).

```sh
python3 quality/shared.py
python3 quality/shared.py --peer ../Bridge-PC
python3 changes/test_routing.py
node beta9.cjs
node changes/bedrock-test.cjs
node quality/test.mjs
node quality/definitions-test.cjs
```

With both local builds available, substitute their actual paths in the following command. This checks the code and editor package inside each archive and runs the real JSON worker and diagnostics suites against the extracted resources.

```sh
python3 changes/test-packaged.py build/SuperiorBridge-2.7.54-beta21.apk ../Bridge-PC/build/desktop/SuperiorBridge-0.1.0-beta.1-win-x64-r17-portable.zip
```

See [verification results](quality/BLOCK-RESULTS.md), the [schema audit](bedrock/AUDIT.md) and [how to review definition updates](quality/UPDATES.md). Keep signed definition data separate from application signing material. Never commit credentials or private keys.

## Release policy

Every public Android update, including a fix, gets a new numbered beta, its own Git tag and a new GitHub pre-release. Keep previous releases and downloads available.

1. Check the highest published beta and the version codes of all its APKs. Increment the beta number and use a version code higher than every published build. Beta 10 used codes 10 and 11, Beta 11 used 12, Beta 12 used 13 and Beta 13 used 14. Beta 14 used 15, Beta 15 used 16 and Beta 16 used 17. Beta 17 used 18, Beta 17.1 used 19, Beta 18 used 20, Beta 18.1 used 21, Beta 18.2 used 22, Beta 19 used 23, Beta 19.1 used 24, Beta 20 used 25, Beta 20.1 used 26, Beta 20.2 used 27 and Beta 21 uses 28.
2. Update the manifest, launcher label, localized Info title, build filenames and metadata checks. Keep the package ID and original signing identity. Test the upgrade using the latest previous APK.
3. Use the [installation gate](installation/MAINTAINERS.md) on the reviewed main revision. Publish the signed APK from the tested commit under the new tag. Include English and Spanish notes, a checksum and upgrade instructions. Check the public download against the verified file.

[Superior Bridge for Windows](https://github.com/mexux0711-cyber/Bridge-PC/blob/main/BUILD.md#release-policy) uses a separate workflow. Update the current Windows release in place. Keep only the latest verified installer and portable ZIP, and link to the source commit used to build them.

## Windows checks

From Git Bash on Windows, set JAVA_HOME to JDK 21 and put Python 3.10+, Node.js 20+, curl.exe and tar.exe on PATH. Use `bash build.sh --unsigned` to prepare and verify the inputs and build the APK. [The Windows helper](build-windows.py) downloads Google's Windows Build Tools 35.0.0 and checks its pinned digest. Use --local for a separate development installation. The release mode uses the original external keystore with alias mobile and verifies the expected signer, v2 and v3 signatures, alignment, package name and version. The signed build is written to `SuperiorBridge-beta19.1.apk`. The GitHub asset is named `SuperiorBridge-2.7.54-beta19.1.apk`.

## Source map

| Path | Responsibility |
| --- | --- |
| [app/Main.java](app/Main.java) | Android WebView, native controls, file picker and exports |
| [Language.java](app/Language.java) and [language.js](app/assets/language.js) | Android language preferences, language picker and workshop labels |
| [app/TextEditor.java](app/TextEditor.java) | Standalone text editor, drafts and JSON validation |
| [workshop.js](app/assets/workshop.js) | Project management, checks and the Bedrock catalog |
| [creator-ui.js](app/assets/creator-ui.js) and [workshop.css](app/assets/workshop.css) | Guided creation screens and bridge themes |
| [pixel-art.js](app/assets/pixel-art.js) and [art-files.js](app/assets/art-files.js) | Touch drawing tools and texture registration in resource packs |
| [recipes.js](app/assets/recipes.js) | Crafting grid and recipe generation |
| [creation-files.js](app/assets/creation-files.js) | File change plans, validation and rollback |
| [app/assets](app/assets) | Block, item, entity and event generators |
| [flow-model.js](app/assets/flow-model.js) and [flow-editor.js](app/assets/flow-editor.js) | Shared event model, templates, forms, edit history and node inspectors |
| [template-ui.js](app/assets/template-ui.js) and [template-controls.js](app/assets/template-controls.js) | Template library, quick settings and resource selection |
| [template-model.js](app/assets/template-model.js) and [template-store.js](app/assets/template-store.js) | Template format, validation, private copies and gallery updates |
| [template-starters.js](app/assets/template-starters.js) and [community.json](community.json) | Offline examples and the reviewed public gallery |
| [flow-drafts.js](app/assets/flow-drafts.js) | Local drafts for each project and event |
| [flow-canvas.js](app/assets/flow-canvas.js) | Node canvas, connections, touch panning and zoom |
| [flow-engine.js](app/assets/flow-engine.js) | Validation, loop limits and JavaScript generation for Script API 2.12.0 |
| [flow-preview.js](app/assets/flow-preview.js) | Local event simulation without running project code |
| [Pack settings](app/assets/pack-settings.js) and [workshop UI](app/assets/pack-settings-ui.js) | Migration, reversible writes, translations, preview and control ordering |
| [Manifest rules](changes/MANIFEST.md) | Version gates, validation and generated V3 schema |
| [Component rules](changes/COMPONENTS.md) | Version routing, component definitions and regression tests |
| [changes/prepare.py](changes/prepare.py) | Patches for the pinned bridge. v2.7.54 modules |
| [validator/multi.py](validator/multi.py) | Support for multiple projects and imports |
| [v3](v3) | Editor translations, mobile labels and generator tests |

When moving to another version of bridge, check the internal APIs and modules the workshop imports. Update the patches and tests before changing the pinned versions. Edit the source files and rerun `python3 bootstrap.py` to regenerate the assets. The preparation step overwrites generated files.

## Translation files

[languages.json](v3/languages.json) maps each editor language to a mobile interface. English, Spanish, Brazilian Portuguese, French, German, Russian and Simplified Chinese cover the editor, workshop and Android controls. The original editor also offers Japanese, Korean, Dutch and Traditional Chinese. These four use English for the workshop and Android controls.

Edit [mobile.json](v3/mobile.json) for workshop and Android labels. Each Spanish source phrase is a key. Keep the same number of line breaks in each translation. For editor changes, follow the keys and placeholders in [en.json](v3/en.json). During preparation, [labels.py](v3/labels.py) validates the translations, builds the offline catalogs and registers the editor languages. Rerun `python3 bootstrap.py` before testing a translation.

## Local checks

These tests work before the first download of editor assets.

```bash
node validator/test.cjs
node checks3.cjs
(set -e; for f in v3/*.cjs; do node "$f"; done)
```

## Browser tests

After running `python3 bootstrap.py`, install Playwright in your Python environment. The tests expect a Chromium executable at `./chrome`. If that path already exists, check its target and skip the link command. Otherwise, use the command below or substitute the absolute path to your Chromium installation.

```bash
python3 -m pip install playwright
ln -s "$(command -v chromium)" chrome
```

Run these tests one at a time. The `run-test` helper starts a local server on port 8311. The Script API test uses port 8719.

```bash
bash run-test ui3.py
bash run-test undo3.py
bash run-test suite.py
bash run-test beta4.py
bash run-test beta5.py
bash run-test beta6.py
bash run-test beta7.py
bash run-test beta8.py
node beta9.cjs
python3 changes/test_routing.py
node changes/manifest-worker.cjs
python3 beta9.py --manifest
python3 beta10.py
python3 v3/flow-settings-browser.py
python3 v3/template-settings-ui.py
python3 canvas6.py
CHROME="$PWD/chrome" bash script-update/test-offline.sh
```

The tests use sample projects in Chromium. They inspect exported ZIP files, simulate the Android export interface and check that users can undo changes.

| Test | What it checks |
| --- | --- |
| [Beta 4](beta4.py) | Draw, save and export a creation, then restore the backup in a fresh browser profile. |
| [Beta 5](beta5.py) | Connect and disconnect nodes, simulate branches, create a sequence, export scripts and resume editing in another profile. Check both light and dark themes. |
| [Beta 6](beta6.py) and [canvas](canvas6.py) | Recover after reload, isolate projects, review IDs, use shortcuts, connect distant nodes, cancel gestures and navigate a 40-node canvas. |
| [Beta 7](beta7.py) | Exercise all five editors, replace resources across two projects, export a template and import it into a fresh profile. Check gallery updates with simulated network responses. |
| [Beta 8](beta8.py) | Check all 11 language choices offline, regional variants, fallback, template previews and narrow screens. Cancel a change, persist a manual choice across reloads and return to the system language. |
| [Beta 9](beta9.py) | Open the real block, item and entity tree tabs, check suggestion lists and test future formats and nested options alongside the [JSON worker](beta9.cjs). |

## Upgrade tests

Use `python3 upgrade10.py build/SuperiorBridge-2.7.54-beta20.2.apk build/SuperiorBridge-2.7.54-beta21.apk` to exercise both sets of editor assets in a single Chromium profile, then import the migrated backup in a fresh profile and reverse it. This simulates the Android picker and WebView origin. It cannot establish Android package upgrade behavior. Set CHROME to your browser executable for these checks.

To test moving between distinct installations, run `python3 transfer9.py BridgeMobile-beta9.apk BridgeMobile-beta8.apk`. It exports a project and a private template from Beta 8, restores both into a fresh browser profile using the new assets, reloads and compares the results. The Android file picker is simulated.

Place the five APKs in the repository root as `BridgeMobile-beta4.apk`, `BridgeMobile-beta5.apk`, `BridgeMobile-beta6.apk`, `BridgeMobile-beta7.apk` and `BridgeMobile-beta8.apk`. Rename downloaded copies to match these filenames.

```bash
python3 migration.py
```

[migration.py](migration.py) loads the assets from each APK in the same Chromium profile. It checks that events created in betas 4 and 5 survive updates, restores a draft for editing in beta 6 and saves it as a private template in beta 7. In beta 8 it switches to Brazilian Portuguese and compares the project files, scripts, workshop entries and private template with their previous values.

## Test on Android

Install the APK on a test phone and create a sample project. Check the keyboard, screen rotation, Back button and draft recovery. Export a backup through the system file picker, reopen it and confirm that your edits survived. Check the gallery update on the device. Export the add-on and try it in a Minecraft Bedrock test world.

Save your edits before switching languages. Tap **Language** in the Android toolbar, choose another language and tap **Apply and restart**. Check the toolbar, standalone text editor, workshop and bridge editor. Reopen the app to verify that the choice persists. Select **Use system language**, apply the change and confirm that the app follows the phone's preferred supported language.

## Script imports

See [how detection works](changes/SCRIPT-DETECTION.md) and [how to repeat the checks](changes/SCRIPT-VERIFICATION.md).

## Cross-platform review checks

Run with matching Android and Windows builds. Supply the APK first and the Windows portable ZIP second. The installer comparison uses the actual Windows setup file.

```sh
python quality/artifacts.py APP.apk PORTABLE.zip SETUP.exe
python quality/browser.py APP.apk PORTABLE.zip
python changes/test_script_api.py APP.apk PORTABLE.zip
python changes/test_portable.py APP.apk PORTABLE.zip
python changes/test_pack_import.py APP.apk PORTABLE.zip
node quality/bench.mjs
```

See [performance and compatibility](quality/RESULTS.md) for the comparison method and device checks.

## Live Sync checks

Run `python android-sync/check.py` for the JVM and channel tests. Pass a signed APK as a positional argument to check DEX and packaged assets too. See [Android checks](android-sync/README.md).

Run these commands in either checkout after preparing both distributions. Supply the archives in Android, Windows ZIP, Windows setup order. Set `CHROME` to a Chromium browser and install Python Playwright before the browser checks.

```sh
node quality/live-test.cjs
python quality/artifacts.py ANDROID.apk WINDOWS.zip SETUP.exe
python quality/compile.py ANDROID.apk WINDOWS.zip
python quality/live-browser.py ANDROID.apk WINDOWS.zip
```

The browser checks use real packaged editor code with isolated fixture storage. Keep credentials, signing material, target paths and test worlds outside version control.

## UI Designer verification

The [UI Designer checks](quality/UI-RESULTS.md#reproduce-the-checks) cover the previous release. Repeat them alongside [the block checks](quality/BLOCK-RESULTS.md) for the new pair.

# Superior Bridge changelog

## Android Beta 21 · versionCode 28 · [Pre-release](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta21)

- Keep script and manifest diagnostics in the export summary, including projects without custom components. Show incomplete coverage and separate source findings from output changes.
- Check static entry paths, imports, registration callbacks and placement conditions. Keep dynamic and version-dependent results distinct from confirmed failures.
- Compile into an isolated staging area. Require saved inputs and invalidate a review on changes to files, dependencies or project configuration.
- Verify ZIP structure, checksums, file contents, manifests and pack links before writing. Keep project backups independent of the export gate.
- Protect existing destinations and report unsuccessful handoffs without advancing the export version.

The [startup comparison](installation/BETA21-MATRIX.md) reproduced intermittent exits on Android 15 with WebView 124 and simulated 16 KiB pages. The impact on physical phones remains unknown.

[Compiler guide](quality/COMPILER-21.md) · [Release notes](installation/RELEASE.md) · [Release tests](installation/BETA21-RELEASE-MATRIX.md) · [Windows Beta 1 r17](https://github.com/mexux0711-cyber/Bridge-PC/releases/tag/v0.1.0-beta.1)

## Android Beta 20.2 · versionCode 27 · [Pre-release](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta20.2)

- Combine selected placement repairs per file. Keep direction and position states in their respective traits and check the proposed file before applying changes.
- Reuse an unchanged sample slab at its original path. If a model conflicts, show its path and offer **Create separate model**.
- Preview supported texture and light overrides on imported blocks. A later matching transformation replaces the whole earlier transformation, including its translation.
- Check references before removing a placement state. Count imported traits toward the workshop limit of 65,536 combinations.
- Check and complete supported Molang state comparisons with parentheses, reversed operands or several conditions in one expression.
- Preserve the starting time and frame count when duplicating, moving or pasting keys. Ask before replacing occupied keys and preserve closely spaced timestamps in older clips.
- Detect overlapping playback conditions on the same entity. Keep clips available across entities and in mutually exclusive controller states.

[Maintenance guide](quality/MAINTENANCE-20.2.md) · [Block placement](quality/PLACEMENT.md) · [Animation editing](v3/ANIMATION.md)

[Release notes](https://github.com/mexux0711-cyber/Bridge-Movile/blob/v2.7.54-beta20.2/installation/RELEASE.md) · [Review tests](installation/BETA20.2-MATRIX.md) · [Release tests](installation/BETA20.2-RELEASE-MATRIX.md) · [Windows Beta 1 r16](https://github.com/mexux0711-cyber/Bridge-PC/commit/16f431fee2e5bf6c9ff848d9e14326d099f80540)

## Android Beta 20.1 · versionCode 26 · [Pre-release](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta20.1)

- Keep key identities when stepping at 12, 20, 24, 25, 30, 48 and 60 FPS. Inspect close keys before editing. Preserve imported timing and pre/post values.
- Protect entity-relative rotations before writing. Check the final assignment graph for duplicate playback paths and retain manual controllers.
- Configure native placement traits, model rotation, height variants and a sample slab. Preserve hand-edited block files with reviewed, reversible source edits.
- Complete simple placement comparisons in Monaco and report invalid traits, conditions and geometry links during diagnostics and export review.

[Release notes](https://github.com/mexux0711-cyber/Bridge-Movile/blob/v2.7.54-beta20.1/installation/RELEASE.md) · [Review tests](installation/BETA20.1-MATRIX.md) · [Release tests](installation/BETA20.1-RELEASE-MATRIX.md) · [Windows Beta 1 r15](https://github.com/mexux0711-cyber/Bridge-PC/commit/be540fa97da24eb3d486d4f6b27a2d7c2c38cd4f)

## Android Beta 20 · Animation editor · versionCode 25 · [Pre-release](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta20)

- Create a [one-second head turn](v3/ANIMATION.md) in Entity Designer or edit a clip from the project. Tap a visible part to select its bone. Use the tree for pivots without cubes.
- Rotate, move or scale a bone at the cursor. Turn off **Auto key** to try a pose before saving it. The timeline supports frame stepping, multi-selection, zoom, undo and redo.
- Save clips in the resource pack's `animations` folder and assign them separately. Check the real file differences, review shared references and keep unsupported channels in place. Preset edits create project copies.
- Keep the [Brisa project](examples/Brisa-Look.brproject) editable across Android and Windows Beta 1 r14. The isolated preview cannot reproduce all Molang, controller and game conditions.
- Follow early exits and nested `await` expressions in block registration checks. An uncertain path now requests review and stays out of the verified list without blocking export.

[First animation](v3/ANIMATION.md) · [Release notes](https://github.com/mexux0711-cyber/Bridge-Movile/blob/v2.7.54-beta20/installation/RELEASE.md) · [Review matrix](installation/BETA20-MATRIX.md) · [Release matrix](installation/BETA20-RELEASE-MATRIX.md) · [Windows Beta 1 r14](https://github.com/mexux0711-cyber/Bridge-PC/commit/cd0836936411c65d183491c920a4198ccf884e70)

## Android Beta 19.1 · Custom block components · versionCode 24 · [Pre-release](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta19.1)

- Resolve block and item registrations separately, starting at the behavior pack manifest. Trace JavaScript and TypeScript imports in the offline worker. Keep uncertain results available for manual review.
- Preserve nested parameters and manually added permutations when reopening a supported block in the workshop. Review a link or test action before writing. Recover or undo the transaction.
- Inspect the compiled behavior pack entry and script bytes during export and deployment. Stop delivery on confirmed loss and preserve the last delivered version.
- Diagnose a missing block by stage. Use its identifier for commands and copy a limited support summary. [Guide and reproducible checks](quality/CUSTOM-BLOCKS.md).

[Release notes](https://github.com/mexux0711-cyber/Bridge-Movile/blob/v2.7.54-beta19.1/installation/RELEASE.md) · [Review matrix](installation/BETA191-MATRIX.md) · [Release matrix](installation/BETA191-RELEASE-MATRIX.md) · [Windows Beta 1 r13](https://github.com/mexux0711-cyber/Bridge-PC/commit/7bbb64a1e395532d22c8696e6a6d5ce18932c371)

## Android Beta 19 · versionCode 23 · [Pre-release](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta19)

- Open the on-demand Behavior workspace in Entity Designer. Use Guided, Nodes and Test together with shared undo, per-actor drafts, motion preview and a decision trace.
- Create a guardian, protector, fleeing creature, NPC, merchant, two-phase boss or mount. Confirm optional stable Script API changes separately. Native AI remains available without a script module.
- Store editable behavior as versioned actor metadata. Preview selective JSONC edits and keep display coordinates out of compiled packs. Transfer referenced files through the Library and regenerate reviewed script modules under the new namespace.
- Keep author and license fields editable while saving tags. Test the pending write, exported attribution and restored copy.
- Preserve v1 event rules, existing actors, the 18.2 measurement tools and offline operation. See [release notes](https://github.com/mexux0711-cyber/Bridge-Movile/blob/v2.7.54-beta19/installation/RELEASE.md), [installation results](installation/BETA19-MATRIX.md) and [testing limits](v3/AI-MODEL.md).

## Android Beta 18.2 · versionCode 22 · [Pre-release](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta18.2)

- Select **Create → Library** to save resources with related files. Review dependencies, suggested names and changes before adding a copy. Keep scripts under review. Back up the library separately as a .brlibrary file.
- Open **Community → Brisa** offline. Copy her to a new project, open the copy in Entity Designer and choose **Measure**. Set the resting height to 15 blocks, compare openings and review the hitbox separately.
- Enter decimal dimensions or drag the collision handles. The fields and sliders now agree beyond four blocks, and a 65-block column no longer shrinks to 64. Fit uses base dimensions because Bedrock 26.71 applies entity scale to the physical box. Compare both sizes before saving.
- Compare at a common scale, inspect bones and export transparent PNGs. Clearance is a geometric check. Confirm actual collisions, navigation and sampled animation bounds in your target Bedrock version.

Android 8 or later, **3 GB physical RAM minimum, 4 GB recommended**. Virtual memory and swap do not count. Beta 18.1 was the last release targeting 2 GB. On a low-memory device, choose project recovery before loading the editor and export your saved projects. Verify backups on a supported device before changing or removing the installation. [Memory and recovery](installation/RAM182.md)

[Library and Brisa](v3/LIBRARY.md) · [Measurements](v3/MEASURE.md) · [Release notes](https://github.com/mexux0711-cyber/Bridge-Movile/blob/v2.7.54-beta18.2/installation/RELEASE.md) · [Release matrix](installation/BETA182-RELEASE-MATRIX.md)

## Android Beta 18.1 · versionCode 21 · [Pre-release](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta18.1)

- Choose Android documents, a compatible app or a gallery for images. Remember your preferred method in **Import settings**.
- Keep manually assigned animations and empty slots when switching geometry. Name missing bones and resolve competing matches before saving.
- Stage imports before changing the pending resources. Preserve compound filenames and keep portable texture paths. Reuse identical resources and check for conflicting identifiers.
- Keep the editor open when a child file picker is cancelled. On devices reporting enough memory, accept larger PNGs without raising the JSON editing ceiling.
- [Guide](quality/IMPORTS.md) · [Checksums](installation/RELEASE.md) · [Verification](quality/IMPORT-RESULTS.md)

## Android Beta 18 · Entity Designer · Android `versionCode` 20 · [Pre-release](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta18)

- Start with one of nine presets, including the original small golem, or reopen an entity from the project. Configure its health, movement, combat, interactions and spawn egg.
- Import Bedrock models, animations and PNGs. Paint a texture copy, turn the model with touch controls and compare its hitbox with the walking pose.
- Review proposed changes to both packs. The editor preserves unrelated JSONC comments and fields, and stops conflicting edits to shared or customized controllers.
- Check bone hierarchies and resource links in Project Diagnostics. Compare saved definitions with compiled output before export.

[Create Brisa and transfer the project](quality/ENTITY-DESIGNER.md). The preview shows one clip at a time. Test behavior and animation transitions in Minecraft.

[Verified APK](installation/RELEASE.md) · [Entity tests and limitations](quality/ENTITY-RESULTS.md) · [Installation matrix](installation/BETA18-RELEASE-MATRIX.md)

## 2.7.54-beta17.1 · Android `versionCode` 19 · [Pre-release](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta17.1)

- Merge local automatic export and Quick Deploy history by pack UUID. Keep source versions intact, prevent overlapping handoffs and release cancelled reservations.
- Compare partial block output, including face textures, states, conditions, permutations and resource links. Inspect differences, open the source and rebuild for a new review.
- Preserve typed array ranges and positioned writes. Release queued writers on failure. Protect edits made during an outstanding save, guard against external changes and offer private recovery drafts in the text editor.
- Wait for the Android document provider to close the file, limit background work and load only the selected mobile dictionary. Keep the existing signing identity and package ID.
- [Scope, recovery steps and reproducible checks](quality/STABILITY.md) · [Package tests](quality/STABILITY-RESULTS.md) · [Release matrix](installation/BETA171-RELEASE-MATRIX.md).

## 2.7.54-beta17 · Android `versionCode` 18 · [Pre-release](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta17)

- Route Blank, Basic, Custom Geometry, Ore and simple block files through version-aware presets. Pair geometry with materials and use the correct type for shadow intensity.
- Draw or import a texture, preview static geometry, edit face materials and review generated files in the existing workshop.
- Resolve terrain images, offer selective repairs, protect shared drawings and diagnose known Content Log entries. Check compiled content before deployment.
- Keep automatic migration disabled. The opt-in native BP/RP version counter records a successful export in the local profile. The source manifests keep their original versions.

[Download the Beta 17 APK](https://github.com/mexux0711-cyber/Bridge-Movile/releases/download/v2.7.54-beta17/SuperiorBridge-2.7.54-beta17.apk) · [Release notes](installation/RELEASE.md) · [Compatibility and results](quality/BLOCK-RESULTS.md)

## 2.7.54-beta16 · Android `versionCode` 17 · [Pre-release](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta16)

[Download the Beta 16 APK](https://github.com/mexux0711-cyber/Bridge-Movile/releases/download/v2.7.54-beta16/SuperiorBridge-2.7.54-beta16.apk) · [Release notes](installation/BETA16-NOTES.md) · [UI Designer examples (ZIP)](https://github.com/mexux0711-cyber/Bridge-Movile/raw/refs/heads/main/examples/SuperiorBridge-UI-Designer-examples.zip) · [Checks and limits](quality/UI-RESULTS.md)

- Add [UI Designer](quality/UI-DESIGNER.md), an offline editor for JSON UI, DDUI and traditional forms. Include template selection, responsive layouts, property editing, generated code and local simulations.
- Add reviewed pack changes, per-design recovery drafts, project backups and a guided checkout graph. Preserve unsupported scripts and original JSONC when unchanged.
- Keep temporary Chromium `.crswap` files out of Dash and Live Sync. Preserve the original file while its writer is active.
- Check five editable projects and their compiled packs in both directions with [Windows Beta 1 r6](https://github.com/mexux0711-cyber/Bridge-PC/releases/tag/v0.1.0-beta.1). [How to open the examples](quality/UI-EXCHANGE.md).
- Verify 128 in-place upgrades across [16 emulator images](installation/BETA16-MATRIX.md). Ten images opened the editor and six reached native recovery only. See [early startup limitations](installation/BETA16-RELEASE-STARTUP.md) for two separate failures on simulated 16 KB pages. Physical devices and Minecraft still need testing.

## 2.7.54-beta15 · Android `versionCode` 16 · [Pre-release](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta15)

- Separate development app IDs, signing and deployment authorities. Keep production data and the release certificate.
- Add [native startup recovery](android-recovery/README.md), safe launch, backup export and optional reduced effects. Keep the standalone file editor available if WebView fails.
- Check the final APK and run fresh installs and upgrades on isolated emulators. See the [Beta 15 installation review](installation/README.md#published-beta-15).
- Document the unresolved Samsung report in [phone support](installation/PHONE.md). The [optional Windows tool](https://github.com/mexux0711-cyber/Bridge-PC/tree/bd8e6184788945dfe31ea5184812d67e999c571e/android-diagnostics) can interpret a specific installer code.

## 2.7.54-beta14 · Android `versionCode` 15 · 29 December 2026

[Download the Beta 14 APK](https://github.com/mexux0711-cyber/Bridge-Movile/releases/download/v2.7.54-beta14/SuperiorBridge-2.7.54-beta14.apk) · [Release notes](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta14) · [Verification results](quality/LIVE-RESULTS.md)

- Add [Minecraft Live Sync](quality/LIVE-SYNC.md) with explicit UUID matching, first-sync previews, incremental writes, recovery and a local history.
- Compile saved project content in an isolated Dash worker. Support manual, on-save, project-refresh and watch triggers.
- Add a persistent Android folder grant and Quick Deploy through a temporary read-only URI. Keep the original project manifest versions.
- Connect reload guidance, Project Diagnostics and Content Log Analyzer. See [test results](quality/LIVE-RESULTS.md).

## 2.7.54-beta13 · Android `versionCode` 14 · 29 December 2026

[Download the Beta 13 APK](https://github.com/mexux0711-cyber/Bridge-Movile/releases/download/v2.7.54-beta13/SuperiorBridge-2.7.54-beta13.apk) · [Release notes](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta13) · [Verification results](quality/RESULTS.md)

Back up your projects and private templates before [updating from Beta 9 through Beta 12](GUIDE.md#install-or-update).

- Correct block tag arrays from format 1.26.20 and entity timer ranges from 1.26.50 in the text and tree editors. Preserve older formats, item and biome tag objects, and fixed timer values. See [component changes](changes/BEDROCK.md).
- Add Project Diagnostics with saved-file checks, upgrade previews, selected fixes, a backup and undo. Keep Script API checks tied to the declared dependencies.
- Add local Content Log Analyzer filters and repeated-message counts. Match project files where possible and label uncertain matches.
- Support reviewed definition packages with signature verification, local history and restoration of the bundled data. See [definition updates](quality/UPDATES.md).
- Check packaged Android and Windows editor data together. Keep the portable project format separate from each device's storage and signing configuration.

## 2.7.54-beta12 · Superior Bridge for Android

[Download the Beta 12 APK](https://github.com/mexux0711-cyber/Bridge-Movile/releases/download/v2.7.54-beta12/SuperiorBridge-2.7.54-beta12.apk) · [Release notes](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta12) · Android `versionCode` 13

- Bridge Mobile becomes **Superior Bridge**. The launcher and editor use the new artwork and red highlights in light and dark themes. See [Visual identity](brand/README.md).
- Back up your projects, then install the signed APK over Bridge Mobile Beta 9, either Beta 10 build or Beta 11. See [Install or update](GUIDE.md#install-or-update).
- The package ID remains `app.ime.bridgemobile`. Project storage and the `.brproject`, `.brtemplate.json` and `.mcaddon` formats are unchanged.

## 2.7.54-beta11 · Script import and repair

- Import JavaScript and TypeScript into the appropriate pack folders. Review batches, repair misplaced scripts and undo the last operation after reopening the editor. [Import and repair guide](GUIDE.md#import-and-repair-scripts).
- This is the same script correction as Beta 10 build 11. The launcher and Info panel now identify Beta 11. The package ID and release certificate are unchanged. Version code 12 supersedes both Beta 10 packages.
- [Bridge Mobile Beta 11 release notes](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta11) · [Beta 11 APK](https://github.com/mexux0711-cyber/Bridge-Movile/releases/download/v2.7.54-beta11/BridgeMobile-2.7.54-beta11.apk)

## 2.7.54-beta10 · Add-on settings and Manifest V3

**IMe** · Creator and developer
**hirxs** · Developer

- **Build 11** brings offline script detection, batch review, a repair preview for misplaced files and undo across restarts. JavaScript and TypeScript completions refresh after an import. [Checks and limits](changes/SCRIPT-VERIFICATION.md).
- Design behavior or resource pack settings in **Create → Add-on settings**. Add a label, toggle, slider, dropdown or multiselect. Drag to reorder, duplicate choices, undo edits and try values without running project code.
- Review an optional V2 to V3 migration with the actual file contents. Keep UUIDs, custom fields and dependencies. Reverse the migration from a project backup while the affected files still match.
- Edit game translations independently of the app language. Copy Molang expressions for resource packs. Choose a setting by name in a guided event or node graph and test either branch locally.
- Try nine settings templates, save a private copy, move a template to another project and review community updates.
- Get contextual completion and validation for manifest settings in tree and JSON editors while keeping existing V1/V2 projects editable.
- Detect broken setting references in saved workshop events and drafts. The editor guards against changed files during review and rolls back failed writes.

### Compatibility and installation

Install the signed APK over Beta 9. Save open files and export a .brproject backup first. The new APK keeps the original application ID and signing identity. Beta 8 and older installations use another identity. Transfer their projects with .brproject and export personal templates separately.

The reviewed editor target is 1.26.70. Multiselect needs 1.26.50 or later, and selection_text needs 1.26.60 or later. The guided event generator targets Server 2.12.0 for stable reads. The optional change signal requires a supported beta dependency and Beta APIs. It runs for each online player. No experiment is turned on by the editor. See [manifest rules](changes/MANIFEST.md) for preview caveats.

Tests use simulated touch, picker and app storage in Chromium. Physical Android upgrade, keyboard, live gallery and Minecraft world behavior still require device checks.

## 2.7.54-beta9

Restored version-specific component suggestions for blocks, items and entities. Added fallback for newer numeric formats and preserved file versions during compatibility checks. Established the current Android application ID and signing identity. [Previous release](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta9).

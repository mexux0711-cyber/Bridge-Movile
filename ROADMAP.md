# Superior Bridge roadmap

## Android Beta 21 · Compiler and export reliability

Beta 21 and Windows r17 check project files and generated output together. Keep the shared tests in sync and repeat the package checks on large projects and with third-party document providers. Verify rendering and player interaction in the Bedrock client separately from server registration and placement tests.

Investigate the repeated cold start failures on Android 15 with WebView 124 and simulated 16 KiB pages. Compare WebView versions and repeat on physical devices.

[Compiler guide](quality/COMPILER-21.md) · [Review tests](installation/BETA21-MATRIX.md) · [Release tests](installation/BETA21-RELEASE-MATRIX.md)

## Android Beta 20.2 · Maintenance release

Beta 20.2 combines related placement repairs, reuses unchanged sample slabs and improves imported block previews. The animation editor checks occupied times and overlapping clip assignments. Review tests compare the saved keys in the editable Brisa project and the exported resource pack across Android and Windows.

Keep investigating intermittent exits on the Android 15 emulator with WebView 124 and simulated 16 KiB pages. Repeat cold starts, upgrades and recovery on physical ARM64 devices. Keep emulator, browser and Bedrock client results separate.

[Review tests](installation/BETA20.2-MATRIX.md) · [Release tests](installation/BETA20.2-RELEASE-MATRIX.md)

[Maintenance guide](quality/MAINTENANCE-20.2.md) · [Block placement](quality/PLACEMENT.md) · [Animation editing](v3/ANIMATION.md)

## Android Beta 20.1 · Maintenance release

The update covers key timing, protected tracks, action conflicts and native block placement. Keep explicit review for high-precision keys and manual rules. The experimental 1.26.30 rotation path remains outside the supported generator until the matching client and schema can be verified.

[Animation editing](v3/ANIMATION.md) · [Placement checks](quality/PLACEMENT.md) · [Release tests](installation/BETA20.1-RELEASE-MATRIX.md)

## Android Beta 20 · Animation editor released

- [x] Create a [guided head turn](v3/ANIMATION.md), select bones in the viewport and edit numeric rotation, position and scale keys.
- [x] Separate clip saving from action assignment. Review file changes and default to independent copies for shared or uncertain references.
- [x] Exercise [Brisa](examples/Brisa-Look.brproject) in fresh Android and Windows browser profiles, including an edited import, cancellation and resource pack export.
- [x] Check early returns and suspension before custom block registrations in source and deployment diagnostics.
- [x] Summon Brisa and check idle, walking and the return to idle in Minecraft for Windows 26.71.
- [x] Publish the approved [Android Beta 20](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta20) and [Windows Beta 1 r14](https://github.com/mexux0711-cyber/Bridge-PC/releases/tag/v0.1.0-beta.1). See the [review](installation/BETA20-MATRIX.md) and [release](installation/BETA20-RELEASE-MATRIX.md) results.
- [ ] Check physical Android touch input, the keyboard, interruptions, resume and the in-game transition on a phone.

## Android Beta 19.1 · Custom block components released

- [x] Distinguish source registration issues from compiled losses and preserve editable backups.
- [x] Share the [block registration checks](quality/CUSTOM-BLOCKS.md), guided edits and diagnostic stages between platforms.
- [x] Check Creative inventory, commands, textures and the placement message with lab packs from both editors in Minecraft for Windows 26.71.
- [x] Publish the approved [Beta 19.1 APK](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta19.1) with [Windows Beta 1 r13](https://github.com/mexux0711-cyber/Bridge-PC/commit/7bbb64a1e395532d22c8696e6a6d5ce18932c371). See the [review](installation/BETA191-MATRIX.md) and [release](installation/BETA191-RELEASE-MATRIX.md) results.
- [ ] Confirm the original report with the creator's first relevant log or a minimal project. Repeat the client tests on a physical Android device.

## Android Beta 19 · Entity behavior released

- [x] Share one behavior graph between guided controls, nodes, preview and reviewed Bedrock output.
- [x] Provide [Vigía](v3/VIGIA.md), Library transfer, graph validation, simulation scenarios and an isolated dedicated-server test.
- [ ] Expand field tests on physical devices, multiplayer sessions, pathfinding obstacles and client effects.
- [x] Publish the approved [Beta 19 APK](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta19) alongside Windows Beta 1 r12. See the [installation results](installation/BETA19-MATRIX.md).
- [ ] Keep tracking intermittent startup on Android 15 with simulated 16 KiB pages and WebView 124.

## Android Beta 18.2 · Library and measurements released

- [x] Portable library, dependency review, rollback, version history and a reviewed offline Brisa example.
- [x] Adaptive collision dimensions, a target height, common-scale comparisons and clearance checks.
- [x] Physical memory policy and project extraction without the full editor.
- [x] Check the effect of scale on Brisa’s physical size using the Bedrock 26.71 movement box on Windows.
- [ ] Test other game versions, navigation and more physical devices before claiming device-specific results.

## Android Beta 18.1 · File selection and import reliability released

- [x] Choose Android documents, a compatible app or a gallery for images. Remember your preferred method in **Import settings**.
- [x] Keep animation choices across import orders, report bone mismatches and handle cancelled file inputs.
- [x] Exercise the packaged Brisa scenarios and compare both editor builds with [repeatable tests](quality/IMPORT-RESULTS.md).
- [ ] Expand field coverage to more file providers, cloud-only files and removable media.

## Android Beta 18 · Entity Designer released

- [x] Connect nine presets and existing project entities to the model preview, texture editor and behavior controls.
- [x] Check selective JSONC edits, malformed files, conflicting controllers and missing resources in compiled packs.
- [x] Create, transfer, edit and reopen [Brisa](quality/ENTITY-DESIGNER.md) in both directions using isolated browser sessions with phone and desktop layouts.
- [ ] Check touch gestures, large models and recovery from interrupted saves on physical Android devices.
- [ ] Import the add-on in Minecraft Bedrock and check the spawn egg, apple lure, hitbox and animation transitions in a separate world.

## Android Beta 17.1 · Stability update released

- [x] Cover both directions of automatic exports and Quick Deploy, cancellation and history migration.
- [x] Check material faces and variants against real compiled output and controlled losses.
- [x] Guard text saves, retry interrupted writes and measure resource use.
- [ ] Verify import into a running Minecraft client with the signed-off packages.
- [ ] Repeat long editing sessions and abrupt interruption tests on physical target devices.

[Beta 17.1](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta17.1) keeps the current creation tools and visual identity. [Package tests and remaining limits](quality/STABILITY-RESULTS.md).

## Android Beta 17 · Custom blocks released

- [x] Reproduce both reported 1.26.50 blocks, pin the format boundaries and test shipped workers, presets and previews.
- [x] Check both repairs in Minecraft for Windows 26.71 using local test assets.
- [ ] Repeat on physical Android devices, including low-memory WebView and a two-finger preview test.
- [ ] Extend coverage for complex model UVs, scripted states, external packs, translations and very large cold scans.
- [x] Review [evidence and release limits](quality/BLOCK-RESULTS.md) before distribution.

## Android Beta 16 · UI Designer · Released

- [x] Connect the responsive canvas and safe importers to the workshop, journal and existing event board.
- [x] Build five reusable examples and check source and compiled content after both platform handoffs.
- [x] Verify the signed APK on [16 emulator images](installation/BETA16-MATRIX.md), distinguishing editor starts from launches into native recovery.
- [x] Publish [Android Beta 16](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta16), [Windows Beta 1 r6](https://github.com/mexux0711-cyber/Bridge-PC/releases/tag/v0.1.0-beta.1) and the [five examples (ZIP)](https://github.com/mexux0711-cyber/Bridge-Movile/raw/refs/heads/main/examples/SuperiorBridge-UI-Designer-examples.zip).
- [ ] Verify stacked HUD changes, live bindings, animation timing, multiplayer purchases and per-player persistence in a separate Bedrock world.
- [ ] Check physical touch, low-memory recovery and gamepad focus. Extend safe source mappings for complex dynamic code and native controls based on observed examples.

## Android Beta 15 · Installation and recovery · Released

- [x] Separate development builds and add native startup recovery.
- [x] Check signed release bytes against the public history and add emulator tests.
- [ ] Reproduce the Galaxy A17 5G installation report or obtain its exact installer status with consent.
- [ ] Verify ARM hardware, 16 KB kernels, retail installers, low-memory behavior and persisted folder grants on physical devices.
- [ ] Evaluate AAPT2 and a target SDK change independently of this compatibility fix.
- [x] Review the [Beta 15 test report](installation/README.md#published-beta-15) and publish [Beta 15](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta15) with the [optional Windows checker](https://github.com/mexux0711-cyber/Bridge-PC/releases/download/v0.1.0-beta.1/SuperiorBridge-Android-Diagnostics.zip).

## Minecraft Live Sync · Android Beta 14 · Released

- [x] Publish [Android Beta 14](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta14) and update [Windows Beta 1 to r5](https://github.com/mexux0711-cyber/Bridge-PC/releases/tag/v0.1.0-beta.1).

- [x] Add isolated Dash compilation, guarded writes and project-specific controls on both platforms.
- [ ] Verify the device and in-game checks in [the test record](quality/LIVE-RESULTS.md) with a disposable world before relying on hot reload.

## Android Beta 13 · Released

- [x] Correct the [versioned component rules](changes/BEDROCK.md) and test the packaged JSON worker and shared generation logic.
- [x] Compare the Android and Windows editor packages and record [definition differences](bedrock/AUDIT.md).
- [x] Review the [diagnostics, migration and log workflow](quality/GUIDE.md) against the [test results and limits](quality/RESULTS.md).
- [ ] Install over Beta 12 on an Android device and verify project storage, language selection, file access and undo.
- [ ] Try a migrated project and its restored backup in a disposable Bedrock world. Confirm timer events and block tags in game.
- [ ] Review upstream differences before approving any [definition update](quality/UPDATES.md).
- [x] Publish [Android Beta 13](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta13) as a separate pre-release alongside the [Windows update](https://github.com/mexux0711-cyber/Bridge-PC/releases/tag/v0.1.0-beta.1).

## Superior Bridge · Beta 12

- [x] Release [Superior Bridge for Android 2.7.54-beta12](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta12) (`versionCode` 13) with the new name and visual identity.
- [ ] Check the [new artwork and colors](brand/README.md) in both themes, across languages and on a physical Android device.
- [ ] Test a signed update from Beta 11 and confirm saved projects, preferences and private templates survive the update.

## Script import · Beta 11

- [x] Detect scripts offline, review a batch and preserve relative imports.
- [x] Preview repairs to commands, references and manifest entries, then back up the affected files and support undo after reload.
- [x] Check live completions, previous Beta 10 profiles and project transfer with Bridge PC. See [test results](changes/SCRIPT-VERIFICATION.md).
- [ ] Check folder permissions, external Open with actions and a signed update on a physical Android device.

## Custom pack settings · Beta 10

- [x] Route Manifest V1, V2, V3 and later integer formats in both editors. Keep V2 migration optional and show all file writes.
- [x] Add five control types, a local interactive preview, per-pack translations and nine example templates.
- [x] Connect behavior settings to guided events and nodes. Offer Molang expressions for resource settings.
- [x] Test restoration, compatibility guards, mobile layouts and settings references offline.
- [ ] Update a physical Beta 9 installation, check keyboard and rotation, and verify custom pack settings after reopening the same world.
- [ ] Check BP and RP localization on a device, the optional preview signal with Beta APIs, and the in-game Molang results.

See the [implementation record](BETA10.md), [settings guide](GUIDE.md#add-on-settings) and [version references](changes/MANIFEST.md).

## Component suggestions · Beta 9

- [x] Restore block, item and entity completions for 1.26.30 through 1.26.70 in the tree and text editors, including 1.26.20 items.
- [x] Use the latest available schema for later numeric formats and explain the fallback in the workshop.
- [x] Add version-specific suggestions and verify the bundled JSON worker before packaging.
- [ ] Verify the Android keyboard, tree selection and exported packs in a Minecraft test world on a physical device.

See [the version update checklist](changes/COMPONENTS.md) before adding new Bedrock targets.

## App languages · Beta 8

- [x] Follow Android's language preferences in order. Use English if none are supported.
- [x] Let creators choose a language from the toolbar or workshop, keep their choice across restarts and switch back to **Use system language**. Warn about unsaved edits before restarting.
- [x] Bundle English, Spanish, Brazilian Portuguese, French, German, Russian and Simplified Chinese for the editor, workshop and Android controls.
- [x] Keep the original editor's Japanese, Korean, Dutch and Traditional Chinese options. Explain in the picker that these use English for the toolbar and workshop.

**Acceptance test** · Open a project offline, save a private template, switch to Brazilian Portuguese and reopen the project. The saved files, event scripts and template should be unchanged. Switch back to the system language and verify the controls after restarting. See the [language and upgrade tests](BUILD.md#browser-tests).

## Creating and sharing templates

**Beta 7** includes a [template library](GUIDE.md#template-library) under **Create → Templates** (**Crear → Plantillas**). The [six event examples](GUIDE.md#choose-a-template) are also available under **Nodes** (**Nodos**).

| Tab | What you can do |
| --- | --- |
| **Built-in** (**Incluidas**) | Start offline with 14 templates for items, blocks, recipes, entities, and events. |
| **My templates** (**Mis plantillas**) | Save a creation as a private template and reuse it in another project. |
| **Community** (**Comunidad**) | Try and adapt the four initial examples by IMe. Submit your own templates for review on GitHub. |

### 1. Included templates

- [x] Keep the six event examples in the node editor and add them to the library. Support filters for category, difficulty, and Bedrock version.
- [x] Preview each template and show what it does, what it needs, and which files it will create. Let creators simulate events with **Test** (**Probar**).
- [x] Offer simple controls. In **Ability with cooldown** (**Habilidad con recarga**), creators can choose a project item, effect, duration, and cooldown without writing code.
- [x] Open the result in the appropriate editor. Warn about missing resources and duplicate identifiers before saving. Let creators choose a replacement resource or make a copy.

**Acceptance test** · While offline, a first-time creator can select a custom item, give it an ability, test both branches, and export the add-on without editing files by hand.

### 2. My templates

- [x] Add **Save as template** (**Guardar como plantilla**) to workshop creations. Let creators set a name, description, and category and choose which settings appear when they reuse the template.
- [x] Include required resources or prompt creators to choose replacements in the destination project. Show item and block names so creators can select them without knowing their identifiers.
- [x] Import and export one template at a time. Preview the shared content, replace custom resource IDs with generic references, and exclude other project files and drafts. Remind creators to check their own text for private information.

**Acceptance test** · Save an ability from the Moon Gem (**Gema lunar**) in one project and apply it to a ring in another. The ability uses the ring's own identifier and retains its connections, sequences, and timing. The original project stays intact.

### 3. Community templates

- [x] Support searches by name, category, and author and filtering by project compatibility. Show each template's author, license, version, requirements, and preview.
- [x] Let creators test before saving, replace missing resources, and keep an editable copy offline. When a gallery refresh finds an update, show the changes and save the new version separately to preserve local edits.
- [x] Make **Share template** (**Compartir plantilla**) optional. Let creators review the contents, specify the author and license, keep the original credits for adaptations, and confirm publication on GitHub. Saving a private template never publishes it.
- [x] Validate the format, resources, size, and connections before import. This first release of the library accepts workshop data and supported assets, generates code locally, and rejects external scripts and file paths outside the template.
- [x] Establish [manual review for gallery submissions](CONTRIBUTING.md#gallery-review-for-maintainers). Let users report content or request removal on GitHub.

**Acceptance test** · One creator shares a template while keeping their project private. Another can see the credits, test the template before saving it, adapt it offline, and keep their copy when the author releases an update. If an import fails, the app explains the problem and leaves the project untouched.

## Pending checks

- [ ] On a phone, check system language changes, persistent manual selection and the standalone text editor. The browser tests simulate the Android interface.
- [ ] Test the APK upgrade on a physical Android phone and try the generated add-on in Minecraft Bedrock.
- [ ] Verify the Android document picker and download an update from the live public gallery on a phone. Automated gallery tests use simulated network responses.
- [ ] Review the first external submission when it arrives. The initial gallery contains only examples by IMe.

[Project home](README.md) · [Creator guide](GUIDE.md) · [Guía en español](LEEME.md) · [Contributing](CONTRIBUTING.md)

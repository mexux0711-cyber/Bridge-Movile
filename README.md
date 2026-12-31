<img src="app/assets/img/superior.png" width="104" height="104" alt="Superior Bridge">

# Superior Bridge for Android

**English** · [Español](README.es.md)

Build Minecraft Bedrock add-ons on Android. Draw an item, give it a crafting recipe, and connect it to an event without writing code. Open the generated files in the editor whenever you want to change the code.

## Android Beta 21 · Compiler and export checks

**[Download the signed universal APK](https://github.com/mexux0711-cyber/Bridge-Movile/releases/download/v2.7.54-beta21/SuperiorBridge-2.7.54-beta21.apk)** · [Release notes](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta21) · [Windows x64 r17](https://github.com/mexux0711-cyber/Bridge-PC/releases/tag/v0.1.0-beta.1)

`2.7.54-beta21` · `versionCode` 28 · 17,167,398 bytes · [SHA-256](https://github.com/mexux0711-cyber/Bridge-Movile/blob/v2.7.54-beta21/installation/RELEASE.md) · [Source](https://github.com/mexux0711-cyber/Bridge-Movile/commit/f4c6cc1b5526aaab62985a21992ddd3a594ee5c7)

Save changes before exporting. Superior Bridge now reviews scripts, manifests and blocks together. If an error stops the export, open **Project Diagnostics** to find the file and line. You can still save a `.brproject` backup. If a check is incomplete, test the affected behavior in Bedrock.

[How to review an export](quality/COMPILER-21.md) · [Package checks and SHA-256](quality/COMPILER-21-REVIEW.md) · [Installation and startup](installation/README.md)

## Block repairs and animation timing

Review related placement fixes together in **Project Diagnostics**. When you recreate a sample slab, the workshop reuses its unchanged model. If a model has been edited, you can keep it and create a separate one.

If **Duplicate** reaches an occupied frame, compare the poses before replacing the key. Cancel to keep the current keys, selection and undo history. Use **Pose** to inspect closely spaced keys from older projects. The editor protects entity-relative rotation and flags assignments that could play a clip twice.

Choose fixed orientation, four directions or sixteen directions. Enable top and bottom placement independently. Preview all 32 combinations without changing the card. Stable sixteen-way rotation requires format 1.26.40 or later.

[Maintenance guide](quality/MAINTENANCE-20.2.md) · [Animation recovery](v3/ANIMATION.md) · [Block placement](quality/PLACEMENT.md)

### Animation editor

Open the [editable Brisa example](examples/Brisa-Look.brproject). In **Entity Designer → Animations**, tap **Edit** beside **Idle**. Tap the head in the model, move the cursor to the middle diamond and turn the green Y ring. Pinch to zoom. Use **Review & save** to check the changed files before writing.

To start from scratch, choose **Make it look around** under **Start with**, then **Create animation**. The [first animation guide](v3/ANIMATION.md) walks you through a one-second loop. Save a clip on its own or assign it to an action. The preview plays one clip at a time. Test transitions and effects in a separate Minecraft world.

### Custom block components

Find the block script that a component needs. Open **Custom components** in the block editor, check its status and review the proposed files before linking or adding a test message. For a missing block, start with **Project Diagnostics → My block is missing**.

[Guide and checks](quality/CUSTOM-BLOCKS.md) · [Review tests](installation/BETA21-MATRIX.md) · [Release tests](installation/BETA21-RELEASE-MATRIX.md)

## Entity behavior

Open **Create → Entity** to give **Vigía** a job. The native guardian uses Bedrock goals. The optional Script API version signals once when it sees a zombie, pursues it and returns to its post. Try a rule in **Test**, select it in the decision history and adjust it in **Nodes**. Save a `.brproject` backup to continue editing on Windows.

[First guardian](v3/VIGIA.md) · [Editable examples](examples/VIGIA.md) · [Behavior reference](v3/AI-MODEL.md) · [Move a guardian with the Library](v3/AI-LIBRARY.md)

The editor requires Android 8 or later, a compatible Android System WebView and **at least 3 GB of physical RAM**. We recommend 4 GB. Memory expansion and swap do not count. Beta 18.1 was the last version targeting 2 GB. If the startup warning appears, choose **Back up without opening the editor**. Save each project outside the app and verify the files on a supported device before changing the installation.

## Library and measurements

Open **Create → Library → Community → Brisa** offline. Save Brisa to **My library**, add an independent copy to another project and set a height of 15 blocks in **Entity Designer → Measure**. Compare the model and its hitbox against a doorway before exporting.

[Library and Brisa](v3/LIBRARY.md) · [Measurements](v3/MEASURE.md) · [Memory and recovery](installation/RAM182.md)

## File selection and reliable imports

Choose Android documents, a compatible app or a gallery for images. Set a preferred method in **Import settings**. Pick a texture, animation or model first. Your assigned clips stay in place when you change geometry.

[File selection guide](quality/IMPORTS.md) · [Verification and limitations](quality/IMPORT-RESULTS.md) · [Editable example](examples/Brisa.brproject)

## Entity Designer

Open a project with a behavior pack and a resource pack. Tap **Create → Entity → Peaceful creature**. Follow the [Brisa walkthrough](quality/ENTITY-DESIGNER.md) to paint a spot on her forehead, preview her walk and set her to follow a player holding an apple.

Drag to turn the model and pinch to zoom. The preview shows one animation at a time. Check movement, collisions and interaction in a separate Bedrock world. To continue editing on Windows Beta 1 r17, transfer the complete `.brproject` backup.

## Stability and recovery

Automatic exports and Quick Deploy share the last issued version for each pack on this device. Check individual faces, states and permutations before exporting. If a text save fails, keep the tab open and use **Save As** to keep a copy of the current edits.

[Recovery and export guide](quality/STABILITY.md) · [Package tests](quality/STABILITY-RESULTS.md) · [Release matrix](installation/BETA21-RELEASE-MATRIX.md) · [Device support](installation/README.md) · [Memory study](installation/MEMORY.md) · [Build and test](BUILD.md)

## Custom blocks

Open **Create → Block** to draw a texture, choose a material for each face and rotate the preview. Project Diagnostics can help repair an older block. Review the changes before saving or exporting.

[Create your first block](quality/BLOCKS.md) · [Test results and limits](quality/BLOCK-RESULTS.md) · [Screenshots](evidence/blocks17)

## UI Designer

Choose **Create → UI Designer** to build an experience bar, a shop or a settings menu for each player. Try the controls in **Preview** and compare the files before saving. To keep editing on Windows Beta 1 r17, transfer a complete `.brproject` backup.

[Get started](quality/UI-DESIGNER.md) · [Download five examples (ZIP)](https://github.com/mexux0711-cyber/Bridge-Movile/raw/refs/heads/main/examples/SuperiorBridge-UI-Designer-examples.zip) · [Open an example](quality/UI-EXCHANGE.md) · [Checks and limits](quality/UI-RESULTS.md)

## Installation and recovery

If startup fails, check the error, retry or use safe mode. Phones with limited memory can reduce effects. The APK keeps the package ID `app.ime.bridgemobile`, signing certificate and project storage.

**Updating from Beta 9 through Beta 20.2?** Back up your projects and export private templates before you install the signed APK over your existing app. [Installation and transfer instructions](GUIDE.md#install-or-update).

**[Can't install? Start here on your phone](installation/PHONE.md)** · [Español](installation/PHONE.es.md) · [Download optional Windows diagnostics](https://github.com/mexux0711-cyber/Bridge-PC/releases/download/v0.1.0-beta.1/SuperiorBridge-Android-Diagnostics.zip) · [Instructions](https://github.com/mexux0711-cyber/Bridge-PC/tree/bd8e6184788945dfe31ea5184812d67e999c571e/android-diagnostics)

The Galaxy A17 5G installation report remains open. A separate [startup issue](installation/BETA21-MATRIX.md) affected the Android 15 emulator with WebView 124 and simulated 16 KiB pages. [Emulator results](installation/BETA21-RELEASE-MATRIX.md) · [Compatibility and screenshots](installation/README.md) · [Memory and backup checks](installation/RAM182.md) · [Device notes](installation/OEM.md) · [Native recovery](android-recovery/README.md)

## Minecraft Live Sync

Save your work and open **Projects → Link to Minecraft**. Review the compiled packs and UUIDs before the first sync. If Android blocks folder access, use **Quick Deploy** and check the import message in Minecraft. [Live Sync guide](quality/LIVE-SYNC.md) · [Tests and limits](quality/LIVE-RESULTS.md) · [Screenshots](evidence/live-sync/README.md)

Open **Create → Review → Project Diagnostics**. Check the suggested edits before applying a fix. For example, a block in format 1.26.20 or later needs a tag list such as `["dr:wood"]`. The same component on an item or biome keeps its nested list.

**Content Log Analyzer** can group repeated messages and help find the affected file. **Bedrock definitions** lets you review signed data updates without replacing the app.

[Bedrock validation](quality/RELEASE.md) · [Using the new tools](quality/GUIDE.md) · [Beta 13 test archive](quality/RESULTS.md) · [Component changes](changes/BEDROCK.md)

[Creator guide](GUIDE.md) · [Roadmap](ROADMAP.md) · [Build and test](BUILD.md) · [Contributing](CONTRIBUTING.md) · [Credits](NOTICE.md) · [Visual identity](brand/README.md) · [GPL v3](LICENSE)

Superior Bridge is an independent Android adaptation of [bridge. v2.7.54](https://github.com/bridge-core/editor/tree/v2.7.54). The editor runs locally in Android System WebView. The file picker, export tools, and standalone text editor use native Android APIs.

<a id="contribuidores"></a>

## Contributors

- [**IMe**](https://github.com/mexux0711-cyber) · Creator and developer
- [**hirxs**](https://github.com/Hirxs) · Developer

## Beta 11 · Import and repair scripts

[Bridge Mobile Beta 11](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta11) (`versionCode` 12) included the script import fix from Beta 10 build 11. Superior Bridge keeps these tools.

Choose **Create → Projects → Import scripts** or **Import folder**. The editor recommends `BP/scripts/` for Minecraft JavaScript and TypeScript and reserves `BP/commands/` for Dash commands. Review subfolders and conflicts before you confirm.

To fix a previous import, open **Create → Review → Review scripts**. Check references and the manifest, select moves and choose **Back up and apply**. Use **Review** to undo the last operation in that project while the affected files are unchanged. [Tests and limits](changes/SCRIPT-VERIFICATION.md).

## Beta 10 · Add-on settings

Open **Create → Add-on settings** in a project. Choose the behavior pack for world rules or the resource pack for player preferences. Try a switch, slider, label, dropdown or multiselect. Preview the controls and review every file before saving. The editor keeps your existing manifest until you approve the migration.

For a first example, add a toggle called **Enable abilities**. Save it in the behavior pack, open **Nodes** and pick the switch ability example. Connect the Yes branch to an effect. Test both values in the simulator. Resource packs offer Molang expressions instead. Learn more in the [settings guide](GUIDE.md#add-on-settings) and [version notes](changes/MANIFEST.md).

**Updating from Beta 9** · Save open files and back up projects, then install the signed APK over the existing app. Keep the existing installation. See [changes and known limits](CHANGELOG.md). The settings change event needs a supported beta Script API. The editor leaves your experiments and API versions alone.

## Beta 9 · Component suggestions

**Moving from Beta 8 or earlier?** Keep the old installation until you have transferred your backups to Superior Bridge Beta 21. Betas 9 through 21 share a signing identity and package ID (`app.ime.bridgemobile`).

Open a behavior pack file, select `components` in the tree editor or type a property in the JSON editor. Both editors now offer suggestions through Bedrock 1.26.70, including the previously empty 1.26.30–1.26.70 range. Items also work in 1.26.20.

- Choose a block's sound, configure a kinetic weapon or add freezing immunity to an entity.
- Later file formats keep the last known suggestions offline. **Create → Review → Check compatibility** flags files that may need newer definitions.
- The editor keeps your saved format. New Minecraft features still need [reviewed definitions](changes/COMPONENTS.md).

## Languages

Superior Bridge follows your Android language preferences offline. It uses the first supported language on your list and falls back to English if none match.

- **Editor, toolbar and workshop** support English, Spanish, Brazilian Portuguese, French, German, Russian and Simplified Chinese.
- **Editor only** also supports Japanese, Korean, Traditional Chinese and Dutch. The toolbar and workshop use English for these four choices.

**Save your work before switching languages.** Tap **Language** on the toolbar or **Create → Data → Change language**. Pick a language or **Use system language**, then tap **Apply and restart**. The app remembers your choice. Switching languages leaves saved project files, names and scripts unchanged.

## Your first add-on

Make a Moon Gem that gives the player 30 seconds of night vision when they sneak while holding it. These steps use the English interface.

1. Tap **Create** → **Follow an example · Moon Gem** → **Create project**. If a project is already open, pick **Quick start** → **Use an example** and give the new project a unique name.
2. Draw a texture or import a square PNG if you like. Tap **Review changes** → **Add to project**. Copy the command with **Copy command** so you can get the gem in Minecraft.
3. Tap **Create ability for Moon Gem**. Three connected nodes define the trigger, the item check, and the effect.
4. Tap **Test**. Choose **Yes** to see the effect, then switch to **No** to see what happens when the player holds a different item. The simulator runs locally without launching Minecraft.
5. Return to the editor, review the changes, and add the event to the project. Tap **Export .mcaddon**. Open the file in Minecraft, enable both packs in a test world with cheats enabled, run the copied command, hold the gem, and sneak.

Prefer to start with a block? Choose **Create → Quick start**, name the project `Moon Valley`, and keep the suggested namespace. Create a **Block** called `Night Lantern`, set its light level to 12, review the files, and add it to the project. After exporting and enabling both packs, run `/give @s moon_valley:night_lantern 1`.

## Reuse a template

Open **Create → Templates**. The [template library](GUIDE.md#template-library) lets you move an ability between projects without copying the entire add-on.

| Tab | What you can do |
| --- | --- |
| **Built-in** | Browse 14 offline examples. Search by name or filter by category, difficulty, and Bedrock version. |
| **My templates** | Save a private template, reuse it in another project, or share a single `.brtemplate.json` file. |
| **Community** | Try four examples by IMe, check for updates, and save a separate copy. [Submit your own template](CONTRIBUTING.md#share-a-template) for review on GitHub. |

### Try a cooldown

1. Select **Ability with cooldown**. Choose an item and an effect. Keep the default 30-second cooldown for this example.
2. Tap **Test → Simulate player → Yes** to simulate a player holding the item. Tap **Activate again** to see why the ability is still on cooldown. **Wait 30 s and activate** advances the simulation immediately.
3. Return to the template and tap **Use template**. Review and save the event, then tap **Save as template**.
4. Open **My templates** in another project and select a different item, such as the **Solar Ring**. The original project keeps its own item and settings.

## Workshop tools

| Editor | What you can customize |
| --- | --- |
| Item | Appearance, 16 × 16 pixel art, stack size, and enchantment glint |
| Block | Material, texture, light level, and breaking time |
| Recipe | Shaped or shapeless crafting, ingredients on a 3 × 3 grid, and output quantity |
| Golem template | Six materials, health, movement speed, and walking animation |
| [Entity Designer](quality/ENTITY-DESIGNER.md) (Beta 18) | Models, textures, animations, hitboxes, behavior and spawn eggs |
| Event | Seven triggers, conditions, effects, messages, rewards, variables, delays, and loops |
| [UI Designer](quality/UI-DESIGNER.md) | HUD layouts, shops, per-player settings, forms and local previews |
| Add-on settings | Behavior and resource controls, translations and a local preview |

Switch between **Guided** and **Nodes** to edit the same event. Search by step name or number, connect distant nodes, duplicate actions, and undo edits. The [six event examples](GUIDE.md#choose-a-template) include a mining reward and a low-health rescue.

**Review** checks manifests, UUIDs, dependencies, and some block and item compatibility issues. **IDs** searches 3,448 entries in the bundled catalog. **Data** lets you refresh that catalog from Mojang's samples or [change the app language](GUIDE.md#change-the-app-language).

## Back up before updating

1. In Beta 8, save open files and finish any draft events. For each project, use **Create → Projects → Save .brproject backup** and choose a folder outside the app.
2. Export each private template as a separate `.brtemplate.json` file. Unsaved drafts and app preferences stay on the old installation.
3. In **Superior Bridge Beta 21**, choose **Create → Projects → Open .brproject backup**. Import templates from **My templates**. Reopen the project and check your files and events before removing any older installation.

| File | Use it for |
| --- | --- |
| `.brproject` | Reopen an editable project with **Open .brproject backup**. Backups from Beta 4 onward include up to 100 workshop entries per project. Beta 5 added node layouts and sequences. |
| `.mcaddon` | Import the saved packs into Minecraft to play. |
| `.sbui.json` | Import one interface with **UI Designer → Import interface**. Use a project backup to keep the full set of project files. |
| `.brtemplate.json` | Move one template between devices or share it with another creator. |

Event drafts stay on the device, grouped by project. Tap **Done** to confirm panel edits, then review and save the event to include it in backups and exports. Export private templates separately before clearing app data or changing devices.

## Compatibility and testing

- The workshop and bundled templates work offline. Gallery updates, online services, and some extensions need an internet connection.
- New projects target Bedrock 1.26.70. Test new features in a separate world, especially those that require experiments.
- The original visual templates require a target of 1.21.130 or later. Material icons are approximate previews. Entity Designer supports new behavior files for targets from 1.20.80 and preserves the format of existing files.
- Events use stable `@minecraft/server` 2.12.0 and support up to 40 nodes. The editor includes [offline Script API types](script-update/SCRIPT-API.md) for supported stable 2.x versions of Server and Server UI.
- Automated tests cover generators, event simulation, workshop controls, migration, and exports in Chromium. Gallery tests use simulated network responses. The dedicated server loaded Brisa. Physical Android and Minecraft client checks remain open.

## Development

Read the [build requirements](BUILD.md) first. The initial setup downloads pinned dependencies and checks their integrity. Keep signing keys private and outside version control.

```bash
git clone https://github.com/mexux0711-cyber/Bridge-Movile.git
cd Bridge-Movile
python3 bootstrap.py
bash build.sh
```

We welcome [contributions](CONTRIBUTING.md), especially accessibility testing, small-screen feedback, translations, and Bedrock compatibility reports. See the [roadmap](ROADMAP.md) for outstanding checks.

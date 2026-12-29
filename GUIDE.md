# Bridge Mobile 2.7.54 Beta 9 · Creator guide

[Project home](README.md) · [Español](LEEME.md) · [Download Beta 9](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta9)

Build a Minecraft Bedrock add-on on Android. Start with a [gem that grants night vision](#your-first-ability), [draw its texture and craft it](#draw-a-gem-and-create-its-recipe), or [make a glowing block](#create-a-block-from-scratch). You can try all three without writing code.

[IMe](https://github.com/mexux0711-cyber) created this community adaptation of [bridge. v2.7.54](https://github.com/bridge-core/editor/tree/v2.7.54). The development team includes IMe and [Hirxs](https://github.com/Hirxs). See the [GPL v3 license](LICENSE) and [third-party credits](NOTICE.md).

## Using this guide on your phone

These instructions use the English interface. Follow the arrows to tap controls in order.

| I want to… | Where to go |
| --- | --- |
| Follow Android’s language preferences or pick a language | [**Language** on the toolbar](#change-the-app-language) |
| Create an item, block, recipe or event | **Create** |
| Start from an example or share a creation | [**Create → Templates**](#template-library) |
| Connect steps or resume a draft | [**Create → Nodes**](#edit-events) |
| Switch projects or save a backup | [**Create → Projects**](#projects-and-backups) |
| Check a pack, look up an ID or update the catalog | [**Review**, **IDs** or **Data** in the workshop](#workshop-tools) |

## Install or update

**Keep Beta 8 installed.** Beta 9 uses a new signing certificate and package ID (`app.ime.bridgemobile`). Android installs it alongside Beta 8 as **Bridge Mobile 9**. Projects and settings stay with each installation.

You need Android 8 or later and an up-to-date Android System WebView. Download `BridgeMobile-2.7.54-beta9.apk` under **Assets** on the [Beta 9 release page](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta9).

1. In Beta 8, save open files and finish any draft events. For each project, use **Create → Projects → Save .brproject backup** and choose a folder outside the app.
2. Export each private template as a separate `.brtemplate.json` file. Unsaved drafts and app preferences stay on the old installation.
3. In **Bridge Mobile 9**, choose **Create → Projects → Open .brproject backup**. Import templates from **My templates**. Reopen the project and check your files and events before removing any older installation.

Open Bridge Mobile and tap **Create** in the top bar. The workshop uses the same light or dark theme as bridge. **Quick start** links a behavior pack and a resource pack, with events enabled by default. For advanced options, open **Projects → + New project**. New projects target Bedrock 1.26.70. Existing projects keep their target version.

<a id="editor-language"></a>

## Change the app language

On first launch, Bridge Mobile reads Android’s language list in order. It selects the first supported language or English if none match. All language files ship with the APK, so you can switch offline.

1. **Save open files and finish any exports.** Restarting discards unsaved edits.
2. Tap **Language** in the top toolbar. On narrow screens, scroll the toolbar sideways. The same picker is available under **Create → Data → Change language**.
3. Select a language to keep using it even if your phone’s language changes. To follow Android again, select **Use system language**. The name beside it shows the detected language.
4. Tap **Apply and restart** to save your choice on this device, or **Cancel** to keep working without restarting.

| Languages | Where they appear |
| --- | --- |
| English, Spanish, Brazilian Portuguese, French, German, Russian, Simplified Chinese | Editor, Android toolbar, workshop and standalone text editor |
| Japanese, Korean, Traditional Chinese, Dutch | The bridge editor uses the selected language. The mobile tools and workshop use English. |

Your saved files, names, IDs, scripts and messages stay as written. For example, if you created a gem in another language, look for it under its original name in **My creations**. Extensions, community submissions and some compiler messages may also keep their original wording.

## Your first ability

Make a **Moon Gem** that grants 30 seconds of night vision when the player presses Sneak while holding it. Holding a different item ends the event without granting the effect.

1. Open **Create → Follow an example · Moon Gem** and tap **Create project**. If you already have a project open, use **Create → Quick start → Use an example**, choose a new name and tap **Create project**.
2. Customize the gem if you like. Tap **Review changes** and then **Add to project**. Tap **Copy command** to get the gem later in Minecraft.
3. Tap **Create ability for Moon Gem**. You will see three connected steps. **When** detects the button press, **Item in hand** checks for the gem and **Apply effect** gives the player night vision. To change the duration, tap the effect and confirm with **Done**.
4. Tap **Test**. Choose **Yes** to try the path that applies the effect. Tap **Yes · Change** and choose **No** to check the other path. Tap **Back to editor**.
5. Tap **Review changes → Add to project**. If scripts need to be enabled, check the proposed changes and tap **Enable and add event**.
6. Tap **Export .mcaddon** and choose where to save the download. Open it in Minecraft and activate both packs in a test world with cheats enabled. Paste the copied command into chat, select the gem in your hotbar and press Sneak.

**Already have an item?** Open **Create → Nodes → Night Vision**. The example uses the last item you saved in the workshop, or an amethyst shard if you have none. Tap **Item in hand**, find your item by name and tap **Done**.

## Template library

Open **Create → Templates**. You can browse before creating a project. Each card shows the minimum Bedrock version and required files. Open **Filters** to narrow the list by category, difficulty, minimum version or compatibility with your open project. The final review also checks the contents of your project files.

### Included templates

**Built-in** contains 14 offline examples. Try **Solar Ring** to paint a texture, **Night Lantern** to adjust light, **Travel Chest** to change ingredients or **Copper Watcher** to set a golem’s health.

For events, **Test** lets you simulate the steps before generating any files. Tap **Use template** to open a copy in the editor. If the name is taken, the workshop suggests a new one.

### Reuse an ability in another project

1. Save an item in your first project. Open **Templates → Ability with cooldown**, select the item and set **Cooldown in seconds** to `12`.
2. Tap **Test → Simulate player**, choose **Yes** and tap **Activate again**. Check the cooldown message. Tap **Wait 12 s and activate** to skip ahead 12 seconds and activate the ability.
3. Tap **Back to editor → Use template → Review changes → Add to project**. Choose **Save as template**, name the template, pick the settings you want to see when reusing it and tap **Save template**. You can also start from an existing creation under **My templates → Save as template**.
4. In a second project, add **Solar Ring** from the included templates. Open your saved ability under **My templates**. In **Item in hand**, select the ring by name. The workshop keeps the connections and action sequences.
5. Tap **Use template** and review your changes before adding the copy. The saved template and the original creation each stay intact.

You can save up to **100 private templates per device**. They are separate from projects and `.brproject` backups. Export them individually before clearing app data or switching phones. **Delete** asks for confirmation and removes only the selected copy.

### Share or import one template

Open a card in **My templates** and tap **Share template**. Supply the author and license when prompted. Tap **Review contents** and expand the full preview.

The file includes settings, text, credits, connections and any 16 × 16 artwork. The workshop replaces references to custom resources with generic names and leaves out drafts and other project resources. **Check your own text for private information before sharing.**

- To send a file yourself, tap **Export file**, choose a folder and share the resulting `.brtemplate.json`.
- To receive a file, open **My templates → Import template**, review the card and tap **Save to My templates**. Choose replacements for any missing resources when using the template.

The importer accepts workshop data files up to **96 KiB**. It rejects external scripts, file paths and invalid connections.

### Community gallery

**Community** starts with four examples by IMe. Try **Mining Streak**, **Sky Feather**, **Moon Jump** or **Sunflower Mosaic**.

- **Save copy** keeps the original in **My templates**. To save your own variation, apply the template to a creation, save it and choose **Save as template**. Original credits carry over.
- **Update gallery** checks the [public catalog](community.json) on GitHub. If the download or validation fails, the last available gallery stays usable. For an updated template you already saved, compare versions under **Review changes**. Saving the new version keeps your earlier copy.
- To propose a template, open **Share template → Review contents → Submit to the community**. Tap **Copy template**, then **Open submission on GitHub**. Paste the content and review it. Your proposal becomes public when you submit it on GitHub. A maintainer reviews submissions before adding them to the gallery.
- Use **Report or request removal** on a gallery card to flag a problem. Leave personal information out of public reports.

## Edit events

An event is a set of steps that runs when something happens in the game. Each step appears as a node on the canvas. **Guided** and **Nodes** edit the same event, so you can switch between the form and the canvas as you work.

- **Create → Event** opens a form with a sample welcome message.
- **Create → Nodes → New event** starts with a single node.
- Under **Nodes**, look in **My events** for saved events and **Drafts** for unfinished edits.

### Save your work

**Local draft** means the steps and connections are saved on this device, even after you close the app. Each project has its own drafts. Undo history lasts for the current session.

- Tap **Done** in each panel to apply your changes to the draft. If you press Back with pending edits, **Keep editing** takes you back to that panel. Closing the app before confirming can lose the text you just entered.
- To save to the project, tap **Review changes**, read **How the event works** and choose **Add to project** or **Save changes**. Only saved project changes appear in backups and exported add-ons.
- To remove a draft, tap **×** next to its name, then **Discard**. The saved card and project files remain intact.
- If you see **Unsaved**, the device may be out of space. Save the event to your project before closing. Before uninstalling or clearing app data, save every event, make a backup and check that the backup is outside the app’s folder.

### Use the node canvas

| Task | What to tap or drag |
| --- | --- |
| Change the trigger | Tap **When**, or use **When…** in Guided view. |
| Add a step | Tap **+** on a free output, find an action, condition or wait, then tap **Done**. |
| Insert a step | Open the previous node and tap **Insert** on the relevant output. |
| Connect nodes | Tap the first node’s output and the second node’s input, or drag the wire. Each output can connect to one destination. Multiple branches can lead to the same step. |
| Find a step | Tap the magnifying glass and enter a number, name or detail such as `night vision`. The canvas centers and highlights the step. |
| Connect distant steps | Tap an output, tap the magnifying glass and choose the destination from the list. You can also start from an input and pick an available output. |
| Duplicate an action | Tap the step and choose **Duplicate step**. The copy goes right after it. Duplicating a sequence call makes both steps use the same sequence. |
| Remove a connection | Tap a connected output and choose **Disconnect** or **Remove**. Another option is **Connections → End here**. |
| Move around | Drag the background to pan. Pinch to zoom. Drag a node to move it or tap **Arrange** to lay out the steps from top to bottom. |
| Fix a mistake | Use **Undo** or **Redo**. For a missing connection, tap **Review changes** and use the button by the warning to pick an output or add the missing step. |
| Inspect generated code | Tap **Review changes → View files**. If only node positions changed, the workshop can save the card without changing the code. |

Tap **Find** on the shortcut bar or press **Ctrl+F** to search. **Ctrl+Z** undoes and **Ctrl+Y** redoes. **Ctrl+S** confirms the current panel or opens the review screen. You still need to confirm the save.

### Test an event before exporting

**Test** walks through each step and adds up wait times instantly. Choose branches manually or use **Simulate player** to test repeated activations with cooldowns, variables or tags.

1. Open **Nodes → Ability with cooldown → Test → Simulate player**.
2. Choose **Yes** to indicate the player is holding the item. The first activation applies the effect.
3. Tap **Activate again**. The trace shows why the cooldown takes the **No** branch and displays a message.
4. Tap **Wait 30 s and activate**. Time advances instantly and the ability works again. Tap **Reset** for a fresh test.

The simulated player starts with zeroed variables, no tags and no active cooldowns. Changes last for that test only. The simulator runs locally without launching Minecraft or reading the player’s inventory. Export the add-on and try it in a world to check sounds, particles, effects and gameplay.

If you enter an unfamiliar ID manually, the workshop warns you before saving. Tap **Back to editing** or continue if the ID comes from another pack or a newer game version.

### Choose a template

Open **Create → Nodes** to find these six event examples.

| Template | Default behavior |
| --- | --- |
| **Night Vision** | Press Sneak while holding the chosen item to gain night vision. |
| **Ability with cooldown** | Checks the held item and allows one activation per player every 30 seconds. Shows a message during the cooldown. |
| **Rescue** | Taking damage with six health points or fewer grants five seconds of regeneration. At higher health, the player sees a message. |
| **Mining reward** | Breaking stone grants five experience points. Save a custom block and tap **Create event when breaking** to use it instead. |
| **Hearts** | Press Sneak to spawn a heart particle three times, one second apart. |
| **Welcome** | Greets the player with a message and sound when joining the world. Respawning skips the greeting. |

### Choose triggers and conditions

An event can start when a player joins the world, breaks a block, presses Sneak, interacts with a block, hits a mob or player, takes damage or uses an item.

**On using an item** requires an actual use action, such as throwing a snowball. For a decorative gem, choose **On pressing Sneak** and check **Item in hand**.

A condition splits the path. **Yes** runs when the condition is true and **No** runs when it is false. Leave an output empty to end that path. **Block type** is available when breaking or interacting with a block. Interactions count the first valid activation, such as opening a chest.

You can also check health, nighttime, tags, whether the player is sneaking, a cooldown or a variable. **Change variable** lets you set, add, subtract or multiply a value. Each player starts at zero. To share a value between events in the same project, give both events the same prefix and variable name.

### Reuse and repeat actions

To give players a reward on more than one branch, open **Add a step** and tap **+ Create sequence**. Name it `Reward`, add **Give experience** and **Play sound**, then tap **Done**.

Choose `Reward` under **My sequences** on another branch of that event. Editing the sequence updates every use in the event. If you remove the last use, you can still retrieve the sequence from **My sequences** or delete it under **Add a step → Unused sequences**.

- **Wait** pauses the current path.
- **Cooldown** limits how often an ability can run. The timer starts on the **Yes** branch. Leaving the world cancels the player’s waits and resets their cooldowns.
- **Repeat** runs a group of steps several times. Connect those steps to the **Repeat** output and let that branch end on its own. Connect the step that should run afterward to **Then**. The editor rejects cycles and nested repeats.

### Event editor limits

| Feature | Limit |
| --- | --- |
| Event | One trigger, up to 40 connected nodes in total and at least one action |
| Sequences | Up to 8 per event, each with 1–8 actions and no waits or other sequence calls |
| Repeat | 2–10 iterations |
| Wait and cooldown | 1–60 seconds per wait, 1–3,600 seconds per cooldown |
| Effect | 1–600 seconds, levels 1–5 |
| Messages and experience | Up to 130 characters per message, 1–20 points per reward |
| Items | 1–64 items per action, up to 256 per activation |
| Complete path | Up to 400 steps and 10 minutes of accumulated waits per activation |

The workshop generates JavaScript for stable `@minecraft/server` 2.12.0. Imported projects need that dependency and a `.js` entry point directly inside the behavior pack’s `scripts` folder. For simple projects targeting 1.26.70, the workshop can enable scripts when saving the first event. Back up your project before editing generated files by hand. The workshop checks for manual changes before saving a card again.

## Draw a gem and create its recipe

If you like your gem’s current texture, open **Create → Recipe**, name your recipe, choose **Change result → Moon Gem** and skip to step 4.

1. Open your saved gem under **Create → My creations**. To start from scratch, use **Create → Follow an example · Moon Gem → Create project**.
2. Enable **Draw texture** and choose a design. Tap a color and drag your finger across the picture. **Fill** recolors a connected area of the same color. **Pick color** samples a pixel. Use **Undo** or **Redo** to correct a stroke.
3. Tap **Review changes**, then **Add to project** or **Save changes**. Choose **Create recipe for Moon Gem**. The example places an amethyst shard in the center and an iron ingot directly above, below, to the left and to the right.
4. Tap **Change ingredient** and search for a material by name. Tap a square to place it. Tap the same square again with the same material selected to remove it. Choose **Shaped** to require that arrangement, or **Shapeless** if only the ingredients and quantities matter.
5. Choose how many gems the recipe produces. Tap **Review changes → Add to project → Export .mcaddon**. Open the file in Minecraft, enable both packs in a new world and arrange the ingredients on a crafting table.

The drawing editor needs a resource pack and uses a **16 × 16** grid. **Import PNG** accepts square images up to 1,024 × 1,024 pixels and 4 MiB (shown as 4 MB), then resizes them to 16 × 16. Items can have transparent pixels. Blocks use one opaque texture on all six sides. When importing a block texture, the editor fills transparent areas with the selected color.

## Create a block from scratch

1. Tap **Create → Quick start**. Name the project `Moon Valley`. The workshop suggests a prefix so Minecraft can distinguish your files. You can change it under **Project settings (optional)**. Leave events enabled if you want to add gameplay rules.
2. Tap **Create project** to create a linked behavior pack and resource pack. Choose **Block**.
3. Name it `Night Lantern` and set the light level to 12. Material previews approximate the colors you will see in Minecraft.
4. Tap **Review changes**. Expand **View files** to inspect the files, go back to adjust the block or tap **Add to project**. You can undo the save on the next screen before leaving the card.
5. Save any edits in bridge. Tap **Export .mcaddon**, choose a folder and open the resulting file in Minecraft. Enable both packs in a test world with cheats. Use the command shown when you saved the block. With the names and suggested prefix above, enter `/give @s moon_valley:night_lantern 1` in chat.

If you followed the [Spanish guide](LEEME.md#crea-un-bloque-desde-cero) and used `Valle lunar` and `Farol nocturno`, the command is `/give @s valle_lunar:farol_nocturno 1`.

Workshop exports keep the current pack versions. If you already imported that version into Minecraft, increase the version numbers in the manifests and keep dependency versions in sync, or use the advanced export options in bridge. Keep an editable `.brproject` backup alongside the playable `.mcaddon`.

## What you can create

| Workshop choice | Options |
| --- | --- |
| **Block** | 12 materials, light level, break time and a custom texture. Uses format 1.21.90. |
| **Item** | 12 appearances, enchantment glint, stack size and a custom texture. Uses format 1.21.90. |
| **Recipe** | 42 Minecraft materials plus workshop items and blocks in **My creations**. The output quantity respects the item’s stack limit. |
| **Golem** | A small creature with six material choices, adjustable health and speed, a spawn egg and a walking animation. It uses a custom model, vanilla textures and the `en_US` fallback language. Spawn it with the egg or a command. |
| **Event** | Send chat or action bar messages, grant experience or items, apply effects, play sounds, spawn particles, change variables and add or remove tags. |

Workshop templates require a target version of 1.21.130 or later. **My creations** lets you edit or duplicate the latest 100 saved cards per project. Save and close any open tabs for files you plan to update.

## Projects and backups

Bridge Mobile saves projects in private app storage, separate from your browser. Save and close open tabs before switching projects under **Projects**. Choose distinct project names to keep two versions.

| Goal | What to use |
| --- | --- |
| Keep an editable project | **Save .brproject backup** includes saved files and skips the `builds` folder. Beta 3 backups contained files only. Beta 4 added up to 100 workshop cards with artwork. Beta 5 added nodes, their positions and sequences. |
| Restore a project | **Open .brproject backup** restores compatible cards when their main file still matches the generated version. Importing older projects skips global settings and extensions. |
| Play in Minecraft | **Export .mcaddon** bundles both packs and the generated scripts for the game. Keep the `.brproject` backup for editable cards and nodes. |
| Move a reusable template | Use [**Share template**](#share-or-import-one-template) to export a separate `.brtemplate.json` file. |

## Android tools

**Shortcuts** sends **Ctrl+S**, **Ctrl+Z**, **Ctrl+Y**, **Ctrl+F** and **Esc** to the active control. **Expand** hides the toolbar. Press Android’s Back button to bring it back. Use the Android file picker to open and save files. Transfers from the editor support up to 512 MiB, subject to available memory.

**File** opens a separate editor for one UTF-8 file up to 2 MiB. **Save** overwrites the selected file. **Save as** creates a copy. The editor saves a private draft when you pause typing and when the app moves to the background. Choose **Save as** after recovering a draft. **JSON** checks syntax and allows comments. Minecraft schema validation is outside this check.

## Workshop tools

- **Review** inspects saved project manifests, UUIDs, versions, references between packs and the script entry point. Tap a file to open it. This check covers a subset of Minecraft’s rules.
- **Review → Check compatibility** checks blocks, items and entities for newer formats, duplicate IDs within each category and unreadable files. It also flags some older block and item components. Check the file’s format version before acting on a warning. The check leaves your files unchanged.
- **IDs** searches by name across 3,448 entries in seven categories in the bundled catalog. An ID can appear in multiple categories. Tap an entry to copy it. Results reflect the installed catalog, regardless of your project’s target version.
- **Data → Check for updates** checks the latest stable release of `Mojang/bedrock-samples`. When available, the app downloads seven JSON files, validates their categories and stores the new ID catalog locally. Use **Restore built-in catalog** to switch back. This update downloads only lookup data. Autocomplete, bundled templates and schemas ship with the APK. The [community gallery](#community-gallery) has a separate update button.

### Advanced project setup for scripts

When creating a project in the advanced editor, enable **Behavior Pack**, choose 1.26.70 and leave experimental **GameTest** disabled. Enable **Stable Script API** to generate a JavaScript module, the `BP/scripts/main.js` entry point and dependencies on `@minecraft/server` 2.12.0 and `@minecraft/server-ui` 2.4.0. The older experimental workflow is separate. See [Script API autocomplete](script-update/SCRIPT-API.md) for the bundled versions.

## Compatibility and testing

Bridge Mobile runs a local copy of the [bridge. editor](https://editor.bridge-core.app) in Android System WebView. The Android layer uses Java. The workshop uses JavaScript and the internal APIs of bridge. Some extensions and remote services require internet access.

### Component suggestions in Beta 9

1. Open a block, item or entity JSON file from the behavior pack. Check `format_version` at the top. The editor uses the file's format even if the project targets another version.
2. In the tree, select **components**. In the JSON editor, request suggestions inside the braces of `components`. Try `minecraft:neighbor_change` on a 1.26.60 block, `minecraft:kinetic_weapon` on an item or `minecraft:can_stand_on_brittle_ice` on a 1.26.70 entity.
3. Open the component to see its fields. For example, the object form of `minecraft:destructible_by_mining` uses `seconds_to_destroy` before 1.26.70 and `base_time_to_destroy` in ticks starting with 1.26.70. One second is 20 ticks. Review values before changing formats.

On newer numeric formats, suggestions fall back to the most recent definitions. A version outside the selector may still trigger a format warning. The editor leaves your JSON unchanged. New properties and experiment requirements can differ in Minecraft. Check them in a test world. The ID catalog update does not change component schemas or the compiler.

Automated tests cover editing in Chromium and script generation. Gallery update tests use simulated network responses. Testing on a physical Android phone and in Minecraft is still pending.

The workshop uses the official references for [blocks](https://learn.microsoft.com/minecraft/creator/reference/content/blockreference/examples/blockcomponents/blockcomponentslist), [items](https://learn.microsoft.com/minecraft/creator/reference/content/itemreference/examples/itemcomponentlist), [entities](https://learn.microsoft.com/minecraft/creator/documents/introductiontoaddentity) and [events](https://learn.microsoft.com/minecraft/creator/scriptapi/minecraft/server/worldafterevents).

For instructions on building the app and running tests, see the [build guide](BUILD.md).

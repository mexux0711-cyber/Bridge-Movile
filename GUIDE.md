# Bridge Mobile 2.7.54 Beta 7 · Creator guide

[Project home](README.md) · [Español](LEEME.md) · [Download Beta 7](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta7)

Build a Minecraft Bedrock add-on on Android. Start with a [gem that grants night vision](#your-first-ability), [draw its texture and craft it](#draw-a-gem-and-create-its-recipe), or [make a glowing block](#create-a-block-from-scratch). You can try all three without writing code.

[IMe](https://github.com/mexux0711-cyber) created this community adaptation of [bridge. v2.7.54](https://github.com/bridge-core/editor/tree/v2.7.54). The development team includes IMe and [Hirxs](https://github.com/Hirxs). See the [GPL v3 license](LICENSE) and [third-party credits](NOTICE.md).

## Using this guide on your phone

The Android toolbar and workshop use Spanish labels. The guide keeps the wording you will see on screen and explains each action in English. Follow the arrows to tap controls in order. The main bridge editor has its own language settings.

| I want to… | Where to go |
| --- | --- |
| Create an item, block, recipe or event | **Crear** (Create) |
| Start from an example or share a creation | [**Crear → Plantillas** (Templates)](#template-library) |
| Connect steps or resume a draft | [**Crear → Nodos** (Nodes)](#edit-events) |
| Switch projects or save a backup | [**Crear → Proyectos** (Projects)](#projects-and-backups) |
| Check a pack, look up an ID or update the catalog | [**Revisar**, **IDs** or **Datos** in the workshop](#workshop-tools) |

## Install or update

You need Android 8 or later and an up-to-date Android System WebView. Download `BridgeMobile-2.7.54-beta7.apk` under **Assets** on the [Beta 7 release page](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta7).

**Upgrading from IMe’s Beta 4, 5 or 6?** Save open files and any events you want to keep. Beta 5 drafts last only for the current session. Tap **Crear → Proyectos → Guardar copia .brproject** (Save a project backup) and select a folder outside the app. Keep the current app installed and install Beta 7 over it.

Open Bridge Mobile and tap **Crear** in the top bar. The workshop uses the same light or dark theme as bridge. **Inicio rápido** (Quick start) links a behavior pack and a resource pack, with events enabled by default. For advanced options, open **Proyectos → Nuevo proyecto** (New project). New projects target Bedrock 1.26.70. Existing projects keep their target version.

## Your first ability

Make a **Gema lunar** (Moon Gem) that grants 30 seconds of night vision when the player presses Sneak while holding it. Holding a different item ends the event without granting the effect.

1. Open **Crear → Seguir un ejemplo · Gema lunar** (Follow an example) and tap **Crear proyecto** (Create project). If you already have a project open, use **Crear → Inicio rápido → Usar un ejemplo** (Use an example), choose a new name and tap **Crear proyecto**.
2. Customize the gem if you like. Tap **Revisar cambios** (Review changes) and then **Añadir al proyecto** (Add to project). Tap **Copiar comando** (Copy command) to get the gem later in Minecraft.
3. Tap **Crear habilidad para Gema lunar** (Create an ability for the Moon Gem). You will see three connected steps. **Cuando** (When) detects the button press, **Objeto en la mano** (Held item) checks for the gem and **Aplicar efecto** (Apply effect) gives the player night vision. To change the duration, tap the effect and confirm with **Listo** (Done).
4. Tap **Probar** (Test). Choose **Sí** (Yes) to try the path that applies the effect. Tap **Sí · Cambiar** (Change answer) and choose **No** to check the other path. Tap **Volver al editor** (Return to editor).
5. Tap **Revisar cambios → Añadir al proyecto**. If scripts need to be enabled, check the proposed changes and tap **Activar y añadir evento** (Enable scripts and add event).
6. Tap **Exportar .mcaddon** (Export add-on) and choose where to save the download. Open it in Minecraft and activate both packs in a test world with cheats enabled. Paste the copied command into chat, select the gem in your hotbar and press Sneak (**Agacharse**).

**Already have an item?** Open **Crear → Nodos → Visión nocturna** (Night vision). The example uses the last item you saved in the workshop, or an amethyst shard if you have none. Tap **Objeto en la mano**, find your item by name and tap **Listo**.

## Template library

Open **Crear → Plantillas**. You can browse before creating a project. Each card shows the minimum Bedrock version and required files. Open **Filtros** (Filters) to narrow the list by category, difficulty, minimum version or compatibility with your open project. The final review also checks the contents of your project files.

### Included templates

**Incluidas** (Included) contains 14 offline examples. Try **Anillo solar** (Solar Ring) to paint a texture, **Farol nocturno** (Night Lantern) to adjust light, **Cofre de viaje** (Travel Chest) to change ingredients or **Vigía de cobre** (Copper Watchman) to set a golem’s health.

For events, **Probar** lets you simulate the steps before generating any files. Tap **Usar plantilla** (Use template) to open a copy in the editor. If the name is taken, the workshop suggests a new one.

### Reuse an ability in another project

1. Save an item in your first project. Open **Plantillas → Habilidad con recarga** (Ability with a cooldown), select the item and set **Segundos de recarga** (Cooldown in seconds) to `12`.
2. Tap **Probar → Simular jugador** (Simulate player), choose **Sí** and tap **Activar de nuevo** (Activate again). Check the cooldown message. Tap **Esperar 12 s y activar** to skip ahead 12 seconds and activate the ability.
3. Tap **Volver al editor → Usar plantilla → Revisar cambios → Añadir al proyecto**. Choose **Guardar como plantilla** (Save as template), name the template, pick the settings you want to see when reusing it and tap **Guardar plantilla** (Save template). You can also start from an existing creation under **Mis plantillas → Guardar como plantilla**.
4. In a second project, add **Anillo solar** from the included templates. Open your saved ability under **Mis plantillas** (My templates). In **Objeto en la mano**, select the ring by name. The workshop keeps the connections and action sequences.
5. Tap **Usar plantilla** and review your changes before adding the copy. The saved template and the original creation each stay intact.

You can save up to **100 private templates per device**. They are separate from projects and `.brproject` backups. Export them individually before clearing app data or switching phones. **Eliminar** (Delete) asks for confirmation and removes only the selected copy.

### Share or import one template

Open a card in **Mis plantillas** and tap **Compartir plantilla** (Share template). Supply the author and license when prompted. Tap **Revisar contenido** (Review contents) and expand the full preview.

The file includes settings, text, credits, connections and any 16 × 16 artwork. The workshop replaces references to custom resources with generic names and leaves out drafts and other project resources. **Check your own text for private information before sharing.**

- To send a file yourself, tap **Exportar archivo** (Export file), choose a folder and share the resulting `.brtemplate.json`.
- To receive a file, open **Mis plantillas → Importar plantilla** (Import template), review the card and tap **Guardar en Mis plantillas** (Save to My templates). Choose replacements for any missing resources when using the template.

The importer accepts workshop data files up to **96 KiB**. It rejects external scripts, file paths and invalid connections.

### Community gallery

**Comunidad** (Community) starts with four examples by IMe. Try **Racha minera** (Mining Streak), **Pluma celeste** (Sky Feather), **Salto de luna** (Moon Jump) or **Mosaico de girasoles** (Sunflower Mosaic).

- **Guardar copia** (Save a copy) keeps the original in **Mis plantillas**. To save your own variation, apply the template to a creation, save it and choose **Guardar como plantilla**. Original credits carry over.
- **Actualizar galería** (Update gallery) checks the [public catalog](community.json) on GitHub. If the download or validation fails, the last available gallery stays usable. For an updated template you already saved, compare versions under **Revisar cambios**. Saving the new version keeps your earlier copy.
- To propose a template, open **Compartir plantilla → Revisar contenido → Proponer a la comunidad** (Submit to the community). Tap **Copiar plantilla** (Copy template), then **Abrir propuesta en GitHub** (Open proposal on GitHub). Paste the content and review it. Your proposal becomes public when you submit it on GitHub. A maintainer reviews submissions before adding them to the gallery.
- Use **Reportar o solicitar retirada** (Report or request removal) on a gallery card to flag a problem. Leave personal information out of public reports.

## Edit events

An event is a set of steps that runs when something happens in the game. Each step appears as a node on the canvas. **Guiado** (Guided) and **Nodos** (Nodes) edit the same event, so you can switch between the form and the canvas as you work.

- **Crear → Evento** (Event) opens a form with a sample welcome message.
- **Crear → Nodos → Nuevo evento** (New event) starts with a single node.
- Under **Nodos**, look in **Mis eventos** (My events) for saved events and **Borradores** (Drafts) for unfinished edits.

### Save your work

**Borrador local** (Local draft) means the steps and connections are saved on this device, even after you close the app. Each project has its own drafts. Undo history lasts for the current session.

- Tap **Listo** in each panel to apply your changes to the draft. If you press Back with pending edits, **Seguir editando** (Keep editing) takes you back to that panel. Closing the app before confirming can lose the text you just entered.
- To save to the project, tap **Revisar cambios**, read **Cómo funciona el evento** (How the event works) and choose **Añadir al proyecto** or **Guardar cambios** (Save changes). Only saved project changes appear in backups and exported add-ons.
- To remove a draft, tap **×** next to its name, then **Descartar** (Discard). The saved card and project files remain intact.
- If you see **Sin guardar** (Unsaved), the device may be out of space. Save the event to your project before closing. Before uninstalling or clearing app data, save every event, make a backup and check that the backup is outside the app’s folder.

### Use the node canvas

| Task | What to tap or drag |
| --- | --- |
| Change the trigger | Tap **Cuando**, or use **Cuando ocurra…** (When this happens) in Guided view. |
| Add a step | Tap **+** on a free output, find an action, condition or wait, then tap **Listo**. |
| Insert a step | Open the previous node and tap **Insertar** (Insert) on the relevant output. |
| Connect nodes | Tap the first node’s output and the second node’s input, or drag the wire. Each output can connect to one destination. Multiple branches can lead to the same step. |
| Find a step | Tap the magnifying glass and enter a number, name or detail such as `visión nocturna`. The canvas centers and highlights the step. |
| Connect distant steps | Tap an output, tap the magnifying glass and choose the destination from the list. You can also start from an input and pick an available output. |
| Duplicate an action | Tap the step and choose **Duplicar paso** (Duplicate step). The copy goes right after it. Duplicating a sequence call makes both steps use the same sequence. |
| Remove a connection | Tap a connected output and choose **Desconectar** (Disconnect) or **Quitar** (Remove). Another option is **Conexiones → Terminar aquí** (Connections → End here). |
| Move around | Drag the background to pan. Pinch to zoom. Drag a node to move it or tap **Ordenar** (Arrange) to lay out the steps from top to bottom. |
| Fix a mistake | Use **Deshacer** (Undo) or **Rehacer** (Redo). For a missing connection, tap **Revisar cambios** and use the button by the warning to pick an output or add the missing step. |
| Inspect generated code | Tap **Revisar cambios → Ver archivos** (View files). If only node positions changed, the workshop can save the card without changing the code. |

Tap **Buscar** (Search) on the shortcut bar or press **Ctrl+F** to search. **Ctrl+Z** undoes and **Ctrl+Y** redoes. **Ctrl+S** confirms the current panel or opens the review screen. You still need to confirm the save.

### Test an event before exporting

**Probar** walks through each step and adds up wait times instantly. Choose branches manually or use **Simular jugador** to test repeated activations with cooldowns, variables or tags.

1. Open **Nodos → Habilidad con recarga → Probar → Simular jugador**.
2. Choose **Sí** to indicate the player is holding the item. The first activation applies the effect.
3. Tap **Activar de nuevo**. The trace shows why the cooldown takes the **No** branch and displays a message.
4. Tap **Esperar 30 s y activar** (Wait 30 seconds and activate). Time advances instantly and the ability works again. Tap **Reiniciar** (Reset) for a fresh test.

The simulated player starts with zeroed variables, no tags and no active cooldowns. Changes last for that test only. The simulator runs locally without launching Minecraft or reading the player’s inventory. Export the add-on and try it in a world to check sounds, particles, effects and gameplay.

If you enter an unfamiliar ID manually, the workshop warns you before saving. Tap **Volver a editar** (Return to editing) or continue if the ID comes from another pack or a newer game version.

### Choose a template

Open **Crear → Nodos** to find these six event examples.

| Template | Default behavior |
| --- | --- |
| **Visión nocturna** (Night vision) | Press Sneak while holding the chosen item to gain night vision. |
| **Habilidad con recarga** (Ability with a cooldown) | Checks the held item and allows one activation per player every 30 seconds. Shows a message during the cooldown. |
| **Rescate** (Rescue) | Taking damage with six health points or fewer grants five seconds of regeneration. At higher health, the player sees a message. |
| **Premio al minar** (Mining reward) | Breaking stone grants five experience points. Save a custom block and tap **Crear evento al romper** (Create a block break event) to use it instead. |
| **Corazones** (Hearts) | Press Sneak to spawn a heart particle three times, one second apart. |
| **Bienvenida** (Welcome) | Greets the player with a message and sound when joining the world. Respawning skips the greeting. |

### Choose triggers and conditions

An event can start when a player joins the world, breaks a block, presses Sneak, interacts with a block, hits a mob or player, takes damage or uses an item.

**Al usar un objeto** (On item use) requires an actual use action, such as throwing a snowball. For a decorative gem, choose **Al pulsar Agacharse** (On Sneak press) and check **Objeto en la mano**.

A condition splits the path. **Sí** runs when the condition is true and **No** runs when it is false. Leave an output empty to end that path. **Tipo de bloque** (Block type) is available when breaking or interacting with a block. Interactions count the first valid activation, such as opening a chest.

You can also check health, nighttime, tags, whether the player is sneaking, a cooldown or a variable. **Cambiar variable** (Change variable) lets you set, add, subtract or multiply a value. Each player starts at zero. To share a value between events in the same project, give both events the same prefix and variable name.

### Reuse and repeat actions

To give players a reward on more than one branch, open **Añadir un paso** (Add a step) and tap **+ Crear secuencia** (Create sequence). Name it `Premio` (Reward), add **Dar experiencia** (Give experience) and **Reproducir sonido** (Play sound), then tap **Listo**.

Choose `Premio` under **Mis secuencias** (My sequences) on another branch of that event. Editing the sequence updates every use in the event. If you remove the last use, you can still retrieve the sequence from **Mis secuencias** or delete it under **Añadir un paso → Secuencias sin usar** (Unused sequences).

- **Esperar** (Wait) pauses the current path.
- **Tiempo de recarga** (Cooldown) limits how often an ability can run. The timer starts on the **Sí** branch. Leaving the world cancels the player’s waits and resets their cooldowns.
- **Repetir** (Repeat) runs a group of steps several times. Connect those steps to the **Repetir** output and let that branch end on its own. Connect the step that should run afterward to **Luego** (Then). The editor rejects cycles and nested repeats.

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

If you like your gem’s current texture, open **Crear → Receta** (Recipe), name your recipe, choose **Cambiar resultado → Gema lunar** (Change result → Moon Gem) and skip to step 4.

1. Open your saved gem under **Crear → Mis creaciones** (My creations). To start from scratch, use **Crear → Seguir un ejemplo · Gema lunar → Crear proyecto**.
2. Enable **Dibujar textura** (Draw texture) and choose a design. Tap a color and drag your finger across the picture. **Rellenar** (Fill) recolors a connected area of the same color. **Tomar color** (Pick color) samples a pixel. Use **Deshacer** or **Rehacer** to correct a stroke.
3. Tap **Revisar cambios**, then **Añadir al proyecto** or **Guardar cambios**. Choose **Crear receta para Gema lunar** (Create a recipe for the Moon Gem). The example places an amethyst shard in the center and an iron ingot directly above, below, to the left and to the right.
4. Tap **Cambiar ingrediente** (Change ingredient) and search for a material by name. Tap a square to place it. Tap the same square again with the same material selected to remove it. Choose **Con patrón** (Shaped) to require that arrangement, or **Sin patrón** (Shapeless) if only the ingredients and quantities matter.
5. Choose how many gems the recipe produces. Tap **Revisar cambios → Añadir al proyecto → Exportar .mcaddon**. Open the file in Minecraft, enable both packs in a new world and arrange the ingredients on a crafting table.

The drawing editor needs a resource pack and uses a **16 × 16** grid. **Importar PNG** (Import PNG) accepts square images up to 1,024 × 1,024 pixels and 4 MiB (shown as 4 MB), then resizes them to 16 × 16. Items can have transparent pixels. Blocks use one opaque texture on all six sides. When importing a block texture, the editor fills transparent areas with the selected color.

## Create a block from scratch

1. Tap **Crear → Inicio rápido**. Name the project `Moon Valley`. The workshop suggests a prefix so Minecraft can distinguish your files. You can change it under **Ajustes del proyecto (opcional)** (Optional project settings). Leave events enabled if you want to add gameplay rules.
2. Tap **Crear proyecto** to create a linked behavior pack and resource pack. Choose **Bloque** (Block).
3. Name it `Night Lantern` and set the light level to 12. Material previews approximate the colors you will see in Minecraft.
4. Tap **Revisar cambios**. Expand **Ver archivos** to inspect the files, go back to adjust the block or tap **Añadir al proyecto**. You can undo the save on the next screen before leaving the card.
5. Save any edits in bridge. Tap **Exportar .mcaddon**, choose a folder and open the resulting file in Minecraft. Enable both packs in a test world with cheats. Use the command shown when you saved the block. With the names and suggested prefix above, enter `/give @s moon_valley:night_lantern 1` in chat.

If you followed the [Spanish guide](LEEME.md#crea-un-bloque-desde-cero) and used `Valle lunar` and `Farol nocturno`, the command is `/give @s valle_lunar:farol_nocturno 1`.

Workshop exports keep the current pack versions. If you already imported that version into Minecraft, increase the version numbers in the manifests and keep dependency versions in sync, or use the advanced export options in bridge. Keep an editable `.brproject` backup alongside the playable `.mcaddon`.

## What you can create

| Workshop choice | Options |
| --- | --- |
| **Bloque** (Block) | 12 materials, light level, break time and a custom texture. Uses format 1.21.90. |
| **Objeto** (Item) | 12 appearances, enchantment glint, stack size and a custom texture. Uses format 1.21.90. |
| **Receta** (Recipe) | 42 Minecraft materials plus workshop items and blocks in **Mis creaciones**. The output quantity respects the item’s stack limit. |
| **Gólem** (Golem) | A small creature with six material choices, adjustable health and speed, a spawn egg and a walking animation. It uses a custom model, vanilla textures and the `en_US` fallback language. Spawn it with the egg or a command. |
| **Evento** (Event) | Send chat or action bar messages, grant experience or items, apply effects, play sounds, spawn particles, change variables and add or remove tags. |

Workshop templates require a target version of 1.21.130 or later. **Mis creaciones** lets you edit or duplicate the latest 100 saved cards per project. Save and close any open tabs for files you plan to update.

### Editor language

The bridge language selector includes Spanish and detects phones configured in Spanish. You can also tap **Crear → Datos → Usar bridge en español** (Use bridge in Spanish), save your changes, fully close the app and reopen it. Choose other editor languages in bridge settings. The Spanish translation covers all 729 strings in the original catalog. Extensions, remote content, compiler errors and some internal messages may keep their original language.

## Projects and backups

Bridge Mobile saves projects in private app storage, separate from your browser. Save and close open tabs before switching projects under **Proyectos**. Choose distinct project names to keep two versions.

| Goal | What to use |
| --- | --- |
| Keep an editable project | **Guardar copia .brproject** (Save backup) includes saved files and skips the `builds` folder. Beta 3 backups contained files only. Beta 4 added up to 100 workshop cards with artwork. Beta 5 added nodes, their positions and sequences. |
| Restore a project | **Abrir copia .brproject** (Open backup) restores compatible cards when their main file still matches the generated version. Importing older projects skips global settings and extensions. |
| Play in Minecraft | **Exportar .mcaddon** bundles both packs and the generated scripts for the game. Keep the `.brproject` backup for editable cards and nodes. |
| Move a reusable template | Use [**Compartir plantilla** (Share template)](#share-or-import-one-template) to export a separate `.brtemplate.json` file. |

## Android tools

**Atajos** (Shortcuts) sends **Ctrl+S**, **Ctrl+Z**, **Ctrl+Y**, **Ctrl+F** and **Esc** to the active control. **Ampliar** (Expand) hides the toolbar. Press Android’s Back button to bring it back. Use the Android file picker to open and save files. Transfers from the editor support up to 512 MiB, subject to available memory.

**Archivo** (File) opens a separate editor for one UTF-8 file up to 2 MiB. **Guardar** (Save) overwrites the selected file. **Guardar como** (Save as) creates a copy. The editor saves a private draft when you pause typing and when the app moves to the background. Choose **Guardar como** after recovering a draft. **JSON** checks syntax and allows comments. Minecraft schema validation is outside this check.

## Workshop tools

- **Revisar** (Review) inspects saved project manifests, UUIDs, versions, references between packs and the script entry point. Tap a file to open it. This check covers a subset of Minecraft’s rules.
- **Revisar → Comprobar compatibilidad** (Check compatibility) looks for certain obsolete block and item components, duplicate IDs and unreadable files. Check the file’s format version before acting on a warning. The check leaves your files unchanged.
- **IDs** searches by name across 3,448 entries in seven categories in the bundled catalog. An ID can appear in multiple categories. Tap an entry to copy it. Results reflect the installed catalog, regardless of your project’s target version.
- **Datos → Buscar actualización** (Data → Check for updates) checks the latest stable release of `Mojang/bedrock-samples`. When available, the app downloads seven JSON files, validates their categories and stores the new ID catalog locally. Use **Restaurar catálogo incluido** (Restore bundled catalog) to switch back. This update downloads only lookup data. Autocomplete, bundled templates and schemas ship with the APK. The [community gallery](#community-gallery) has a separate update button.

### Advanced project setup for scripts

When creating a project in the advanced editor, enable **Behavior Pack**, choose 1.26.70 and leave experimental **GameTest** disabled. Enable **Script API estable** (Stable Script API) to generate a JavaScript module, the `BP/scripts/main.js` entry point and dependencies on `@minecraft/server` 2.12.0 and `@minecraft/server-ui` 2.4.0. The older experimental workflow is separate. See [Script API autocomplete](script-update/SCRIPT-API.md) for the bundled versions.

## Compatibility and testing

Bridge Mobile runs a local copy of the [bridge. editor](https://editor.bridge-core.app) in Android System WebView. The Android layer uses Java. The workshop uses JavaScript and the internal APIs of bridge. Some extensions and remote services require internet access.

The base schemas cover versions through 1.26.20. Identifier suggestions include data from 1.26.70. Choosing a target version leaves the bridge compiler unchanged and cannot guarantee support for every component.

Automated tests cover editing in Chromium and script generation. Gallery update tests use simulated network responses. Testing on a physical Android phone and in Minecraft is still pending.

The workshop uses the official references for [blocks](https://learn.microsoft.com/minecraft/creator/reference/content/blockreference/examples/blockcomponents/blockcomponentslist), [items](https://learn.microsoft.com/minecraft/creator/reference/content/itemreference/examples/itemcomponentlist), [entities](https://learn.microsoft.com/minecraft/creator/documents/introductiontoaddentity) and [events](https://learn.microsoft.com/minecraft/creator/scriptapi/minecraft/server/worldafterevents).

For instructions on building the app and running tests, see the [build guide](BUILD.md).

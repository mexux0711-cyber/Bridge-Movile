# Bridge Mobile

**English** · [Español](README.es.md)

Build Minecraft Bedrock add-ons on Android. Draw an item, give it a crafting recipe, and connect it to an event without writing code. You can also open the generated files in the bridge editor.

**[Download the Beta 7 APK](https://github.com/mexux0711-cyber/Bridge-Movile/releases/download/v2.7.54-beta7/BridgeMobile-2.7.54-beta7.apk)** · [Release notes](https://github.com/mexux0711-cyber/Bridge-Movile/releases/tag/v2.7.54-beta7) · Android 8 or later with an up-to-date Android System WebView

[Creator guide](GUIDE.md) · [Roadmap](ROADMAP.md) · [Build and test](BUILD.md) · [Contributing](CONTRIBUTING.md) · [Credits](NOTICE.md) · [GPL v3](LICENSE)

Bridge Mobile is an independent Android adaptation of [bridge. v2.7.54](https://github.com/bridge-core/editor/tree/v2.7.54). The editor runs locally in Android System WebView. The file picker, export tools, and standalone text editor use native Android APIs.

<a id="contribuidores"></a>

## Contributors

- [**IMe**](https://github.com/mexux0711-cyber) · Creator and developer
- [**Hirxs**](https://github.com/Hirxs) · Developer

## Your first add-on

Make a Moon Gem that gives the player 30 seconds of night vision when they sneak while holding it. The workshop controls in Beta 7 are in Spanish. The steps below include the labels you will see on your phone.

1. Tap **Crear** (Create) → **Seguir un ejemplo · Gema lunar** (Moon Gem example) → **Crear proyecto** (Create project). If a project is already open, pick **Inicio rápido** (Quick start) → **Usar un ejemplo** (Use an example) and give the new project a unique name.
2. Draw a texture or import a square PNG if you like. Tap **Revisar cambios** (Review changes) → **Añadir al proyecto** (Add to project). Copy the command with **Copiar comando** so you can get the gem in Minecraft.
3. Tap **Crear habilidad para Gema lunar** (Create ability for Moon Gem). Three connected nodes define the trigger, the item check, and the effect.
4. Tap **Probar** (Test). Choose **Sí** (Yes) to see the effect, then switch to **No** to see what happens when the player holds a different item. The simulator runs locally without launching Minecraft.
5. Return to the editor, review the changes, and add the event to the project. Tap **Exportar .mcaddon** (Export). Open the file in Minecraft, enable both packs in a test world with cheats enabled, run the copied command, hold the gem, and sneak.

Prefer to start with a block? Choose **Crear → Inicio rápido**, name the project `Moon Valley`, and keep the suggested namespace. Create a **Bloque** (Block) called `Night Lantern`, set its light level to 12, review the files, and add it to the project. After exporting and enabling both packs, run `/give @s moon_valley:night_lantern 1`.

## What's new in Beta 7

Open **Crear → Plantillas** (Create → Templates). The [template library](GUIDE.md#template-library) lets you move an ability between projects without copying the entire add-on.

| Tab | What you can do |
| --- | --- |
| **Incluidas** (Included) | Browse 14 offline examples. Search by name or filter by category, difficulty, and Bedrock version. |
| **Mis plantillas** (My templates) | Save a private template, reuse it in another project, or share a single `.brtemplate.json` file. |
| **Comunidad** (Community) | Try four examples by IMe, check for updates, and save a separate copy. [Submit your own template](CONTRIBUTING.md#share-a-template) for review on GitHub. |

### Try a cooldown

1. Select **Habilidad con recarga** (Ability with a cooldown). Choose an item and an effect. Keep the default 30-second cooldown for this example.
2. Tap **Probar → Simular jugador → Sí** to simulate a player holding the item. Tap **Activar de nuevo** (Activate again) to see why the ability is still on cooldown. **Esperar 30 s y activar** (Wait 30 seconds and activate) advances the simulation immediately.
3. Return to the template and tap **Usar plantilla** (Use template). Review and save the event, then tap **Guardar como plantilla** (Save as template).
4. Open **Mis plantillas** in another project and select a different item, such as the Solar Ring (**Anillo solar**). The original project keeps its own item and settings.

## Workshop tools

| Editor | What you can customize |
| --- | --- |
| Item | Appearance, 16 × 16 pixel art, stack size, and enchantment glint |
| Block | Material, texture, light level, and breaking time |
| Recipe | Shaped or shapeless crafting, ingredients on a 3 × 3 grid, and output quantity |
| Golem | Six materials, health, movement speed, and walking animation |
| Event | Seven triggers, conditions, effects, messages, rewards, variables, delays, and loops |

Switch between **Guiado** (Guided) and **Nodos** (Nodes) to edit the same event. Search by step name or number, connect distant nodes, duplicate actions, and undo edits. The [six event examples](GUIDE.md#choose-a-template) include a mining reward and a low-health rescue.

**Revisar** (Review) checks manifests, UUIDs, dependencies, and some block and item compatibility issues. **IDs** searches 3,448 entries in the bundled catalog. **Datos** (Data) lets you refresh that catalog from Mojang's samples or switch the bridge editor to Spanish.

## Back up before updating

Save your files and finish any events you want to keep. Under **Proyectos** (Projects), choose **Guardar copia .brproject** and save the backup outside the app. Install Beta 7 over your previous public build from IMe without uninstalling it.

| File | Use it for |
| --- | --- |
| `.brproject` | Reopen an editable project with **Abrir copia .brproject**. Backups from Beta 4 onward include up to 100 workshop entries per project. Beta 5 added node layouts and sequences. |
| `.mcaddon` | Import the saved packs into Minecraft to play. |
| `.brtemplate.json` | Move one template between devices or share it with another creator. |

Event drafts stay on the device, grouped by project. Tap **Listo** (Done) to confirm panel edits, then review and save the event to include it in backups and exports. Export private templates separately before clearing app data or changing devices.

## Compatibility and testing

- The workshop and bundled templates work offline. Gallery updates, online services, and some extensions need an internet connection.
- New projects target Bedrock 1.26.70. Base schemas cover versions through 1.26.20, with additional IDs from 1.26.70. Some newer component rules may be missing.
- Visual templates require a target of 1.21.130 or later. The entity editor currently creates golems. Material icons are approximate previews.
- Events use stable `@minecraft/server` 2.12.0 and support up to 40 nodes. The editor includes [offline Script API types](script-update/SCRIPT-API.md) for supported stable 2.x versions of Server and Server UI.
- Automated tests cover generators, event simulation, workshop controls, migration, and exports in Chromium. Gallery tests use simulated network responses. Testing on a physical Android device and in Minecraft is still pending.

## Development

Read the [build requirements](BUILD.md) first. The initial setup downloads pinned dependencies and checks their integrity. Keep signing keys private and outside version control.

```bash
git clone https://github.com/mexux0711-cyber/Bridge-Movile.git
cd Bridge-Movile
python3 bootstrap.py
bash build.sh
```

We welcome [contributions](CONTRIBUTING.md), especially accessibility testing, small-screen feedback, translations, and Bedrock compatibility reports. See the [roadmap](ROADMAP.md) for outstanding checks.

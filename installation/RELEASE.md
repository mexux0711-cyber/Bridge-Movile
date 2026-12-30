# Superior Bridge for Android · 2.7.54-beta17

**Pre-release** · Universal APK · Android 8 or later · versionCode 18 · IMe and Hirxs

`SuperiorBridge-2.7.54-beta17.apk` · 16,734,232 bytes

SHA-256 `d9b346adbe1f8634b6c40be7a85e2dd39c6a8b446b9cb90caae1c2a926a8715c`

## Custom blocks

Use the block workshop to draw or import a texture, rotate a preview and inspect individual faces. Switch to advanced controls for materials, shapes, states, permutations and mining speeds. Review the files before saving.

- Blank, Basic, Ore and Custom Geometry use version-aware block presets. Existing files keep their own format until you choose to migrate.
- Project Diagnostics explains missing geometry or material components. It checks the terrain atlas and image before offering an opaque texture repair. A sound or texture entry in `blocks.json` alone cannot complete this pair.
- In block formats starting at 1.26.20, ambient occlusion is a number from 0 to 10. Review each proposed change from `true` to `1.0`. The editor leaves ambiguous values for you to decide.
- Review source and compiled blocks before deployment. Automatic synchronization pauses on blocking findings. Check the Content Log after testing in a separate world.
- Transfer a complete project to Windows Beta 1 r7 with a `.brproject` backup. Keep a separate copy before migration.

Install over a compatible official build. The Android identifier and signing certificate are unchanged. A current WebView is required to edit. The preview approximates geometry, textures and light. In a separate Minecraft for Windows 26.71 world, both repaired test blocks appeared in the creative inventory and passed command and placement checks using test textures. A third block drawn in the workshop, Luna Prism, retained its texture and displayed its name in the game. The original add-on, physical ARM devices and Android gameplay still require hands-on testing.

The [review installation matrix](https://github.com/mexux0711-cyber/Bridge-Movile/blob/v2.7.54-beta17/installation/BETA17-MATRIX.md) completed 144 historical updates across 16 emulator images. Ten opened the editor and six showed recovery with an outdated or missing WebView. The simulated Android 15 16 KB image required three retries. A separate API 37 test preserved the example project and Spanish through the update and reinstall, then saved a new block.

The [release matrix on main](https://github.com/mexux0711-cyber/Bridge-Movile/blob/main/installation/BETA17-RELEASE-MATRIX.md) passed on its first attempt.

**Known startup limitation** · In a [separate cold-start test](https://github.com/mexux0711-cyber/Bridge-Movile/blob/main/installation/BETA17-RELEASE-STARTUP.md), a freshly booted Android 16 emulator configured for 2 GB and simulated 16 KB pages closed the editor under memory pressure. On a fresh retry, Android closed WebView and the [recovery screen](https://github.com/mexux0711-cyber/Bridge-Movile/blob/main/evidence/blocks17/release-api36-recovery.png) appeared. Allow Android to finish starting, close memory-intensive apps and retry. Keep project data intact. Physical phones still require testing.

[Block guide](https://github.com/mexux0711-cyber/Bridge-Movile/blob/v2.7.54-beta17/quality/BLOCKS.md) · [Results and limits](https://github.com/mexux0711-cyber/Bridge-Movile/blob/v2.7.54-beta17/quality/BLOCK-RESULTS.md) · [Phone troubleshooting](https://github.com/mexux0711-cyber/Bridge-Movile/blob/main/installation/PHONE.md)

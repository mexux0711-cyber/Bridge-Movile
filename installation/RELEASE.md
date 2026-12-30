# Superior Bridge for Android · 2.7.54-beta20

**[Download the signed universal APK](https://github.com/mexux0711-cyber/Bridge-Movile/releases/download/v2.7.54-beta20/SuperiorBridge-2.7.54-beta20.apk)** · [Windows Beta 1 r14](https://github.com/mexux0711-cyber/Bridge-PC/releases/tag/v0.1.0-beta.1)

**Pre-release** · Universal APK · versionCode 25 · IMe and Hirxs

Install over the official app. Keep a project backup. This build retains `app.ime.bridgemobile`, the original certificate and local storage. Editing needs Android 8 or newer, a compatible WebView and at least 3 GB of physical RAM. We recommend 4 GB. Project recovery remains available below the memory threshold.

## Animate a character

[Illustrated guide](https://github.com/mexux0711-cyber/Bridge-Movile/blob/v2.7.54-beta20/v3/ANIMATION.md) · [Starter project](https://github.com/mexux0711-cyber/Bridge-Movile/raw/v2.7.54-beta20/examples/Brisa.brproject) · [Finished animation in an editable project](https://github.com/mexux0711-cyber/Bridge-Movile/raw/v2.7.54-beta20/examples/Brisa-Look.brproject)

In Entity Designer open **Animations**, choose **Make it look around** and create the animation. Select a bone on the model or in the tree. Set a resting key, turn the head at half a second and close the loop. Choose Idle or keep the clip unassigned. Review the file differences before saving.

- Edit rotation, position and scale using the model handles or numeric fields. Scrub in seconds, select and move groups of keys, copy poses and undo edits.
- Keep existing presets intact. Shared clips default to an independent copy. Review the destination and the other references before changing an original.
- A registration after a terminating guard or an earlier suspension no longer qualifies as a confirmed synchronous custom block registration. Uncertain paths are warnings.

## What we verified

- The [installation matrix](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52845143791) completed 256 upgrades across 16 emulator images. Ten opened the editor. Six with old or missing WebViews opened recovery. The signed app also passed [project retention](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52845143677) and [Entity Designer](https://github.com/mexux0711-cyber/Bridge-Movile/actions/runs/52845143792) checks.
- Four round trips between the packaged editors covered the guided animation and an imported clip. The block registration checks passed on both platforms.
- In Minecraft for Windows 26.71, Brisa followed a player holding an apple and returned to the idle head turn. Physical Android devices and Minecraft for Android remain untested.

## Limits

The viewport plays one clip in isolation. Effects, controller blending, custom clocks, expressions and unsupported interpolation may differ in Minecraft. Use code for protected tracks. The scene previews up to 16,384 keys. Clip editing has a 2 MiB file limit. An assignment without a safe driver may require controller work in code.

Based on bridge. v2. Original licenses and attributions apply.

## Package

`SuperiorBridge-2.7.54-beta20.apk` · 17,109,912 bytes

SHA-256 `4401f7116d5eb0c90d932287944225b539de4d48b9009b9458c5b879d40d5de6`

Certificate SHA-256 `2260a257037a121715295a7964a1ec986c4c5f9a0858c5d70dbba3b488ba9a4b`

# Superior Bridge for Android · 2.7.54-beta20.1

**[Download the signed APK](https://github.com/mexux0711-cyber/Bridge-Movile/releases/download/v2.7.54-beta20.1/SuperiorBridge-2.7.54-beta20.1.apk)** · [Windows Beta 1 r15](https://github.com/mexux0711-cyber/Bridge-PC/releases/tag/v0.1.0-beta.1)

**Pre-release** · Universal APK · versionCode 26 · IMe and Hirxs

Back up your projects and install over the official app. This update keeps the package ID `app.ime.bridgemobile`, the signing certificate and local data. Editing requires Android 8 or later, at least 3 GB of physical RAM and a compatible WebView. We recommend 4 GB. Project recovery remains available on lower-memory devices.

[Animation guide and key recovery](https://github.com/mexux0711-cyber/Bridge-Movile/blob/v2.7.54-beta20.1/v3/ANIMATION.md) · [Block placement guide](https://github.com/mexux0711-cyber/Bridge-Movile/blob/v2.7.54-beta20.1/quality/PLACEMENT.md) · [Installation help](https://github.com/mexux0711-cyber/Bridge-Movile/blob/main/installation/PHONE.md)

## Animation editing

- Step forward and backward without accumulating rounding errors. Keep off-grid timing and existing key labels. For a project with overlapping diamonds, use the nearby key selector in Pose to inspect exact times and values before editing. No keys are merged on import.
- Entity-relative rotation stays protected from the first edit. Compatible position and scale channels remain editable. Use code for the protected transform.
- Avoid playing the same animation twice through a motion state and a simultaneous overlay. Keep the old assignment, choose another clip or save without assigning it. Check external controllers in code when activation cannot be determined.

## Block placement

- Choose a fixed orientation, four directions or sixteen directions. Enable top and bottom variants independently. Keep native states for logic or link the model. The sample slab includes an eight-unit model and matching boxes.
- Stable sixteen-way rotation needs 1.26.40 or later. The visual rotation alone does not turn the boxes. Test directions and heights in preview without changing the saved state.
- Check placement rules in Diagnostics and export review. Inspect imported files before applying a change. Use the code editor for unsupported conditions.

The preview cannot simulate all custom expressions or controller combinations. Check the result in a test world. Based on bridge. v2. Original licenses and attributions apply.

## Compatibility

During review, one Android 15 emulator with WebView 124 and simulated 16 KiB pages closed during initial startup. The same signed APK passed a repeat test. This intermittent behavior remains under observation. No physical Android phone was used.

## Package

`SuperiorBridge-2.7.54-beta20.1.apk` · 17,134,560 bytes

SHA-256 `c08a2a046c39d50f43d5ec58294b84d658d5558c4f6fbc1d3cb5fe79f9571447`

Certificate SHA-256 `2260a257037a121715295a7964a1ec986c4c5f9a0858c5d70dbba3b488ba9a4b`

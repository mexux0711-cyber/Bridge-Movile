# Superior Bridge for Android · 2.7.54-beta16

**Universal APK** · Android 8 or later · versionCode 17 · IMe and Hirxs

`SuperiorBridge-2.7.54-beta16.apk` · 16,668,423 bytes

SHA-256 `5b5752274c5081f96c6a7d7f4ac3675bcc3e7943e931b1672460d8d80622683f`

## UI Designer

Open **Create → UI Designer**. Choose a HUD for the Resource Pack or start from a shop or settings form for the Behavior Pack. Select a control to change its properties. Switch to Preview to try the design before saving. Use the comparison to check which files and Script API dependencies will change.

- Drag, align, resize and anchor HUD elements. Work with pixel textures, UV crops, nine-slice guides, animations and supported Minecraft HUD bindings.
- Reorder form controls, connect values and configure guarded actions through the existing node editor. The shop checks the player's balance on the server.
- Open JSON UI, JavaScript or TypeScript locally. Imported callbacks are never executed in Preview. Advanced code can remain read-only in the visual editor.
- Exclude temporary Chromium `.crswap` files from Dash and Live Sync. Active writes stay in the project until the writer finishes.
- Transfer the complete project in a `.brproject` file to Windows Beta 1 r6. Keep an independent backup before testing this beta.

## Compatibility

The [installation matrix](https://github.com/mexux0711-cyber/Bridge-Movile/blob/main/installation/BETA16-RELEASE-MATRIX.md) covered 16 x86 and x86_64 emulator images and 128 in-place upgrades. Two interrupted jobs needed fresh guests. See the [first attempt](https://github.com/mexux0711-cyber/Bridge-Movile/blob/main/installation/BETA16-MAIN-FIRST.md) and the [second attempt](https://github.com/mexux0711-cyber/Bridge-Movile/blob/main/installation/BETA16-MAIN-SECOND.md). Ten images opened the editor and six with missing or old WebView providers opened recovery.

**Known startup limitations.** In a [separate test with simulated 16 KB pages](https://github.com/mexux0711-cyber/Bridge-Movile/blob/main/installation/BETA16-RELEASE-STARTUP.md), six of eight Beta 16 runs opened the editor on the first try. An Android 15 guest with WebView 124 had a native crash. On Android 16, the system stopped the renderer under memory pressure and the app showed recovery. Physical ARM phones, including the Galaxy A17 5G, remain unverified. [Test results and limits](https://github.com/mexux0711-cyber/Bridge-Movile/blob/main/quality/UI-RESULTS.md).

Install over a compatible official build. The Android identifier and certificate are unchanged. A current WebView is required for editing. A visual preview cannot verify the native Minecraft client, the order of installed packs or a world's permissions. Test in a separate world. Existing recovery tools, Project Diagnostics and Live Sync remain available.

[Beginner guide](https://github.com/mexux0711-cyber/Bridge-Movile/blob/main/quality/UI-DESIGNER.md) · [Five editable projects, add-ons and templates](https://github.com/mexux0711-cyber/Bridge-Movile/raw/refs/heads/main/examples/SuperiorBridge-UI-Designer-examples.zip) · [Screenshots](https://github.com/mexux0711-cyber/Bridge-Movile/tree/main/evidence/ui16) · [Phone troubleshooting](https://github.com/mexux0711-cyber/Bridge-Movile/blob/main/installation/PHONE.md)

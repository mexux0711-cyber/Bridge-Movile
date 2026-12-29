# Minecraft Live Sync on Android

## Choose a delivery method

1. Open an editable project. Tap the **↻** status button next to **Create**.
2. If the system file picker exposes the game's active `com.mojang` folder, choose that folder and grant read and write access. Check the UUIDs, versions, destination and preview before the first write.
3. If the folder is unavailable, use **Quick Deploy**. Enter the installed version when known. Check the generated versions and tap **Send to Minecraft**. If there is no compatible handler, save the generated `.mcaddon` and open it from Files.
4. Wait for Minecraft's own import message and verify the active packs inside a disposable test world. Returning to Superior Bridge provides no confirmation of import, activation or reload.

### Where direct access works

Minecraft's **Application** setting keeps the game data private. **External** usually places it under `Android/data/com.mojang.minecraftpe/files/games/com.mojang`. The older shared `games/com.mojang` folder can survive upgrades even when the game has stopped using it. Check the active storage location in Minecraft before selecting a folder. The editor can verify files in the chosen folder, but it cannot prove that the game uses it.

Android 11 and later restrict access to other apps' directories, including `Android/data`. Many phones therefore require Quick Deploy. Older systems, picker implementations and storage providers vary. Superior Bridge requests a system tree grant only for a folder selected by the user. It never asks for all-files access, storage permissions, root access or another app's private data. The folder must have the expected name, at least one pack or worlds directory, durable read/write permission and support for creating entries. A provider can still reject individual writes or renames. Reauthorize moved or revoked trees through the picker.

Minecraft distributes Android betas through the same Google Play package. The app checks only `com.mojang.minecraftpe`. It cannot reliably infer the player's beta enrolment or game version from that package name. Select the game version for reload advice. Windows has separate Preview detection.

## Storage boundaries

- The host attaches a private WebMessagePort to the app's exact top-level HTTPS page. The editor sees opaque target identifiers, relative paths, file content and manifest metadata. A page cannot supply a tree URI to the host. A single worker handles storage operations outside the UI thread.
- A tree grant can be shared by multiple linked projects. The editor requests release after disconnecting the last user of a target. Link settings and rollback data stay on the device.
- Scans examine global and development packs and look for world-specific copies under `minecraftWorlds/<world>/{behavior_packs,resource_packs}`. World databases, player data and activation settings remain untouched. A world-specific copy requires manual review in Minecraft.
- Only files in a pack under the four approved global or development pack roots can be changed. Names, path components and current SHA-256 values are checked. Reads for incremental detection batch up to 128 paths. Script and binary transfers use acknowledged chunks of at most 48 KiB before Base64 encoding.
- The shared project journal records before-images. Android additionally stages each replacement under a unique sibling name, verifies its digest and journals the two renames before moving the previous file. After an interruption, resolving the same grant attempts recovery. If files conflict, access fails or a provider returns an unexpected name, preserve the folder and inspect it before proceeding. The Storage Access Framework offers no transaction spanning the entire pack. A crash during staging can leave an inert `sb-sync-*.new` file. Empty directories are retained.
- Quick Deploy shares one app-cache archive through an unexported provider, via a temporary, read-only, package-specific `content:` URI. Files expire after one hour. The next deployment removes expired archives. The OS can evict cache files earlier.

## Checks

From the Android repository with Python, JDK 21 and Node.js 22 or later, run the following commands. The second requires the Android tools installed by the regular build.

```sh
python android-sync/check.py
python android-sync/check.py build/SuperiorBridge-2.7.54-beta14.apk
```

The JVM suite uses the actual path and replacement logic with an in-memory folder. It exercises interruption after each rename, permission failure, stale data, existing files, missing files, deletion and external edits. The Node suite connects the production JS adapter to a simulated message port. It exercises frame isolation, multiple chunks, file and manifest reads, queue ordering, conflicts, revocation and Quick Deploy handoff. The APK check inspects the compiled manifest, DEX classes and packaged adapter. These are host tests.

### Device verification still required

Use a disposable project and separate test packs.

- Test an upgrade from Beta 13 and check that the project, language and old links persist across reopening. Verify the compact button on phone and tablet in both orientations.
- Verify the picker on a device with a writable active game folder. Confirm read/write grants survive restart, test a second project sharing the same grant, then revoke access and reauthorize. Inspect handling of limited providers and removable media.
- On Android 11 or later with the folder hidden, check Quick Deploy with Minecraft installed, uninstalled, open and closed. Confirm the game's actual import result twice with rising BP/RP versions, matching dependencies and unchanged UUIDs. Check duplicate and newer installed versions.
- Stop the app during writes, reopen it, inspect recovery, change a target file externally, test a conflicting manifest and verify undo. Compare world contents before and after each test.
- Check the Android beta separately. Measure memory, battery use and timing on a large pack. Neither the host tests nor a successful intent establishes on-device compatibility.

## Sources

- [Minecraft file storage on Android](https://help.minecraft.net/hc/en-us/articles/4414144725389) and [Android external storage path](https://help.minecraft.net/hc/en-us/articles/26883028637965).
- [Android beta and Minecraft Preview](https://www.minecraft.net/en-us/article/java-or-bedrock-edition).
- [Android 11 storage restrictions](https://developer.android.com/about/versions/11/privacy/storage) and [tree selection and persistent permissions](https://developer.android.com/training/data-storage/shared/documents-files).
- [DocumentsContract rename semantics](https://developer.android.com/reference/android/provider/DocumentsContract#renameDocument(android.content.ContentResolver,android.net.Uri,java.lang.String)) and [WebView target origins](https://developer.android.com/reference/android/webkit/WebView#postWebMessage(android.webkit.WebMessage,android.net.Uri)).
- [Secure file sharing](https://developer.android.com/training/secure-file-sharing) and [targeted package queries](https://developer.android.com/training/package-visibility/declaring).

# External picker test

[Android external file selection](../../.github/workflows/android-picker.yml) runs when the candidate pin, test driver, provider fixture or workflow changes on the trusted review branch or main. It can also run manually from one of those refs. The [driver](../picker_test.py) requires a fresh, disposable GitHub-hosted emulator. It will refuse to run on a personal phone.

Brisa Lab is a separate test application. It has no network or storage permission. The workflow builds it with Android SDK 35 and a temporary test key unrelated to the editor. Only the three original files from [Brisa.brproject](../../examples/Brisa.brproject) are bundled. The provider is private and supports temporary read grants to the selected documents.

1. Create a blank entity, enter a name and open the mixed importer.
2. Choose Brisa Lab from the system chooser, cancel in the other app and reopen the selector.
3. Return a delayed pipe with unknown length, cancel in the progress dialog and start a fresh selection.
4. Return the model, animation and texture via ClipData. The first URI also appears in the result data. The URI paths hide the file names. Display names include a space and an accented character. The provider advertises generic binary, plain text and ZIP types and reports no sizes.
5. Check the gallery option on the PNG import panel and cancel. Inspect the proposed project files, save the entity and check its summon command.

The workflow retains screenshots, accessibility trees and a result log in the **android-picker** artifact. The signed editor digest appears in the completion record. The fixture digest can change on each run because the test key is disposable.

To check only the fixture build, run `python installation/picker-fixture/build.py` from the repository root with JAVA_HOME set to a JDK. Windows uses the Android tools already prepared by the editor build. Linux requires ANDROID_HOME, Android platform 35 and Build Tools 35.0.0. The test APK stays under `build/` and must never accompany a release.

This test covers one controlled provider and the actual Android picker on that emulator. It cannot establish compatibility with a specific third-party app, a manufacturer gallery, a physical SD card, USB storage or a cloud account. The slow stream is local. The test checks gallery availability in the panel without picking a real photo.

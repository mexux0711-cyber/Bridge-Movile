# Contributing to Bridge Mobile

You can help by testing the app on your phone, sharing a template, or reviewing code. Aim to make add-on creation easier for people who have never written JSON or JavaScript.

## Share a template

The [template library](GUIDE.md#template-library) lets you share a single creation while keeping the rest of your project private.

1. Open **Create → Templates → My templates**. Select a template and tap **Share template**.
2. Check the author, license, and credits. Tap **Review contents** and expand **Full template contents**. Check the text for private information and make sure you have permission to share all the writing, artwork, and adaptations.
3. Expand **Submit to the community**. Tap **Copy template**, then **Open submission on GitHub**.
4. Paste the template into the [GitHub issue](https://github.com/mexux0711-cyber/Bridge-Movile/issues/new). Explain how to test it and which version of Minecraft Bedrock you used. Leave your project files out of the issue.

**The issue becomes public when you submit it on GitHub.** A maintainer reviews each submission before adding it to the gallery.

To report a template or request its removal, open its details in **Community** and select **Report or request removal**. Include the template name, version, and reason. These reports are public too.

### Gallery review for maintainers

1. Verify the source, authorship, license, credits, description, and compatibility. Reject submissions that lack permission or contain private information, external file paths, or executable code. Import the template as data into a test project. Try its settings and inspect the generated files.
2. Add the validated entry to the `templates` array in [community.json](community.json). Give each new entry a unique, stable `id`. When changing an existing entry, keep its `id` and increment its `version`. Increment the gallery's `revision` for every update, including removals.
3. Check the limits of 100 entries, 96 KiB per template, and 1 MiB for the entire catalog. Run `node v3/template-store-test.cjs` and the [local test suite](BUILD.md). Verify that the last valid gallery stays available offline if an update fails.
4. Publish the approved revision on `main`. **Update gallery** fetches the catalog from that branch. Removing an entry leaves private copies on other devices intact.

## Improve a translation

The toolbar, standalone text editor and workshop share [v3/mobile.json](v3/mobile.json). Each Spanish source phrase is a lookup key. The values are the translations for English (`en`), Brazilian Portuguese (`pt`), French (`fr`), German (`de`), Russian (`ru`) and Simplified Chinese (`zh`).

1. Find the phrase and edit the value for your language. Keep the key unchanged unless you also update its uses in the source. For a new phrase, add all six translations. Check [v3/languages.json](v3/languages.json) for the mobile language assigned to each editor language.
2. Keep technical IDs, file extensions, commands and line breaks intact. Check how short phrases fit around numbers or names in the code. Translate only interface text and built-in examples. Leave user content and stored identifiers untouched.
3. Run `python3 bootstrap.py` to validate the catalogs and regenerate the bundled language files. Follow the [test setup](BUILD.md) and run `bash run-test beta8.py`. Edit the source catalogs directly and leave generated assets out of your pull request.
4. Try the [language picker](GUIDE.md#change-the-app-language) on a narrow screen. Verify that the translated buttons fit, the choice survives a restart and switching back to **Use system language** leaves your saved work intact.

The main bridge editor has a separate catalog. Use [v3/en.json](v3/en.json) for the key structure and [v3/labels.py](v3/labels.py) to locate the source for each language. Preserve placeholders such as `{{$1}}`.

## Report a bug

[Open an issue](https://github.com/mexux0711-cyber/Bridge-Movile/issues/new) with the versions of Bridge Mobile, Android, Android System WebView, and Minecraft you used. Describe the steps to reproduce the problem, what you expected, and what happened. If possible, attach a small example created for testing. Remove credentials, personal information, and private material from files and screenshots before sharing them.

## Propose a code change

1. Create a branch in your fork and focus on one change.
2. Edit the source files. If you add a Bedrock component, specify which version supports it and link to the relevant documentation.
3. Add a test and run the [local checks](BUILD.md). For interface changes, also check the layout at a screen width of 340 pixels.
4. Open a pull request explaining how the change helps creators, what you tested, and any known limitations.

Show users what will change before overwriting their files. Preserve access to earlier versions and offer a way to undo changes whenever possible.

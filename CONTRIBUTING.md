# Contributing to Bridge Mobile

You can help by testing the app on your phone, sharing a template, or reviewing code. Aim to make add-on creation easier for people who have never written JSON or JavaScript.

## Share a template

The [template library](GUIDE.md#template-library) lets you share a single creation while keeping the rest of your project private. Spanish labels in parentheses match the buttons in the app.

1. Open **Create → Templates → My templates** (**Crear → Plantillas → Mis plantillas**). Select a template and tap **Share template** (**Compartir plantilla**).
2. Check the author, license, and credits. Tap **Review content** (**Revisar contenido**) and expand **Full template contents** (**Contenido completo de la plantilla**). Check the text for private information and make sure you have permission to share all the writing, artwork, and adaptations.
3. Expand **Submit to the community** (**Proponer a la comunidad**). Tap **Copy template** (**Copiar plantilla**), then **Open proposal on GitHub** (**Abrir propuesta en GitHub**).
4. Paste the template into the [GitHub issue](https://github.com/mexux0711-cyber/Bridge-Movile/issues/new). Explain how to test it and which version of Minecraft Bedrock you used. Leave your project files out of the issue.

**The issue becomes public when you submit it on GitHub.** A maintainer reviews each submission before adding it to the gallery.

To report a template or request its removal, open its details in **Community** (**Comunidad**) and select **Report or request removal** (**Reportar o solicitar retirada**). Include the template name, version, and reason. These reports are public too.

### Gallery review for maintainers

1. Verify the source, authorship, license, credits, description, and compatibility. Reject submissions that lack permission or contain private information, external file paths, or executable code. Import the template as data into a test project. Try its settings and inspect the generated files.
2. Add the validated entry to the `templates` array in [community.json](community.json). Give each new entry a unique, stable `id`. When changing an existing entry, keep its `id` and increment its `version`. Increment the gallery's `revision` for every update, including removals.
3. Check the limits of 100 entries, 96 KiB per template, and 1 MiB for the entire catalog. Run `node v3/template-store-test.cjs` and the [local test suite](BUILD.md). Verify that the last valid gallery stays available offline if an update fails.
4. Publish the approved revision on `main`. **Update gallery** (**Actualizar galería**) fetches the catalog from that branch. Removing an entry leaves private copies on other devices intact.

## Report a bug

[Open an issue](https://github.com/mexux0711-cyber/Bridge-Movile/issues/new) with the versions of Bridge Mobile, Android, Android System WebView, and Minecraft you used. Describe the steps to reproduce the problem, what you expected, and what happened. If possible, attach a small example created for testing. Remove credentials, personal information, and private material from files and screenshots before sharing them.

## Propose a code change

1. Create a branch in your fork and focus on one change.
2. Edit the source files. If you add a Bedrock component, specify which version supports it and link to the relevant documentation.
3. Add a test and run the [local checks](BUILD.md). For interface changes, also check the layout at a screen width of 340 pixels.
4. Open a pull request explaining how the change helps creators, what you tested, and any known limitations.

Show users what will change before overwriting their files. Preserve access to earlier versions and offer a way to undo changes whenever possible.

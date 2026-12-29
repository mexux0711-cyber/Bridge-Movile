# Superior Bridge for Android · 2.7.54-beta15

**One universal APK** · Android 8.0 or later · versionCode 16

`SuperiorBridge-2.7.54-beta15.apk` · 16,511,777 bytes

SHA-256 `02ae1a7344576238cdbb385ed5641cd4fa44b9a8bdba18934efcc13542dd5df7`

## What's new

- If the editor cannot start, a native screen can show the WebView version, export a short diagnostic and retry startup. Open **Recovery** at the end of the top bar to use safe mode or export a saved project. A working WebView is needed for project backups.
- Reduced effects are optional and default on for low-RAM devices and phones reporting up to 3 GiB. The app can release the idle compiler cache in the background.
- Local development builds now install separately. Public updates retain the app ID, signing certificate, data location and project formats.
- New checks cover signed APK contents, fresh installs, historical updates, reinstalling and first launch. [Compatibility and limitations](https://github.com/mexux0711-cyber/Bridge-Movile/blob/main/installation/README.md)

## Updating safely

Save your work, back up your projects and export private templates first. Open the APK to update the existing installation. Keep Android security protections enabled. If installation fails, note the exact message and use [phone troubleshooting](https://github.com/mexux0711-cyber/Bridge-Movile/blob/main/installation/PHONE.md) or the [optional Windows checker](https://github.com/mexux0711-cyber/Bridge-PC/tree/bd8e6184788945dfe31ea5184812d67e999c571e/android-diagnostics).

An updated, compatible WebView is essential for editing. In 16 KB emulator stress tests we observed intermittent startup failures including low-memory kills. See the [stress test record](https://github.com/mexux0711-cyber/Bridge-Movile/blob/main/installation/MEMORY.md). The Galaxy A17 5G report is still under investigation. No result on a generic emulator establishes the cause on that phone.

## Español

Guarda tus proyectos y exporta tus plantillas privadas. Abre la APK para actualizar sobre la versión instalada. Si el editor no inicia, **Recuperación** permite consultar WebView, exportar un diagnóstico y abrir en modo seguro. Los teléfonos con poca memoria pueden reducir los efectos. [Guía si Android rechaza la instalación](https://github.com/mexux0711-cyber/Bridge-Movile/blob/main/installation/PHONE.es.md). La causa del fallo reportado en el Galaxy A17 5G sigue abierta.

Superior Bridge by IMe and hirxs, based on bridge. v2.7.54. GPL-3.0.

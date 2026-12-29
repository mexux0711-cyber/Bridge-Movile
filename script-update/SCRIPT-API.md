# Script API completions

[Project home](../README.md) · [Creator guide](../GUIDE.md) · [Build and test](../BUILD.md)

## How the editor chooses types

When you edit a `.ts` or `.js` file under `BP/scripts/`, bridge reads the dependency versions in `BP/manifest.json`. The editor ships with local declarations for the stable versions below.

| Package | Bundled versions |
| --- | --- |
| `@minecraft/server` | 2.0.0 through 2.12.0 |
| `@minecraft/server-ui` | 2.0.0 through 2.4.0 |
| `@minecraft/common` | 1.3.0, shared across versions |
| `@minecraft/vanilla-data` | 1.26.70, shared across versions |

Choose versions compatible with your game. Reopen the project after changing dependencies so the editor can load the matching types. Loading declarations leaves existing manifests untouched. For 1.x and experimental versions, bridge continues to use its remote definitions.

## Where the declarations come from

[sources.json](sources.json) lists the package versions, npm tarball URLs, npm integrity values and SHA-256 digests for the local declarations. [fetch.py](fetch.py) checks each [MIT-licensed Microsoft package](LICENSE-Minecraft.txt) against its SHA-512 integrity value before extracting the types.

For `@minecraft/vanilla-data`, the script combines the 12 declaration files re-exported by the package into a single file. It replaces `export declare` with `export` for use inside Monaco's ambient module. It checks the final SHA-256 digest of each declaration before packaging.

## Regenerate the data

For a normal build, run `python3 bootstrap.py` from the repository root. To download all pinned declarations again, run the fetch script from its directory.

```bash
(cd script-update && python3 fetch.py)
```

To test the patch separately, pass an existing bridge package archive and a distinct output path to [patch.py](patch.py). The output contains the updated type mappings, declarations, license and source list.

```bash
python3 script-update/patch.py input.zip output.zip
```

The bridge loader checks the ZIP size in bytes and caches data by version. For an APK build, rerun `python3 bootstrap.py` so [prepare.py](../changes/prepare.py) can rebuild `app/assets/packages.zip` and update the expected byte count and cache key in the compiled modules.

## Verify completions offline

Prepare the assets and install the [browser test requirements](../BUILD.md#browser-tests). Run this command from the repository root, substituting the path to your Chromium executable.

```bash
CHROME=/path/to/chromium bash script-update/test-offline.sh
```

The test serves a temporary, instrumented copy of the editor on the loopback interface. Playwright blocks requests outside the local test server. It creates a sample project, sets the Server and Server UI dependencies to 2.12.0 and 2.4.0 respectively, then loads types for `BP/scripts/main.ts`. The test checks that Monaco's TypeScript service suggests `sendMessage` for `world` and `button` for an `ActionFormData` instance.

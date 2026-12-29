# Beta 10 engineering record

[Build 11 verification](changes/SCRIPT-VERIFICATION.md) covers the in-place script import correction and compatibility checks. The original Beta 10 record follows.

The base is [v2.7.54-beta9](https://github.com/mexux0711-cyber/Bridge-Movile/commit/906e1b6f71522dbf7f197163abdf22ef24d28209). This update keeps app.ime.bridgemobile and requires the same release certificate.

## Scope and checkpoints

- [x] Check main, tag, editor inputs, the previous test baseline and signing requirements.
- [x] Cross-check the [Learn guide](https://learn.microsoft.com/minecraft/creator/documents/addons/custompacksettings), [Mojang packaging data](https://github.com/Mojang/bedrock-samples/tree/v1.26.70.3/metadata/json_schemas/client_server/packaging/3.0.0), [Molang forms](https://github.com/Mojang/bedrock-schemas/tree/v1.26.70.3/forms/molang), [stable API](https://learn.microsoft.com/minecraft/creator/scriptapi/minecraft/server/world) and [preview event](https://learn.microsoft.com/minecraft/creator/scriptapi/minecraft/server/packsettingchangeafterevent?view=minecraft-bedrock-experimental).
- [x] Check manifest routing and validation in both editors.
- [x] Exercise V2 migration, reversible writes, translations and interactive settings.
- [x] Verify node scripts, drafts, simulation and templates.
- [x] Check backup transfer, add-on export and previous releases' browser suites.
- [x] Build and verify the Android package. Physical tests and release require separate evidence.

Learn still labels manifest 3 as Preview in the reference. Its older tutorial predates multiselect. The [Bedrock 26.50 changelog](https://feedback.minecraft.net/hc/en-us/articles/48826825649933-Minecraft-Bedrock-Edition-26-50-Changelog-Wilderness-Bound) introduced multiselect and [26.60](https://feedback.minecraft.net/hc/en-us/articles/49852828563853-Minecraft-Bedrock-Edition-26-60-Changelog) added selection_text. Use the per-feature gates in app/assets/pack-rules.js. The bundled Server 2.12.0 declares world.getPackSettings(). PackSettingChangeAfterEvent remains pre-release. Keep existing dependencies and experiments unless the creator explicitly accepts a change.


## Verification on 2026-12-29

- Node.js 24.21 passed all 21 test scripts, including 39 manifest cases. The routing suite checked 34 schema families. Java 21 passed the 16 JsonCheck cases. Both JSON and tree editor tests covered V1, V2, V3 and future fallback. The old component counts of 42, 44 and 390 were preserved at 1.26.70.
- The browser tests used Microsoft Edge Chromium in mobile emulation on Windows. All ten earlier workshop, language, canvas and Script API checks passed on the final runs. The local server needed a larger request queue and two tests now wait for the requested node counts. No assertions were removed.
- The 320–390 logical pixel checks exercised light and dark themes, touch reordering, language files, private templates, gallery fixtures, node bindings, simulation and export. The generated scripts were checked with TypeScript against stable and preview declarations. Script behavior used test doubles.
- The older Beta 4–8 migration and Beta 8–9 transfer tests passed. The Beta 9 to Beta 10 profile test retained 17 pack files, four cards and the private template. A migrated .brproject restored the original V2 files on reversal. The .mcaddon included V3 settings and excluded the recovery file.
- A Node run over 500 validations of 50 multiselect controls with 20 options each averaged 0.59 ms. The heap measured 4.92 MB before and 5.06 MB after explicit collection. The browser ran 100 validations of 50 toggles in 3.7 ms with a 60.2 MB JS heap snapshot for the page. Measurements apply only to this test host.
- The Windows release build passed zipalign, package identity checks, and APK signature v2/v3 verification against the Beta 9 certificate. SHA-256 of the signed release file is `e87dd524f5025cc48be1e8526ceaed3baed6991fc378a366964cc2f4c827a304`.
- Pending hardware coverage includes a physical update, keyboard, rotation, file provider, live community refresh and gameplay in Bedrock. The [26.71 hotfix](https://feedback.minecraft.net/hc/en-us/articles/51139845580557-Minecraft-Bedrock-Edition-26-71-Hotfix-Changelog) uses the numeric fallback in the editor. The built-in project selector targets the reviewed 1.26.70 snapshot.

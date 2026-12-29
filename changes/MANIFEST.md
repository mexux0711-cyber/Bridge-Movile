# Manifest V3 and pack settings

## Where the rules live

The JSON declaration in [pack-rules.js](../app/assets/pack-rules.js) defines the supported controls, required and optional fields, limits, Molang queries, version thresholds and Script API versions accepted by the event editor. The **Review** tool uses the same rules through [validate.js](../app/assets/validate.js). These checks read the document without rewriting it.

[manifest.py](manifest.py) reads the declaration as JSON without executing JavaScript. During [preparation](prepare.py) it patches the existing Bedrock manifest URI after the component routing pass. Both the JSON worker and the tree editor resolve this URI for behavior and resource packs. Extension and preset manifests retain their separate schemas.

- The file's numeric `format_version` selects the schema. Versions 1 and 2 retain the original version vectors and UUID suggestions. The legacy branch also accepts SemVer strings.
- Version 3 uses string versions. The type of each setting selects its fields as the creator edits it. Separate branches also handle script modules and native module dependencies.
- Later integer formats keep V3 suggestions and the selector warns about unreviewed versions. The workshop skips semantic validation of newer manifest formats. A fallback cannot discover new properties.
- The JSON worker checks structural constraints. **Review** also checks references, duplicate setting IDs, default choices, slider bounds, and the minimum game version. It warns about unrecognized control types so future data can survive an edit.

## Reference versions

The [Microsoft guide](https://learn.microsoft.com/en-us/minecraft/creator/documents/addons/custompacksettings) and [manifest reference](https://learn.microsoft.com/en-us/minecraft/creator/reference/content/addonsreference/packmanifest) describe the early Preview rollout starting at 1.21.110. Use the [Microsoft sample](https://github.com/microsoft/minecraft-samples/tree/main/configurable_packs) to compare a pair of linked manifests. Assign authors through `metadata.authors` when needed by a Preview build. The game schema marks metadata as optional.

The reviewed baseline is [Mojang's 1.26.70.3 packaging schema](https://github.com/Mojang/bedrock-samples/tree/v1.26.70.3/metadata/json_schemas/client_server/packaging/3.0.0), cross-checked with [the corresponding editor forms](https://github.com/Mojang/bedrock-schemas/tree/v1.26.70.3/forms/packmanifest). The optional `settings` array takes 1–50 controls. Omit it when there are none. Choice controls take 2–20 options with distinct names. A label has display text. Each value-bearing control also needs the creator's namespaced ID.

| Type | Stored initial value | Resource pack query |
| --- | --- | --- |
| Label | None | None |
| Toggle | `default` boolean | `query.is_pack_setting_enabled('demo:power')` |
| Slider | `default` number with `min`, `max` and positive `step` | `query.get_pack_setting('demo:amount')` |
| Dropdown | `default` option name | `query.is_pack_setting_selected('demo:mode', 'fast')` |
| Multiselect | `defaults` list of option names, possibly empty | `query.is_pack_setting_selected('demo:colors', 'blue')` |

The [client-side Molang queries](https://github.com/Mojang/bedrock-schemas/tree/v1.26.70.3/forms/molang) date from 1.21.130. [Bedrock 1.26.50](https://learn.microsoft.com/en-us/minecraft/creator/documents/update1.26.50) added multiselect, including Molang membership checks. [Bedrock 1.26.60](https://www.minecraft.net/en-us/article/minecraft--bedrock-edition-26-60-changelog) added its optional `selection_text`. Resource pack settings are per player. Behavior pack settings are per world. Skin packs do not support these controls.

The [stable World reference](https://learn.microsoft.com/en-us/minecraft/creator/scriptapi/minecraft/server/world?view=minecraft-bedrock-stable#getpacksettings) and the [bundled declarations](../script-update/sources.json) establish read access through `world.getPackSettings()` from Server 2.8.0 and string array support from 2.10.0. The workshop generates events for its reviewed Server versions. The [change signal](https://learn.microsoft.com/en-us/minecraft/creator/scriptapi/minecraft/server/worldafterevents?view=minecraft-bedrock-experimental#packsettingchange) and [event payload](https://learn.microsoft.com/en-us/minecraft/creator/scriptapi/minecraft/server/packsettingchangeafterevent?view=minecraft-bedrock-experimental) remain pre-release. The API uses the singular name `world.afterEvents.packSettingChange`. The beta declarations reviewed for this feature are [2.13.0-beta for 1.26.71](https://www.npmjs.com/package/@minecraft/server/v/2.13.0-beta.1.26.71-stable) and [2.14.0-beta for 1.27.0 Preview](https://www.npmjs.com/package/@minecraft/server/v/2.14.0-beta.1.27.0-preview.22). A declaration alone cannot establish game compatibility.

## Extending and testing

1. Compare Mojang's packaging schema, editor forms, game release notes and the matching Script API declarations. Distinguish the game release that first accepted a control from the version that exposed its runtime API.
2. Update the shared declaration and semantic checks. Keep it valid JSON. Add any new property descriptions or value schemas in [manifest.py](manifest.py). Preserve the known legacy and future routes.
3. Review the visual editor, template allowlists, event generation, simulation, translations and reference checks. Include both valid and invalid documents, existing projects and the previous game version in regression tests.
4. Run the following from the repository root after the [build setup](../BUILD.md), including Playwright and Chromium for the last command.

```bash
node validator/test.cjs
node v3/rules-settings-test.cjs
python3 changes/prepare.py --multi
node changes/manifest-worker.cjs
node beta9.cjs
python3 changes/test_routing.py
python3 beta9.py --manifest
```

The worker test reads the packaged schema and exercises Monaco completions and diagnostics. The browser test opens actual manifest tabs in a disposable project and checks nested option fields in both packs alongside the Beta 9 regressions. Verify selection, persistence, script behavior, Molang and exported packs separately in Minecraft on a test device.

To measure the standalone validator, run `node --expose-gc v3/rules-settings-test.cjs --bench`. It warms up the validator, then checks 50 multiselect controls with 20 options each 500 times. The output includes mean elapsed time and Node heap usage after garbage collection before and after the run. Measure whole-app performance separately on the device.

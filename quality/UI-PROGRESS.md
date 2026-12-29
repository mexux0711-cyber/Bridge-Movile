# UI Designer review log

Android Beta 16 and Windows Beta 1 build r6 are being prepared for review. No release is authorized by this log.

## Shared design

- The launcher loads the designer on demand. Android and Windows vendor the same files and verify their hashes with `quality/shared.py`.
- The editable document contains a flat, ordered tree and stable references. The canvas uses free geometry for JSON UI and ordered rows for forms. The simulator has its own values.
- The two generators emit resource-pack JSON or behavior-pack modules. The designer stores editable metadata outside both packs. It ignores stale metadata if the generated source changed.
- Local revisions and a recovery draft are separate from the project write journal. Saving shows a file comparison. The app never evaluates imported scripts.
- User-facing text goes through the existing locale with a designer dictionary. No network service is required for editing.

## Work log

- Built and exercised the model, controls, anchors, texture region editor, timeline, flow actions, visual bindings, source view, simulator and review dialog. Added automated tests to the shared quality job.
- Reproduced and fixed initial canvas sizing, code pane clipping and a delayed focus callback. In isolated Edge profiles at 390×844 and 1440×900 the real workshop created a project, edited and reopened a HUD, spent 5 of 20 coins, changed a toggle and saved the shop and settings.
- Type and runtime checks use local declarations and a game API test double. The preview is approximate. The target release still requires in-game tests of native rendering, pack stacking and event delivery.
- Pending for the final check are packaged builds, exchange tests, a second review of screenshots and native platform checks. Keep these separate from source-only results.

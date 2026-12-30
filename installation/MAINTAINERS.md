# Android release checklist

[Build instructions](../BUILD.md) · [SDK review](SDK.md) · [Support guide](PHONE.md)

## Prepare the candidate

1. Retain each public APK's actual download URL, SHA-256, byte length, beta and versionCode in [public.json](public.json). Include both Beta 10 artifacts. Verify a historical file with `python installation/verify.py --mode history path.apk`. Preserve earlier releases. The local maximum alone is insufficient if the online list changed.
2. Increase the manifest version and code, update the Info translation in both repositories, and review SDK or component changes. Keep public signing material outside the checkout. Windows and Linux share [package.py](package.py) and [verify.py](verify.py). Build `--local` and `--release` separately. Only the release file signed with the original key can be a public update.
3. Verify that exact file, prepare [RELEASE.md](RELEASE.md) with the digest and exact length, then create a **draft** GitHub pre-release with a single APK. Use the private asset ID, code, size and digest to update [candidate.json](candidate.json). Keep full coverage and review the SDK image list with `sdkmanager --list --channel=3`. The `requiredEditor` list contains images with a usable WebView. Keep the legacy images to check the native fallback as well.
4. Refresh [audit.json](audit.json) from the JSON records emitted by the verifier. Review any differences against the prior artifact. With both candidate and development builds available run `python installation/test_verify.py`, `python installation/test_release.py`, `python android-sync/check.py SuperiorBridge-beta15.apk` and [the recovery tests](../android-recovery/README.md). Repeat editor upgrades, project transfer and portable Windows checks as described in [BUILD.md](../BUILD.md). Use the actual filenames for a later release.

## Verify the file picker

Run `python installation/import-unit/run.py`. Run the [external picker workflow](../.github/workflows/android-picker.yml) on the same signed candidate and commit as the matrix. The independent Brisa Lab provider runs only on the disposable emulator. Keep its test-only certificate separate and never package the fixture with the editor. Check the three cancellations, resource paths and saved entity. A browser FileList test cannot replace this workflow.

## Run the matrix

The [Android Package Manager workflow](../.github/workflows/android-install.yml) runs on changes to the candidate pin or manual dispatch. It only accepts the named repository on main or a trusted review branch. Update the branch allowlist when opening a new review cycle. Do not run the draft reader on a pull request or with unreviewed code. The job needs push-level access to **read** draft files. Checkout credentials are not persisted. The token is passed only to the pinned download step and no release keystore enters Actions.

Each device job gets its own ephemeral AVD. Never run these emulator scripts on a user's device. They remove their own test installations, exercise temporary storage and shut off network access inside the guest. The independent PC tool only reads device information. The job validates historical and candidate bytes before installation. GitHub runner failures, unsupported image names, system crashes and missing foreground evidence require investigation. Do not disable Android protections or ignore failed jobs to get a pass.

The job uploads only synthetic test evidence. [report.py](report.py) produces a compatibility report and fails for missing results, startup exits, incomplete upgrades, required editor failures or absent cross-platform checks. Download and extract all `android-*` artifacts into separate subfolders and run `python installation/report.py PATH report.md` to repeat locally. Keep the original failed result alongside a later successful run. Generic virtual devices do not cover vendor installers, work policies or ARM hardware.

### First launch and system startup

A newly provisioned 16 KB Google APIs image can exhaust memory during initial system startup. The installation matrix samples guest RAM and memory pressure for a fixed 120 seconds **before** installing anything on those images. A reading never selects or skips a trial. The initial process observation, launch checks, emulator RAM and editor requirements remain the same. If network routes disagree before and after sampling, offline use remains unconfirmed.

The [early startup probes](../.github/workflows/android-startup.yml) still install immediately after the standard boot checks. Run them to measure startup during provisioning and keep negative observations in [the memory report](MEMORY.md). Neither timing establishes a real device memory minimum.

## Approval and publication

No workflow publishes a release. After maintainer approval, integrate the reviewed sources into both main branches. Run the complete matrix, the [Android project update](../.github/workflows/android-project.yml), [external file selection](../.github/workflows/android-picker.yml), [Entity Designer](../.github/workflows/android-entity.yml) and shared quality checks at that exact main commit. Keep a clean checkout. With an ephemeral `GH_TOKEN` provided by the maintainer's credential manager, the default command is read-only.

```sh
python installation/release.py path/to/verified.apk DRAFT_ID MATRIX_RUN_ID
```

[release.py](release.py) compares the local release, published history, tested hash, draft asset, release notes, workflow commit, individual devices and report. The explicit `--publish-approved-sha256` option accepts the full approved digest only at the verified main head with an unused tag. Never enable this option in unattended tests. Manual publication in GitHub's web interface is outside the script's control. Recheck the public download and its hash after promotion. Keep secrets out of command arguments, logs and issue reports.

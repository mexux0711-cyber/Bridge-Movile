# Android startup recovery

Recovery runs **after Android installs the APK**. For a package installer error, use the [phone troubleshooting guide](../installation/PHONE.md). The Galaxy A17 5G report still needs a Package Manager result or reproduction on the affected setup.

## If the editor stops opening

1. Open **Recovery** at the end of the horizontal Android toolbar. Swipe the toolbar sideways if needed. A native panel also appears for startup errors and renderer loss.
2. Select **Check WebView** and note the provider, version and error code. Use your device's supported system or app update channel for WebView. Keep Superior Bridge's storage intact.
3. If a large project is still loading, close the panel to keep waiting. **Retry startup** restarts the editor. Save open files first. A restart discards unsaved changes.
4. **Start in safe mode** starts without automatically selecting the last project or restoring tabs. Reduced effects apply for this session. Use **Retry startup** to return to normal startup.
5. **Recover projects** lists accessible projects. Choose one and use the Android document picker to save its `.brproject` backup outside the app. A working WebView and readable project storage are required. Recovery copies saved files and workshop cards without selecting or compiling the project. Check your backup before making changes. This cannot restore unsaved edits or bypass denied access.
6. **Reset startup attempts only** removes the interrupted-start counter. It preserves the workspace, language, preferences and storage permissions. The **File** tool can still open user-selected text documents if the embedded editor is unavailable.

**Export diagnostics** writes a small local text file using the system document picker. It contains app version, Android API, WebView package and version when available, approximate RAM, app heap ceiling, rendering and startup flags, and a short status code. Review the file before sharing it. No project contents, paths, serial numbers, account details or full logs are requested. A missing provider and an obsolete or incompatible provider can have different causes. A package version alone cannot establish that rendering works.

## How startup is checked

- The app keeps the same HTTPS asset origin, WebView storage and project formats. No storage reset or silent reinstall is attempted.
- The readiness probe waits for the bundled editor module, app instance, project readiness (including the empty workspace), a laid-out application root and the workshop entry point. A [visual state callback](https://developer.android.com/reference/android/webkit/WebView#postVisualStateCallback(long,%20android.webkit.WebView.VisualStateCallback)) then enables the native Create button's accessibility suffix ` · Superior Bridge ✓`. A callback means the state is ready to draw. It cannot prove that every pixel rendered correctly.
- The foreground watchdog allows 90 seconds, or 110 seconds with reduced effects. Background time does not count. A timeout leaves the loaded WebView intact. The native recovery title has the accessibility description `Superior Bridge · Recovery`.
- `WEBVIEW_INIT` records the exception class during editor creation. `LOAD` and `EDITOR_ASSET` report loading errors. `EDITOR_START`, `EDITOR_PROBE` and `EDITOR_PORTS` identify initialization stages. `STARTUP_TIMEOUT` can also indicate a slow device. `INTERRUPTED_STARTS` indicates two uncleared attempts. The counter is best effort and clears on a normal pause or successful startup.
- `RENDERER_CRASH` and `RENDERER_KILLED` identify different process exits. Android may reclaim a renderer under memory pressure. The code [detaches and destroys the affected WebView](https://developer.android.com/develop/ui/views/layout/webapps/managing-webview) and offers an explicit retry. It never retries in a loop. The native screen cannot intercept a system kill of the entire app or a main thread blocked inside provider initialization.
- Safe mode changes three pinned startup hooks in memory on the asset I/O thread. It suppresses restoring the selected project, updating the remembered selection and reopening tabs. Normal startup reads the original module. The safe-mode transform rejects missing or repeated hooks and module sizes of 1 MiB or more. Retest the hooks after every upstream editor change.

## Memory and graphics

On Android 11 and later a recorded native failure during a pending start can trigger recovery on the next attempt. `PREVIOUS_NATIVE_CRASH` reports a process exit and does not identify the faulty library. `WEBVIEW_FEATURES` means that the page lacks Object.hasOwn or WebAssembly.

**Reduce effects and release idle cache in the background** is available in Recovery. The default uses [Android's low-RAM classification](https://developer.android.com/reference/android/app/ActivityManager#isLowRamDevice()) or at most 3 GiB reported physical RAM. A manual choice persists. The editor reduces animations, shadows, blur and smooth scrolling without changing the project or theme.

The host responds to [Android memory callbacks](https://developer.android.com/topic/performance/memory-management). Under pressure, or when the UI becomes hidden in reduced mode, it asks the existing Live Sync compiler to discard its idle worker and output cache. Active native transfers and busy workshop operations are guarded. The next build may need a full compile. Hardware acceleration remains enabled because [Chromium documents extra memory costs and missing features in software drawing](https://chromium.googlesource.com/chromium/src/+/HEAD/android_webview/docs/software_draw_deprecated.md). No RAM tier guarantees a specific maximum project size.

## Regression test

From the repository root, set `CHROME` to a local Chromium or Microsoft Edge executable and use Python with Playwright plus a JDK on PATH.

```sh
python android-recovery/check.py SuperiorBridge-beta15.apk
```

The test reads DEX markers and all 16 recovery labels, checks the Java RAM policy at 2, 3, 4, 6, 8 and 12 GiB, validates safe-mode hooks and runs the exact page scripts against the packaged assets in an isolated offline browser profile. It creates a project, reopens in safe mode, extracts a backup without activation, verifies UTF-8 and CRLF bytes, toggles effects, exercises the idle-cache request, checks ordinary restoration and tests detection of a missing editor module. The Android file picker boundary is simulated. Passing a directory of extracted assets instead skips package-specific checks.

These checks passed on the Beta 15 candidate with SHA-256 `02ae1a7344576238cdbb385ed5641cd4fa44b9a8bdba18934efcc13542dd5df7` using desktop Edge and the JVM. This test does not measure RAM on a phone or exercise Package Manager. Separately verify native startup, provider loss, renderer termination, permission loss, actual low-memory conditions and large projects on authorized Android devices or disposable emulators. Compare saved project contents and language after updates and recovery. Retain backups and avoid clearing user data.

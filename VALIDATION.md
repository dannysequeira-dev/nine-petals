# Initial foundation validation

## Passed in the available Linux workspace

- Node 24: dependency-free TypeScript build and JavaScript syntax validation.
- Node test runner: 9 checks covering the nine-template catalog, input validation, all nine mounts, interactive reveal actions, serialization of untrusted text, standalone export, and all nine studio editors in a lightweight DOM harness.
- Python 3.12: 8 checks covering all nine terminal experiences, selection/reveal behavior, safe ANSI handling, configuration, HTML export and no-overwrite behavior.
- Real Linux pseudo-terminal: selected the letter from the studio menu, personalized it, opened the envelope, and completed the session successfully.
- Verified the packaged HTML and configuration examples contain no remote script or stylesheet references.
- Approved branding included in assets; generic examples contain no real recipient names.

## Pending before a stable release

- Native Rust implementation: source, lockfile and unit tests supplied, but rustc/cargo were unavailable in the workspace. Native compilation and Rust tests must be run.
- Actual browser integration: Playwright was available but no executable Chromium installation was available. The browser launch failed before loading the interface. The full integration test is supplied, covering navigation, HTML export, offline requests, unsafe-text rendering and mobile overflow. DOM-harness tests do not replace real-browser validation or visual QA.
- Windows and macOS: the implementation uses portable Python/Rust and standard browser APIs, and the CI matrix is prepared, but it has not run because no remote repository was created. Do not claim those operating systems are certified until the matrix passes.
- TypeScript is stripped using the Node 24 experimental API; the current gate verifies generated JavaScript and behavior rather than a full TypeScript compiler type check.

## Handoff

No repository, remote, commits, tags or releases were created. The archive is intended for local review and the initial commit. The project version is 0.1.0, not a stable release.

## Windows validation — 2026-12-18

- Node.js: 9/9 passed.
- Python: 8/8 passed.
- Rust: 5/5 passed.
- Playwright Chromium: 1/1 passed.
- Interactive Python and native Rust execution verified.
- Offline web studio manually verified.

Total: 23/23 tests passed, zero failures.

Windows validation is complete for the checks above.
The earlier environment limitations no longer apply
to Windows. Linux native Rust and browser validation,
macOS validation, and the CI matrix remain pending.

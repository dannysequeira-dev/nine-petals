# Validation

## Local Windows verification

- Node.js: 9/9 passed.
- Python: 8/8 passed.
- Rust: 5/5 passed.
- Playwright Chromium: 1/1 passed.
- Interactive terminal and offline web studio verified.

Total: 23/23 automated tests passed.

## Local Linux verification

- Node.js: 9/9 passed.
- Python: 8/8 passed.
- Interactive pseudo-terminal session verified.

## GitHub Actions

Initial quality gate: run 50354460324.

- portable (windows-latest): success.
- portable (macos-latest): success.
- portable (ubuntu-latest): success.
- browser: success.

The browser CI runs on Linux. Local browser validation
was also completed on Windows.

## Release requirements

All four mandatory CI checks must pass on the release PR
and the final main commit before creating the release tag.

The TypeScript build uses Node.js native type stripping;
the current gate does not perform a full tsc type check.

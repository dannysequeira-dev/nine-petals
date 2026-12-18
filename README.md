<p align="center">
  <img src="assets/branding/logos/Nine_Petals_Approved_Artwork.png" alt="Nine Petals — nine blue petals around a golden cross" width="580">
</p>

# Nine Petals

**Inspired by grace. Written in code.**

Some developers are great at writing code. Some are great at expressing their feelings. Unfortunately, not all of us are great at both.

Nine Petals began as an inside joke, but somewhere along the way, it became something more.

It is a tribute to the kid sitting behind a computer, spending hours programming, learning to say through code what words could not. To those who have written more lines of code than love letters; who turn feelings into animations, flowers into algorithms, and ordinary terminals into something beautiful.

We build software for the world. Nine Petals is our way of sharing a little piece of that world with the people we love.

Not everything we build needs to scale to millions of users or generate revenue. Sometimes, making someone smile is enough.

*Let all that you do be done in love.* — 1 Corinthians 16:14

## Start here — terminal first

Nine Petals is a collection of nine small, personal, **offline** experiences. The terminal is our primary interface: retro ASCII artwork, typewriter effects, a small hacker-inspired console, and interactive reveals. No actual intrusion or simulated unauthorized access.

Requires **Python 3.10+**. No external Python dependencies.

```bash
# Linux / macOS
python3 petal.py

# Windows (PowerShell, if the Python launcher is installed)
py -3 petal.py
```

Or use `python petal.py` when your installation exposes Python 3 as `python`.

Select one of nine petals; personalize the greeting, message, and other fields; then play it in the terminal. The studio does not persist anything unless you explicitly choose to save a configuration.

```text
  N I N E   P E T A L S
  inspired by grace. written in code.
  -----------------------------------

  [01] Lucky to Know You
  [02] Unwritten Letter
  [03] A Flower for You
  [04] Hello, Beautiful
  [05] Somewhere Among the Stars
  [06] Coffee With You
  [07] A Moment to Keep
  [08] A Little Light
  [09] Nine Reasons
  [00] Exit
```

### Run one directly

```bash
python3 petal.py play --experience letter
python3 petal.py play --experience reasons --no-animation
python3 petal.py list
```

### Create a personalized gift file

```bash
python3 petal.py new letter --output private/my-letter.local.json
# Edit the JSON locally in your favorite editor (multiline messages are supported).
python3 petal.py play private/my-letter.local.json
```

For noninteractive output, use `--non-interactive`. For low-motion/plain output, use `--no-animation --no-color` (also recognizes `NO_ANIMATION` and `NO_COLOR`). Redirected output is automatically plain and reveals all messages.

To dedicate a gift, give the recipient the source repository and an expressly shared JSON file, or create a standalone HTML gift. No tracking, online identifiers or recipient analytics.

## The nine petals

| Experience | Terminal | Optional browser experience |
| --- | --- | --- |
| 01 · Lucky to Know You | ASCII sunlight and a typed message | Animated greeting |
| 02 · Unwritten Letter | Open an ASCII envelope and reveal the letter | Open and type the letter |
| 03 · A Flower for You | A growing ASCII bouquet, three flower styles | Animated sunflower, blue rose or tulip |
| 04 · Hello, Beautiful | Hacker-inspired terminal sequence, also available in Rust | Interactive terminal window |
| 05 · Somewhere Among the Stars | Select six stars and reveal six messages | Interactive constellation |
| 06 · Coffee With You | ASCII coffee and a pressure-free invitation | Animated cup and steam |
| 07 · A Moment to Keep | ASCII photo frame and memory caption | Display an optional uploaded photo locally |
| 08 · A Little Light | Light an ASCII candle, reveal encouragement | Animated candle and message |
| 09 · Nine Reasons | Discover nine numbered petals | Interactive nine-petal illustration |

The project intentionally does not force a visual photograph into a legacy terminal. If an image is embedded in a memory configuration, the terminal shows its caption and directs you to the optional HTML export.

## Native Rust terminal

A tiny dependency-free Rust implementation of **Hello, Beautiful**. Rust provides the independent native terminal experience; the Python studio provides the whole collection. No Node.js is required to run either terminal experience.

```bash
cargo run --manifest-path cli/rust/Cargo.toml -- --to "Someone special" --message "It is a pleasure to know you."
cargo run --manifest-path cli/rust/Cargo.toml -- --message-file private/message.txt --no-animation
```

Rust 1.70+ is required. Use `--help`, `--no-color` and `--no-animation` as needed. For a private message prefer a local file over putting the message in shell history.

## Optional visual studio and standalone gifts

For visual experiences (a real photo, blooming flowers, an envelope animation), open the packaged **`dist/index.html`** locally, or build it from source:

```bash
npm run build
```

Requires **Node.js 24+** for the build. It uses Node's native TypeScript type-stripping API (currently experimental) and no npm packages. The resulting studio is a self-contained HTML file; it does not require a server, browser extensions or a network connection.

Personalize any experience, preview it, and **Download HTML** to hand someone a self-contained gift. Uploading an image uses a local file reader; the photo is embedded in the output and never sent to a service.

You can also generate the same standalone experience from the command line:

```bash
npm run build
python3 petal.py render private/my-letter.local.json --output private/my-letter.html
```

The output HTML contains the message you entered and any embedded photo. Only share it with people you actually intend to share it with. Configurations are never uploaded or automatically published.

## Project layout

```text
assets/branding/      Approved artwork, icons, brand guide and design tokens
cli/python/           Terminal studio and offline HTML generator
cli/rust/             Native Hello, Beautiful CLI
examples/             Nine generic, non-personal JSON configurations
src/                  TypeScript runtime, visual studio and styles
tools/                Dependency-free build and local quality gate
tests/                Runtime, terminal, generator and browser checks
dist/                 Generated standalone studio and runtime (prebuilt in the handoff archive)
```

## Quality checks

```bash
npm run check
cargo test --locked --manifest-path cli/rust/Cargo.toml
```

For actual browser testing (optional tooling; not needed to use the product):

```bash
npm install --no-save --package-lock=false playwright@1.62.1
npx playwright install chromium
npm run test:browser
```

If using a system Chromium executable, set `NINE_PETALS_CHROMIUM` to its absolute path. The CI workflow is prepared to validate the Node, Python and native Rust checks on Windows, macOS and Linux, and run Chromium integration tests on Linux.

### Current development status

This is an initial repository-ready foundation, not a released stable version. The nine Python terminal experiences, the optional TypeScript visual studio, and a Rust CLI source implementation are included. Windows validation passed all 23 tests. Linux Node/Python checks also passed. Full Linux and macOS validation remains pending. See `VALIDATION.md`.

## Privacy and care

We build expressive software, not persuasion tools. No trackers, no account creation, no analytics, no external services. A gift is an invitation, never an obligation. Do not share private dedications, photos, contact details or personal messages in public issues or example configurations. The generic examples use no real recipient names.

Personal files belong in `private/` or a `*.local.json` file, both ignored by Git. Review staged changes explicitly before publishing.

Nine petals recall the qualities of the fruit of the Spirit (Galatians 5:22–23). The cross remains at the center of the identity.

## Contributing and licensing

See [CONTRIBUTING.md](CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md). Source code is proposed under the [MIT license](LICENSE). The included brand artwork was created for Nine Petals; preserve its approved identity.

Designed with love, guided by faith, and written in code.


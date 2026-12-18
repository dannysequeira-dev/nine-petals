# Contributing

Nine Petals favors small, portable experiences that make someone's day brighter.

- Keep the nine experience IDs stable. Use generic example messages, never real recipients or private dedications.
- Make terminal interactions the primary experience where possible. Provide plain, non-interactive and reduced-motion variants.
- Use the standard library and avoid unnecessary dependencies; do not add telemetry, networking, storage of personal information or invitations that require an answer.
- Add a test for interactive changes and run `npm run check` and the Rust tests before opening a pull request.
- Test on the target operating systems; do not claim support solely because the CI configuration exists.
- For visual changes, run the optional browser test and inspect small and large screens.
- Keep the approved artwork and nine-petal visual identity intact.
- Do not add scripts that execute arbitrary commands from a dedication. Treat every recipient-provided field as text.
- Be thoughtful: code should help someone express affection respectfully, never guilt or pressure a recipient.

Thanks for sharing a little piece of your world.

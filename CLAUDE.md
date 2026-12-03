# Notes for Claude

- Read `CONTRIBUTING.md` first. Its writing, security and accessibility rules apply to every change.
- Use the `modern-web-guidance` skill before writing any HTML, CSS or client-side JavaScript, and list the guides used in the pull request.
- Work one phase per pull request (`phase-N-short-name`); do not start a phase until the previous one is merged.
- SvelteKit 3: config lives in `vite.config.ts`; use `$app/state` (not `$app/stores`); build links with `resolve()` from `$app/paths` or `pageHref()` from `#lib/paths.ts`; imports from `#lib/...` include the file extension.
- The Content Security Policy is set in `vite.config.ts`. Inline style attributes and inline scripts are blocked; do not add `unsafe-inline`. Trusted Types are required: a new HTML or script URL sink needs a named policy listed in `trusted-types`.
- Never commit a phone number, email address or the resume PDF.
- All data under `data/` is simulated and comes from the lab notebooks.
- Keep `build.cssTarget` in `vite.config.ts` at browsers with native `light-dark()`; a lower target makes the CSS minifier rewrite it and breaks the saved theme choice.
- Components live in `src/lib/components/` (`shell/`, `ui/`, `charts/`, `illustrations/`). Show every new component and its states on `/styleguide/`.
- Never use `style=` or `style:` in markup. Set custom properties from script with `element.style.setProperty()` (see `Slider.svelte`).

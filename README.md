# Effect Website - Landing Page

## Website design system

Start with [DESIGN.md](DESIGN.md) when updating a page or building a new one. Run `bun run dev` and open [the live styleguide](http://localhost:4321/styleguide) to compare components in both themes. The guide and [CSS tokens](src/styles/effect-tokens.css) are also downloadable from that page. Keep shared values, examples, and usage guidance together when changing a pattern.

Use **Download kit** on the guide to get the standalone starter and references. The starter expects the extracted directory structure. For a local source preview, build the site and extract `dist/styleguide/effect-design-system.zip`. Merge [agent guidance](design-system/AGENTS.md) into existing instructions and use the [review template](design-system/REVIEW.md) for handoff.

Edit [the catalog](src/components/landing/design-system/catalog.ts) to update the explorer and generated component reference together. Add the working example in `Explorer.tsx` and run `bunx vitest run tests/design-system.test.ts`, `bun run check` and `bun run build`.

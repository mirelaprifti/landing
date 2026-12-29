# Website design instructions

Merge these instructions into the host repository’s contributor guidance. Retain its framework, package manager, commands and deployment conventions.

## Before editing

- Read DESIGN.md. Identify the visitor’s task, nearest sibling page, shared shell, components, tokens and data sources. Check COMPONENTS.md for the prototype equivalents. Resolve imports against this repository.
- Preserve canonical URLs, deep links, search parameters, metadata, analytics, keyboard behavior and real content. Flag conflicts with existing behavior.
- Reuse shared layout and theme roles. Scope unique artwork to its page. Explain any missing pattern before introducing a shared API.

## While building

- Start with one h1 and one primary decision. Match adjacent gutters and rules. Let text wrap, reserve media space and move rails into the reading flow when space runs out.
- Use semantic elements and accessible names. Keep focus visible. Support keyboard, reduced motion and both themes. Make state changes understandable without motion or color.
- Handle absent data, loading, empty results, recovery and success. Keep entered values after recoverable errors. Use the same metadata component on listing and detail pages.
- Preserve the host’s content and asset licensing. Never publish demo data, invented product claims or placeholder links.
- Update shared examples, tests and guidance with reusable changes. Keep token definitions in the stylesheet.

## Before handoff

Run the repository’s checks and production build. Use REVIEW.md to compare an affected and adjacent page. Report changed files, behavior, screenshots, exceptions and untested items. Distinguish automated results from human review.

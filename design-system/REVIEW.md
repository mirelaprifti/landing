# Website review and maintenance

Copy the relevant sections into a pull request. Mark each check passed, failed, untested or inapplicable. Attach evidence and explain any skipped checks.

## Change summary

- Reader and task —
- Before and after URLs, including a sibling page —
- Shared component or token reused, extended or introduced —
- Impact on existing pages, content and integrations —
- Design reviewer, engineering reviewer and owner —

## Evidence

| View | Light | Dark | Stress case |
| --- | --- | --- | --- |
| 320 and 390 | | | Long heading, translated controls, open navigation |
| 768 and 1024 | | | Sidebar collapse, wrap, focus order |
| 1440 | | | Rail alignment, reading width, image quality |
| Breakpoint ±1px | | | No missing content or duplicate controls |

- [ ] Compare hierarchy, margins, line lengths and image crops against the sibling. Check missing art, long names and multiple authors.
- [ ] Follow the primary task by keyboard. Check skip link, focus ring, Escape, return focus and Back. Test zoom at 200% and reflow at 320 CSS pixels.
- [ ] Record browser and assistive technology. Check names, heading structure, error announcements, result updates and modal boundaries with a screen reader.
- [ ] Check contrast for each state, forced colors, captions, text alternatives and reduced motion. Attach automated scan results separately.
- [ ] Simulate slow data, zero results, rejection, retry and success. Verify entered values survive and repeated actions do not duplicate requests.
- [ ] Check production routes under the configured base, metadata, links and downloads. Compare script weight and layout shifts with the previous page.
- [ ] List checks run, unresolved risks and follow-up owners.

## Decision record

Keep single-page treatments local. For a reusable change, document the concrete use cases, closest existing pattern and why it falls short. Have design review hierarchy and behavior, and engineering review semantics, API compatibility and migration. Resolve regressions before promoting a pattern.

| Decision | Owner | Status | Affected pages | Replacement | Review date |
| --- | --- | --- | --- | --- | --- |
| | | Proposed | | | |

Use Proposed while testing, Supported after review and Deprecated once a replacement exists. For an exception, name its scope and removal condition. Publish the change with its examples, tests and guidance. List callers, migrate in batches, verify each and remove the old API after the last caller moves. For rollback, retain the previous implementation until migration checks pass.

## Release notes

- **v2** adds motion tokens, a component catalog, interaction examples, a standalone starter, agent instructions and review templates. Existing v1 token names remain available. Refresh the stylesheet before adopting the new motion examples.
- **v1** establishes the website foundations, page recipes and light and dark tokens.

For future releases record date, owner, affected patterns, breaking changes, migration examples, test evidence and links to the decision and implementation.

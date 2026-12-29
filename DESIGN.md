# Effect website design system

Use this guide for new pages and when updating existing pages. Its purpose is to make the homepage, marketing pages, blog, documentation, and developer tools feel like parts of one site. Examples use the prototype’s component names. Keep the original application’s routing, content, and framework.

**Start with the reader’s task.** A visitor should be able to identify the page, the most important thing on it, and the next step from the first screen. Put the proof or example close to the claim. Use type, spacing, and thin rules to separate sections. Give one element visual priority at a time.

## Adopt this in the original project

1. Save this file at the project root and copy [effect-tokens.css](src/styles/effect-tokens.css) to the shared styles directory. Import the CSS once, after the reset and before component styles. It contains variables, so existing markup can migrate in stages.
2. Check for collisions with existing variables, especially `--secondary`, `--surface`, and `--rule`. If they already mean something else, map the values to the original system’s names or scope the root declarations to a website wrapper. Keep a single owner for each value.
3. Load variable Inter and JetBrains Mono. Apply the saved or system theme before first paint. The prototype uses `html.dark`. If the host uses a data attribute, change both the root and descendant dark selectors together.
4. Use `.ef-market` on a marketing or blog wrapper and `.ef-home` on the homepage. They supply local ink, panel, gutter, and spacing values. Docs and the playground keep their own navigation and pane layouts.
5. Migrate the shared navigation, footer, links, and buttons first. Then port one representative page from each family. Compare both themes at the same viewport widths before rolling a pattern across the site. Keep URLs, deep links, search, analytics, and metadata intact.

### A starting layout

The token file supplies values only. This example shows how to consume them without React, Astro, or Tailwind. Put the frame inside a full-width section so the divider can run to the edges.

```html
<main class="ef-market" id="main-content" tabindex="-1">
  <section class="band" aria-labelledby="support">
    <div class="frame split">
      <h2 id="support">Long-term support</h2>
      <p>See which releases receive security updates.</p>
    </div>
  </section>
</main>
```

```css
.ef-market {
  color: var(--ef-ink);
  background: var(--page-fade);
  font-family: var(--typeface);
  font-feature-settings: "cv11", "ss01";
}
.band { border-block-start: 1px solid var(--rule); }
.frame {
  box-sizing: border-box;
  max-width: var(--ef-frame);
  margin-inline: auto;
  padding: var(--section-space) var(--page-gutter);
}
.split {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
  gap: clamp(24px, 6vw, 88px);
}
.split > * { margin: 0; }
.split p { color: var(--secondary); line-height: 1.55; }
.split h2 {
  font-size: var(--ef-section-size);
  font-weight: 570;
  line-height: 1.15;
  letter-spacing: -.039em;
  text-wrap: balance;
}
.ef-market :focus-visible {
  outline: var(--ef-focus-width) solid var(--accent-ink);
  outline-offset: var(--ef-focus-offset);
}
@media (max-width: 740px) {
  .split { grid-template-columns: minmax(0, 1fr); gap: 28px; }
}
```

## Choosing a page pattern

| Page | First screen | Continue with |
| --- | --- | --- |
| Homepage | A specific promise, one primary action, and a technical illustration | Customer logos, a working example, and production stories. Keep the supporting proof quieter than the headline. |
| Marketing or enterprise | Short label, headline, one paragraph, primary action, optional secondary link | Repeated sections on the same grid. Align the support timeline with the FAQ’s right edge and left edge. |
| Blog index | Blog title, search, RSS, one featured article | Separate spaces for Module of the Week and This Week in Effect, then a continuous archive with topics on the right. |
| Article | Breadcrumb and share action, headline, summary, byline | Reading column and a right-hand table of contents. Place related articles after the body. |
| Documentation | Version, location, task title, and the shortest useful explanation | Persistent hierarchy on the left, article in the center, local outline on the right when space permits. |
| Playground | Title, version, and project actions | File tree, source pane, and output. Keep code, errors, and execution state more prominent than the surrounding controls. |

### Layout and rhythm

- Center the shared frame at **73.75rem** (1180px at the default root size). Include gutters inside that width. Use `--page-gutter` once per side, from 18 to 40px. Keep the desktop rails, page titles, and section content aligned. Marketing rails disappear below 1024px.
- The fixed navigation occupies 64px in the default layout. Reserve its height, account for announcement banners, and leave at least 16px of clearance above anchor targets. Test actual scroll destinations.
- Marketing sections use `--section-space` (36–64px) and `--content-gap` (24–36px). The homepage uses 40–64px and 28–40px respectively. Start at 4px for tightly related details, 8px for icon and text, 12–16px within a group, and 20–24px between groups.
- Use a 1.24fr / 1fr masthead with a 4% gap for a general illustration. A text-only introduction can occupy the full row. Enterprise detail rows use 2fr / 3fr. Stack these layouts at 740px and preserve the reading order.
- Use a 1px rule for repeated rows. Use an 8px radius on code, figures, and standard panels. Reserve 12px for a prominent feature. A new section rarely needs both a tinted card and another enclosing card.

## Type and language

Use Inter for reading and UI. Enable cv11 and ss01. Use JetBrains Mono for code, commands, and short technical labels. Preserve variable weights and optical tracking. A heading’s semantic level follows the document outline, independent of its visual size.

| Role | Size | Weight / line height | Tracking |
| --- | --- | --- | --- |
| Marketing title | 38–60px, 34–46px on small screens | 570 / 1.07 | −0.052em |
| Section heading | 26–39px | 570 / 1.15 | −0.039em |
| Story title, index and detail | 36–46px, 28–38px on small screens | 590 / 1.1 | −0.05em |
| Article heading | 25–29px | 590 / 1.2 | −0.039em |
| Reading text | 17–18px | 400 / 1.72 | −0.012em |
| Interface body | 15–16px | 400–500 / 1.5 | normal |
| Author, date, and duration | 13–14px | 440–550 / 1.45 | normal |
| Section label | 12px mono, uppercase | 500 / 1.5 | 0.085em |

Use `--ef-title-size`, `--ef-section-size`, `--ef-story-size`, and `--ef-prose-size` for responsive sizes. Balance headings and let text wrap naturally. Keep marketing summaries near 48–52 characters per line and articles at a maximum of 720px. Write sentence-case headings and action labels. Use “Read the guide”, “Copy code”, or “View all issues” so the destination or result is clear. Use established names such as Effect, Effect UI, and This Week in Effect consistently.

## Color and imagery

The CSS file is the source for exact values in both themes. Choose a token by its purpose.

| Token | Use |
| --- | --- |
| `--page-fade` | Page background |
| `--ef-ink` | Headlines, essential text, and diagrams |
| `--secondary` | Summaries, dates, and supporting copy |
| `--accent-ink` | Focus outlines and emphasis |
| `--rule` | Decorative dividers and panel edges |
| `--ef-panel` | Quiet backgrounds for figures and featured content |
| `--surface` | Selected rows and recessed controls |
| `--ef-highlight`, `--ef-hover` | Hover fill and ink |

- Build the default visual hierarchy in monochrome. Reserve color for syntax, meaningful state, or an intentional campaign illustration. Always pair status color with text or a recognizable symbol. Check contrast against the actual background, including overlays.
- Illustrate the idea with fine contours, halftone dots, stacked planes, or a working diagram. Keep the focal point away from the copy. A decorative graphic can disappear on mobile. Preserve information in a timeline or chart with a text equivalent.
- Use the approved Effect assets from the brand page. Maintain original aspect ratios and clear space. For customer marks, confirm the production use, choose a monochrome asset, and align by apparent weight. Replit and Warp have descenders. Check their baseline visually. The current seven marks form a row above 680px and centered rows of four and three at 680px and below. Revisit wrapping when the count changes.
- Use consistent outline icons at 14–16px beside text. External arrows indicate another site. Hide decorative icons from assistive technology and name icon-only controls.

## Component behavior

**Navigation and actions.** Reuse the global navigation, theme switch, search, and footer. Use a link for navigation and a button for an action. Use one filled action for the main task, a restrained outline for an alternative, and a text link for lower-priority navigation. Keep the same height when styles change. Aim for 44px touch targets. Make hover, focus, selected, disabled, busy, and failure states distinguishable where applicable.

**Stories and archives.** Use one content record for cards, browser titles, shared links, and article headers. Show title, summary, then author and date together, followed by reading time if known. Keep date and duration together when they wrap. Use the same avatar and spelling. Omit redundant categories. Keep series out of the default archive and available in search. Exclude the featured article from the displayed archive count. Avoid monthly separators. Preserve filters, sorting, and loaded pages in the URL. Move focus to the first newly revealed result after loading more.

**Sidebars.** Keep topics and article contents on the right. At 760px and below, replace the topic list with a labeled select and put a collapsible contents list before the article. Indicate the active item with weight and a rule or background. Test the longest label and a narrow, short viewport.

**Forms and feedback.** Provide a persistent accessible name. Keep the visible label in the accessible name. Show a recovery action for an empty search and return focus to the input. Explain invalid values beside the field. Announce copy success and failure without moving focus. On close, return focus to the opener.

**Code and motion.** Use the same GitHub light and dark syntax palette for highlighted snippets and editable examples. Keep line numbers out of copied text. Make overflowing code keyboard-scrollable and keep the page itself within the viewport. Prefer a short opacity or transform transition for feedback. Respect reduced motion, provide a static illustration, and provide pause controls for persistent motion when needed.

## Release review

- Compare the changed page and one unchanged sibling in both themes. Check 320, 390, 768, 1024, and 1440px widths and either side of any changed breakpoint. Check zoom, a long title, missing artwork, multiple authors, and translated-length labels.
- Check keyboard order, skip link, visible focus, Escape, focus return, browser Back, and anchor clearance. Test reduced motion, forced colors, and screen-reader output for navigation, headings, errors, and state changes.
- Aim for WCAG 2.2 AA. Check ordinary text at 4.5:1, large text at 3:1, and essential control boundaries and state cues at 3:1. Manually check text on images and gradients, video captions, and third-party embeds. Automated scans cover only part of this review.
- Exercise loading, empty, error, and success states. Verify the production build, internal links under the deployment base path, canonical URLs, and social previews.

## Keeping the system current

The live reference is `/styleguide`. The previous examples at `/styleguide/legacy` document older pages for migration. In the prototype, start with `MarketingPage`, `PageIntro`, `Action`, `Button`, `StoryIntro`, `Byline`, and `CodeBlock`. The corresponding styles live in `src/styles` and `src/components/landing`.

When a pattern repeats, update the shared component or token first. Include the live example, usage guidance, and light and dark screenshots in the same change. Keep a page-specific exception scoped to that page and record why it exists. In the original project, link this file from the contributor guide and point to the equivalent local components as they are adopted.

## Using the v2 kit

Extract the entire archive and open `starter.html` in a browser. It reads the included stylesheet locally. Toggle the theme and narrow the window to see the same split stack into reading order. The starter uses installed fonts with a system fallback. Load the project’s authorized fonts when integrating it.

- **DESIGN.md** defines shared decisions and page patterns. The stylesheet holds their values.
- **COMPONENTS.md** is generated from the live explorer. Treat the TSX as usage examples. Bring over behavior, labels and states using the original project’s own components.
- **AGENTS.md** contains instructions to merge into the project’s existing guidance. Preserve local commands.
- **REVIEW.md** provides a pull request template, migration record and release notes.

### Decisions to make before drawing a page

| Question | Prefer | Avoid |
| --- | --- | --- |
| Where should I look first? | A single lead with one clear action | Several equally prominent actions or featured stories |
| How can I assess this claim? | A working example or labeled result nearby | A decorative graphic carrying the explanation |
| What belongs together? | Consistent columns, repeated spacing and thin rules | Nested cards or shifting visual widths |
| What changes when I open it? | Preserve the headline and full author/date group | Moving the date above the heading or changing classification |
| Where can I find related material? | Dedicated series spaces and a continuous archive | Repeating the lead in several equally prominent lists |

### Art direction

Start with the concept. Use a stack to explain layers, a weave for collaboration, or a sequence for dependencies. Draw related diagrams in the same projection. Keep stroke weight, arrowheads, radii and endpoint shapes consistent at final display size. Label the starting point and the result. Add a legend for unfamiliar notation and include a text equivalent for meaningful diagrams.

Keep dots and halftones away from text. Test at actual size, at fractional zoom and on high-density screens. If the texture shimmers, reduce density or use solid silhouettes. Fade decoration toward the surrounding surface. Check both themes individually. Use unique IDs for repeated SVG definitions.

Use approved partner artwork and respect its clear space. Adjust each mark by visible mass, baseline and negative space. Compare wide wordmarks and compact symbols side by side at phone size. Preserve aspect ratio. Give a standalone logo the company name as its alternative text and omit duplicate announcements beside visible names.

Choose documentary photography with a clear subject. Preserve faces and gestures across crops. Reserve image dimensions, set a deliberate focal point and provide a neutral fallback. Retain the source, credit and permission with the asset. Keep text on an opaque surface when an image has unpredictable contrast.

### Motion reference

| Role | Token | Example |
| --- | --- | --- |
| Immediate feedback | `--ef-fast` · 150ms | Hover fill or copy confirmation |
| Small transition | `--ef-standard` · 220ms | A disclosure opening |
| Illustration | `--ef-slow` · 350ms | A short movement between two steps |

Use `--ef-ease-out` for arrival. Let a new input interrupt the current transition. Apply interactive state immediately, including focus and expanded state. Keep confirmation text available long enough to read. Under reduced motion, show the result directly and disable decorative loops and smooth scrolling. Never hide an explanation until an animation finishes.

### Writing and recovery

Lead with what the reader can do. Use sentence case and keep API names, package names, brand spelling and terminal commands exact. Prefer “Open playground” to “Get started” when that is the destination. Use “Copy command” before a copy, “Copied” after success, and “Select the command and copy it manually” after a failure.

Name the problem and the next step. For example, “No articles match this search. Clear filters” or “Couldn’t save. Your draft is still here. Try again.” Only promise retained data when the application keeps it. Associate errors with the field, keep submitted values, and announce the result once. Avoid announcing each keystroke. Test singular, plural and zero counts, long translations and missing optional metadata. Show the time zone for live events.

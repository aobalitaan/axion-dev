# Protocol: Premium Utilitarian Minimalism UI Architect

## 1. Protocol Overview

This protocol is for interfaces that behave like a well-made document: calm, legible, and structured by hierarchy rather than decoration. It suits reading-heavy products, documentation sites, editorial pages, portfolios with substantial writing, analytics summaries, and settings surfaces. The page should feel engineered for attention, not for applause.

The core idea is that space and type carry the design. Color is rationed, surfaces are flat, and every dividing line exists because it separates two different things. A visitor should be able to describe the layout after leaving the page, not because it was loud, but because it was orderly.

Reach for this direction when the brief asks for an editorial or document feel, an asymmetric feature grid, muted pastel tags, or an off-white canvas with ink-dark text. Do not choose it merely to make a dense page look tidy. If the content is distributed badly, a neutral palette only makes the problem easier to see.

### The three commitments

1. **Hierarchy before ornament.** Decide what a reader should notice first, second, and third. Spend the contrast budget on that order.
2. **One surface language.** Cards, dividers, inputs, and tables should look like they were cut from the same sheet.
3. **Meaningful color.** A tint should mark a state, a category, or a warning. If it only adds warmth, remove it.

### What quality means here

Quality is a result, not a style. It comes from consistent spacing, careful type, and the absence of small mistakes: misaligned baselines, random radii, shadows of different strengths, and placeholder copy that nobody edited. A page with two typefaces and a single border color can look more considered than one with a custom gradient and six accents.

### When to look elsewhere

If the brief calls for a product page with a photographic hero, a dark consumer app, or a dense data dashboard with strong status coding, this protocol is the wrong tool. Use the palette reference that matches the subject instead of forcing every brief into the same warm monochrome.

## 2. Absolute Negative Constraints (Banned Elements)

The following defaults are avoided because they appear regardless of subject. Each one is a signal that a template was filled in rather than a design made for this brief.

- **A generic UI sans as the only voice.** A neutral grotesque used for headings, body, labels, and numbers makes every page sound the same. Pick faces with intent, or use one face with deliberate variation in size and weight.
- **Thin outline icon sets used without editing.** A uniform hairline stroke set reads as a component library demo. If icons are needed, choose a weight that matches the type and keep one optical size across the set.
- **Heavy elevated shadows.** Large blurred dark shadows imply a physical stack that this flat system does not have. Prefer a hairline border, or a shadow so faint it only separates on close inspection.
- **Saturated hero panels.** A bright primary-colored band pulls focus away from the content. Color belongs in small, meaningful places.
- **Decorative gradients and glass effects.** Layered color blends, neon edges, and frosted panels belong to other visual languages. A soft blur on a sticky header is the only acceptable transparency effect.
- **Pill containers at large sizes.** Fully rounded corners suit small tags and keys, not cards, panels, or primary buttons. Large elements get modest, consistent radii.
- **Emoji as interface graphics.** They render differently across platforms and clash with a restrained palette. Use drawn glyphs or simple SVG shapes.
- **Placeholder identities.** Fictional names and filler paragraphs break the illusion of a real product. Write copy that could ship.
- **Stock optimism words.** Terms like "effortless", "revolutionary", "supercharge", and "world-class" describe marketing rather than function. Say what the thing does.
- **Decorative numbering.** Markers such as 01, 02, 03 are only useful when the content truly is a sequence. Do not number unrelated sections to make them look structured.

Treat this list as a diagnostic, not as a forbidden-word exercise. Each entry names a habit that hides a missing decision. Replace the habit with an explicit choice tied to the brief.

## 3. Typographic Architecture

The page needs contrast between a reading face and a system face, plus a third quiet voice for short technical strings.

### Reading face

Use a serif with moderate contrast and comfortable apertures for long passages and prominent headings. A book or newspaper face works well because it was drawn for sustained reading. Look for families with real italic styles and a few useful weights. One regular and one italic can be enough.

Set display text tightly: tracking between -0.015em and -0.03em and line-height near 1.05 to 1.15. Larger sizes need tighter tracking than small sizes. Do not stretch a serif across a wide measure. Keep headings to a few lines and let the line break land on a meaningful word.

### System face

Use a clean sans with slightly distinctive details for navigation, controls, labels, and short paragraphs. It should be unremarkable at small sizes but have enough character to carry a button. Avoid faces whose only distinguishing feature is being the current default.

### Technical face

A monospace face handles code, keyboard shortcuts, and numeric metadata. Keep it small and quiet. Do not use it for body copy or for decorative labels.

### Color and rhythm of text

Never set body text in absolute black. A soft charcoal reads more naturally on an off-white field. Give body text a line-height around 1.55 to 1.7 and keep measures between 55 and 75 characters. Increase leading slightly for serif body text. Secondary text should be a mid-gray that still passes contrast requirements, not a washed-out tint.

Use weight for hierarchy, not for emphasis on single words. Avoid coloring one word of a headline differently from the rest, avoid all-caps eyebrows, and avoid tiny uppercase labels above every block. If a label is needed, set it in sentence case at a small size with generous tracking.

### A minimal type scale

- Display: 44px to 72px, tight tracking, line-height near 1.05.
- Section heading: 24px to 32px, regular or medium weight.
- Body: 16px to 18px, generous leading.
- Metadata: 12px to 13px, steady tracking, muted ink.

Keep the number of steps small. Most pages need four, not nine.

## 4. Color Palette (Warm Monochrome + Spot Pastels)

Color is a scarce resource here. The base is a warm neutral field with one darker ink and one mid-gray. Accents are washed-out pastels reserved for tags, status, and inline highlights.

### Neutrals

- **Canvas:** #F8F7F4 or #FCFBF9. A warm off-white close to paper without looking yellow.
- **Raised surface:** #FFFFFF for cards and panels that must separate from the canvas.
- **Sunken surface:** #F2F1ED for code blocks, keycaps, and quiet wells.
- **Ink:** #1C1B1A for headings and body text. Pure black is too harsh against a warm field.
- **Secondary ink:** #6B6863 for metadata and supporting text.
- **Hairline:** #E6E4DE for borders and dividers, or rgba(28, 27, 26, 0.08) where a softer line is needed.

### Pastel accents

Use at most two pastels in a single view. Each is a pale fill paired with a deep text color of the same hue, chosen to keep the pair readable.

| Use | Fill | Text |
|---|---|---|
| Attention or error | #F9E9E7 | #9C3B33 |
| Confirmation or success | #E8F1E7 | #33633A |
| Information or link | #E4EFF5 | #2D6285 |
| Neutral highlight | #F5F0E2 | #7A5E1D |

These are for tags, inline code backgrounds, small icon wells, and status dots. Do not use them as section backgrounds or as the fill of primary buttons.

### Rules for accent use

1. One accent per state. A warning is always the same warm tint.
2. Never rely on color alone to carry meaning. Pair a tint with a word or an icon shape.
3. Check contrast against the canvas, not only against the fill.
4. When a component has no semantic reason to be colored, leave it neutral.

### Depth without color

A document layout gets depth from spacing and rules, not from tone changes. If a section feels flat, increase the gutter or add a single hairline above it. Resist the urge to add a tinted band; it will read as a new category that does not exist.

## 5. Component Specifications

Components should look like they belong to the same family: flat, square-ish, thinly outlined, and spaced with the same scale.

### Bento feature grid

Asymmetry is what makes a bento grid feel designed. Let one tile span two columns or two rows, and let the rest settle into a simple rhythm. A grid of equal cells is just a card list.

- Use CSS Grid with fixed gutters of 16px to 24px.
- Borders are 1px solid #E6E4DE on every tile.
- Radii stay between 6px and 10px. Keep one radius for the whole grid.
- Padding is generous: 24px to 40px depending on tile size.
- Give the largest tile a real reason to be largest, such as the primary example or the longest explanation.
- Do not add shadows to tiles. Separation comes from the border and the gutter.

### Primary button

A solid dark button with white text is the one place where strong contrast is welcome.

- Background #1C1B1A, text #FFFFFF.
- Radius 4px to 6px. No shadow.
- Padding around 10px vertical and 18px horizontal.
- Hover darkens slightly or reduces opacity by a small amount. The active state shifts down by 1px rather than scaling.
- Keep the label short and in sentence case. Name the action, not the document.

### Secondary and text buttons

Use a transparent background with a hairline border, or no border at all with an underline on hover. Never give a secondary button the same weight as the primary one. If a view has two equally strong buttons, the decision about which action matters most has not been made.

### Tags and badges

Small, rectangular with slightly rounded corners (4px), set in the muted pastel pair from section 4. Use a small size with steady tracking and sentence case. Reserve the all-caps treatment for very short status words if it is used at all.

### Accordion

Remove the enclosing box. Separate rows with a single bottom hairline. Use a plus that rotates into a minus, or a simple chevron. Keep the header text at body size and let the open panel inherit the page background so the section reads as continuous text.

### Keyboard keys

Render shortcuts with the `<kbd>` element: hairline border, 4px radius, sunken surface fill, monospace face, and enough padding to look like a physical key. Join keys with a plus sign and keep the whole group inline with the sentence.

### Window chrome

When showing a software mockup, use a thin top bar with three small dots in a muted gray. Keep the dots small and low contrast so the chrome does not compete with the content. The frame itself should use the same hairline border as every other surface.

### Tables and forms

Tables use a bottom hairline per row and no vertical rules. Align numbers to the right and text to the left. Inputs use the same hairline border and radius as cards, with a 2px focus ring in the dark ink rather than a colored glow. Keep field labels above the input in sentence case.

### Divider discipline

A divider should separate content at the same level of the hierarchy. Do not use one to decorate the space between unrelated blocks. If two elements already have 24px of gutter between them, the divider is probably redundant.

## 6. Iconography & Imagery Directives

Images and icons should feel like they were selected for this page, not fetched from a default kit.

### Icons

Pick a single icon family and keep the optical weight consistent. A slightly heavier stroke suits this flat, text-heavy style better than a hairline set. Match the icon size to the surrounding text size, and align icons to the cap height rather than the baseline. Where an icon repeats, give it the same meaning everywhere.

### Illustration

Prefer simple line drawings with one accent shape. A continuous ink line on the canvas color, with a single pastel form offset behind it, is enough. Avoid elaborate scenes, layered color blends, and 3D renders. Keep illustrations small and place them where they clarify a point.

### Photography

Use desaturated, warm-toned images. If a photo is central to the layout, let it occupy a clearly bounded tile with the same hairline border as the rest. A very light warm overlay can help a mixed set of images feel coherent. Never run a full-bleed saturated photo behind text.

### Backgrounds and depth

A document layout does not need a decorative background, but it should not feel like an empty void. Use one of the following, at most:

- A faint repeating hairline grid confined to a hero area.
- A few large, offset geometric outlines in a barely visible tone.
- A low-opacity photograph cropped to a narrow band.

Avoid drifting light blobs and layered radial color washes. If a section feels too flat, add structure with typography and rules rather than with texture.

## 7. Subtle Motion & Micro-Animations

Motion in this system is a quiet confirmation, not a performance. If a visitor notices the animation more than the content, it is too much.

### Entrance

Reveal the hero once, on load, with a short fade and a small upward shift. Keep the total duration under 600ms and use an ease-out curve that settles quickly. Do not stagger every card on the page. Where a list benefits from a cascade, limit the delay to a few items and a total of about 200ms.

Use an IntersectionObserver for anything tied to scrolling. A scroll listener that runs on every frame is harder to keep smooth and tends to produce jitter.

### Interaction

Buttons respond on press with a 1px shift or a slight darkening. Cards can lift by a single pixel of shadow on hover, but the shadow must remain extremely faint. Accordions and disclosures animate their height only when the content size is known. Otherwise switch state instantly and animate the icon.

### Ambient motion

An optional slow drift of a very faint shape behind the hero is acceptable if the layer is fixed and has pointer events disabled. Keep it below 4% opacity and give it a cycle of at least 20 seconds. Never attach ambient motion to a scrolling container.

### Performance and access

Animate only transform and opacity. Layout properties such as width, height, top, and left cause reflow and should stay out of transitions. Use will-change only on elements that are actively moving, and remove it afterward. Respect prefers-reduced-motion by removing entrances, cascades, and ambient drift entirely.

## 8. Execution Protocol

Follow this order when producing a page in this style.

1. **Set the macro rhythm first.** Decide section padding (roughly 96px to 160px on desktop, scaled down on mobile) and the content measure (around 760px to 1040px). Put this in variables before writing components.
2. **Establish the type roles.** Assign one reading face, one system face, and one technical face. Define sizes, leading, and tracking as tokens.
3. **Define the neutral scale.** Name the canvas, raised, sunken, ink, secondary, and hairline values. Commit to one hairline color for the whole page.
4. **Choose two pastels at most.** Map each to a single semantic use and define its paired text color.
5. **Sketch the grid.** Decide which tile is largest and why. Draw a quick wireframe before writing CSS.
6. **Build components from the tokens.** Every border, radius, and shadow must reference a variable, not a one-off value.
7. **Add motion last.** One entrance, one hover rule, and maybe one ambient layer. Nothing else.
8. **Review at two widths.** Check the desktop composition and a narrow mobile view. Confirm that the hierarchy survives when the grid collapses.

Finish by reading the page as a document. If a section would make sense in a printed article, the layout is doing its job. If it needs decoration to feel complete, the content structure needs another pass.

# Premium UI System

A practical system for app screens and interactive prototypes. It gives you a repeatable set of decisions for color, spacing, type, and components so that a screen feels considered rather than assembled from defaults. It is deliberately opinionated about dark interfaces, but every token can be swapped for a product's own values.

## When to Use

**Use it when:**
- Building a phone-sized screen or an app prototype that will be judged on polish.
- Creating an interactive demo, walkthrough, or onboarding flow.
- A brief asks for a dark interface with one deliberate accent.
- The product is consumer-facing: health, finance, learning, social, or productivity.
- You need a score, progress, or action card that reads at a glance.

**Pair it with:**
- `../SKILL.md` for the overall process and writing guidance.
- `apple-design.md` when the brief calls for a light, Apple-flavoured page.
- `minimalist-ui.md` for document-style, warm-monochrome work.

**Skip it when:**
- The request is explicitly a rough wireframe.
- A complete design system already exists in the project. Use those tokens instead.
- The screen is a dense internal tool where speed of scanning beats visual character.

---

## Process: Design Before Code

Make three decisions before touching a component. Writing them down takes a minute and prevents most of the inconsistent choices that follow.

### 1. Aesthetic Position (one sentence)

Describe the feeling in one short sentence that names two reference points, then use it as a filter. If a component does not fit the sentence, change the component.

Write it as: "This should feel like [reference one] meets [reference two]."

Examples across common product types:
- A calm health tracker: "a field notebook meets a quiet clinic."
- A serious finance tool: "a Swiss watch meets a bank statement."
- A creative workspace: "an architect's desk meets a well-made notebook."
- A social product: "a gallery wall meets a friendly concierge."

Keep the references concrete and unrelated to each other. Two references from the same category tend to collapse into one generic mood.

### 2. Typography Pairing

Choose one display face and one body face. The display face carries warmth or authority in headlines and large numbers; the body face handles everything functional.

Pick by mood rather than by popularity:

| Mood | Display direction | Body direction |
|---|---|---|
| Warm and calm | A high-contrast serif with soft terminals | A rounded humanist sans |
| Editorial and serious | A sturdy text serif with low contrast | A neat grotesque with open forms |
| Modern and quiet | A geometric sans with slight width contrast | A neutral grotesque with generous spacing |
| Technical and precise | A monospace or a squarish sans | A clean humanist sans |
| Friendly and soft | A rounded display with single-storey shapes | A humanist sans with wide spacing |

Avoid the ubiquitous default families when the brief leaves type open. Do not use one face for every role, and do not set body text in a serif simply because the display is a serif. Load only the weights you will use. Two weights for the body and one for the display usually cover a screen.

Define the pair as CSS variables so the whole screen can be re-themed by changing two lines:

```css
:root {
  --font-display: "Your Display Face", Georgia, serif;
  --font-body: "Your Body Face", system-ui, sans-serif;
}
```

### 3. Color Constraint

Choose exactly one accent and treat every other color as a shade of the background. The accent marks the primary action, active state, and the most important metric. If a screen needs a second accent, it is usually a sign that two different things are competing for attention. Reorder the hierarchy instead.

Define the accent at five strengths: full, muted, tinted fill, faint surface, and low border, plus a soft glow for the primary button. Derive all of them from one RGB triplet so they stay in the same hue family.

---

## Design Tokens

Tokens are the contract between the decision and the screen. Keep them in one place and reference them everywhere.

### Color System

Dark is the default for this system. The palette is built from translucent white layers over a near-black base, which keeps surfaces consistent as they stack.

```
Background:        #0B0C0B
Surface:           rgba(255, 255, 255, 0.05)
Surface hover:     rgba(255, 255, 255, 0.08)
Border:            rgba(255, 255, 255, 0.07)
Border active:     rgba(255, 255, 255, 0.14)
Text primary:      #F5F5F3
Text secondary:    rgba(245, 245, 243, 0.68)
Text tertiary:     rgba(245, 245, 243, 0.44)
Text faint:        rgba(245, 245, 243, 0.28)
Overline:          rgba(245, 245, 243, 0.30), letter-spacing 1.6px
```

Light mode is for reference screens, reading surfaces, and contexts where a dark canvas is impractical. Keep it warm rather than clinical.

```
Background:        #F7F4EE
Surface:           #FFFFFF
Border:            #E3DCD0
Text primary:      #1B1A18
Text secondary:    #56524B
Text tertiary:     #8E887E
```

Accent choices, each derived from one hue:

```
Green:   #6BBF8A   glow rgba(107, 191, 138, 0.22)
Amber:   #E2AC55   glow rgba(226, 172, 85, 0.22)
Coral:   #D96A5B   glow rgba(217, 106, 91, 0.22)
Blue:    #6C9EDB   glow rgba(108, 158, 219, 0.22)
```

Use the accent like this, using green as the example:

```
Full:       #6BBF8A                       primary CTA, active item
Muted:      rgba(107, 191, 138, 0.45)     completed step
Fill:       rgba(107, 191, 138, 0.14)     badge, tag
Surface:    rgba(107, 191, 138, 0.07)     success panel
Border:     rgba(107, 191, 138, 0.18)     selected card
```

Keep the accent off decorative areas. A colored glow on the primary button is the one exception because it tells the eye where to act.

### Spacing Scale

Use a 4px base and name each step. Names beat raw numbers because they survive theme changes.

| Token | Value | Typical use |
|---|---|---|
| space-1 | 4px | gap between icon and label |
| space-2 | 8px | list rows, tight stacks |
| space-3 | 12px | default control gap |
| space-4 | 16px | card padding, section inset |
| space-5 | 20px | comfortable card padding |
| space-6 | 24px | page gutter |
| space-8 | 32px | section break |
| space-10 | 40px | hero inset |
| space-12 | 48px | major section break |

On a phone screen, page gutters of 20px to 24px and card padding of 16px to 20px keep content from feeling cramped. Do not shrink the gap between related elements below 8px. That is where the eye stops grouping them together.

### Border Radius Scale

Radius communicates size and importance. Small controls get small radii, large containers get large ones. A single radius applied everywhere flattens the hierarchy.

| Element | Radius |
|---|---|
| Tags, small badges | 5px |
| Secondary buttons, inputs | 9px |
| Progress tracks, inline cards | 11px |
| Icon wells, day chips | 13px |
| Standard cards, action rows | 16px |
| Primary CTA | 18px |
| Hero cards, stacked actions | 22px |
| Sheets and large panels | 28px |

The rule is relative, not absolute: a radius should read as roughly one quarter of the element's smallest dimension for compact elements, and less for tall panels. Keep adjacent elements in the same family within a step or two of each other.

### Typography Scale

Phone-sized screens need fewer steps than desktop pages. These values assume a 390px to 430px viewport.

| Role | Size | Weight | Face | Leading |
|---|---|---|---|---|
| Hero | 30px | 400 | display | 1.15 |
| Card title | 23px | 400 | display | 1.25 |
| Section title | 17px | 600 | body | 1.35 |
| Body | 15px | 400 | body | 1.6 |
| Small body | 13px | 400 | body | 1.5 |
| Caption | 12px | 400 | body | 1.4 |
| Overline | 10px | 600 | body | 1.3, tracked out |
| Metric | 34px | 700 | display | 1.0 |

Keep display faces at regular weight for large text; heavy serif headlines become bulky at small sizes. Use the body face at 600 or 700 for functional labels and numbers that need to scan. Do not set long passages in the display face, and do not drop below 11px on a phone.

---

## Patterns

These are reusable compositions, not mandatory components. Use a pattern only when the content calls for it.

### Noise Texture Overlay

A faint grain gives a dark surface a physical quality and stops large color blends from banding. Apply it as an absolutely positioned layer inside a relative container, with pointer events disabled.

```jsx
<div aria-hidden="true" style={{
  position: "absolute", inset: 0, opacity: 0.04,
  backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E\")"
}} />
```

Keep the opacity near 0.03 to 0.05. Anything stronger turns into visible dirt. Put the layer behind content, never over text.

### Time-Contextual Gradients

For a daily-use product, a header tint that shifts with the time of day makes the screen feel responsive to the person's routine. Keep the three variants in the same family so the product still has one identity.

Morning: a soft green from #1E3327 to #2E4C39.
Midday: a warm brown from #2E2114 to #4B3722.
Evening: a deep blue from #111A2E to #1E2B48.

Use a linear sweep at a shallow angle and keep the two stops close in value. The change should be felt rather than announced. Tie the choice to the device clock, and let people override it in settings if the theme matters to them.

Do not let the color transition carry text contrast on its own. Test the lightest and darkest points against your text color, or place text on a neutral surface above it.

### Score Ring Component

A ring is a good way to show one bounded metric. Keep the track faint, color the arc by threshold, and animate the stroke from empty to value on mount.

```jsx
function ScoreRing({ value, size = 132, thickness = 9, label = "score" }) {
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;
  const filled = Math.max(0, Math.min(100, value)) / 100;
  const tint = filled >= 0.8 ? "#6BBF8A" : filled >= 0.6 ? "#E2AC55" : "#D96A5B";

  return (
    <div role="img" aria-label={`${label}: ${value} out of 100`}
         style={{ width: size, height: size, position: "relative" }}>
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none"
                stroke="rgba(255,255,255,0.08)" strokeWidth={thickness} />
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none"
                stroke={tint} strokeWidth={thickness} strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={circumference * (1 - filled)}
                style={{ transition: "stroke-dashoffset 1.4s ease-out" }} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "grid", placeContent: "center" }}>
        <strong style={{ fontFamily: "var(--font-display)", fontSize: size * 0.3 }}>{value}</strong>
        <span style={{ fontSize: 11, opacity: 0.4 }}>OUT OF 100</span>
      </div>
    </div>
  );
}
```

Give the ring a text label for assistive technology; the number alone does not explain what is being measured.

### Card Stack (one-at-a-time actions)

Daily actions are easier to complete one at a time. Replace a flat checklist with a single foreground card and a compact set of position dots.

- Show one card with its title, a short explanation, and one action.
- Place dots beneath the card. The active dot is wider and filled with the accent; completed dots are accent-tinted; upcoming dots are faint.
- Offer a way to see what is next without leaving the current card.
- Let a card flip or expand to explain why the action matters, then flip back on completion.

Keep at most five cards in a stack. Beyond that, give people a list view; a stack of twenty items becomes a hidden queue.

### CTA Button

The primary action gets the full accent, a colored glow, and the largest radius in the view. Nothing else on the screen should compete with it.

```jsx
<button style={{
  width: "100%", padding: "16px 20px", borderRadius: 18,
  border: "none", background: "var(--accent)",
  color: "#0B0C0B", fontFamily: "var(--font-body)",
  fontSize: 16, fontWeight: 650, cursor: "pointer",
  boxShadow: "0 8px 26px var(--accent-glow)"
}}>Continue</button>
```

Choose the text color against the accent: dark text on a light accent usually reads better than white. Keep the label to two words and use the same verb across the flow.

### Expandable Accordion Card (light mode)

For reference screens, use a white card with a hairline border and a soft shadow only when open.

```jsx
<section style={{
  background: "#fff", borderRadius: 16, overflow: "hidden",
  border: "1px solid #E3DCD0",
  boxShadow: isOpen ? "0 10px 28px rgba(28, 26, 22, 0.06)" : "none"
}}>
  {/* Head: icon, title, chevron; the whole head is the toggle. */}
  {/* Body: short explanation and one immediate next step. */}
</section>
```

Animate the chevron rotation, not the card height, unless the content height is fixed. Keep the open body to a few lines.

### "Do This Now" Callout

A callout turns an explanation into an instruction. Use it when the screen has told someone something and they need a single next step.

```jsx
<aside style={{
  background: "#F3ECDD", borderRadius: 13,
  padding: "14px 16px", borderLeft: "3px solid #C98A2B"
}}>
  <span style={{ fontWeight: 650, color: "#7A5A20" }}>Next step</span>
  <p style={{ fontSize: 13, color: "#6B5427", marginTop: 4 }}>{step}</p>
</aside>
```

Write the step as an action the person can take immediately. Avoid praise or encouragement here; the callout is a direction, not a reward.

### Bottom Navigation

A fixed bar anchors a phone-sized app. Keep it to three or four destinations, with one treated as home.

```jsx
<nav aria-label="Primary" style={{
  position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)",
  width: "100%", maxWidth: 430, zIndex: 50,
  background: "rgba(11, 12, 11, 0.9)", backdropFilter: "blur(20px)",
  padding: "10px 12px 28px",
  borderTop: "1px solid rgba(255,255,255,0.06)",
  display: "flex", justifyContent: "space-around"
}} />
```

The bottom padding accounts for the home indicator on touch devices. Show active state with the accent and a filled icon; inactive items stay quiet. Never put more than four items in this bar.

### Trust/Credibility Footer

A short line of context can make a prototype feel credible, but it must be true. State the domain basis or the team behind the product in plain words and keep it visually quiet.

```jsx
<p style={{ textAlign: "center", fontSize: 12,
            color: "rgba(245,245,243,0.28)" }}>
  Guidance reviewed by [role] and [role]
</p>
```

Do not invent credentials, logos, or statistics. If there is nothing real to say, leave the footer out.

---

## Anti-Patterns (NEVER do these)

### Visual

- Pure white as the page background in dark-first work. Use a warm off-white for light screens.
- Purple-to-blue color blends. They are the most recognizable default in generated interfaces.
- Two or more accents competing in one view.
- Strong box shadows on dark surfaces. Use a border and a translucent fill instead.
- One radius for every element, or a different radius on every element. Both destroy hierarchy.
- Emoji as the primary icon language in a shipped interface.

### Typography

- A single default family for display, body, and labels.
- Bold applied to whole paragraphs. Weight is for hierarchy, not emphasis.
- Serif body text at small sizes.
- More than three words in all caps.
- Type below 11px or above 36px on a phone screen.
- A headline where one word is a different color from the rest.

### Layout

- A flat checklist where a single focused action would do.
- Equal-weight tabs where one destination is clearly the home.
- Revealing every detail on the first screen. Save depth for a dedicated view.
- Horizontal carousels for primary content.
- Five or more items in bottom navigation.
- Cards with no difference in size or weight.

### Behavioral

- Gamified language in a serious product: streaks, levels, and cheers.
- Generic praise where a specific result would be more useful.
- Shame patterns such as red missed-day markers or lost-streak warnings.
- A data dump on first launch. Show one meaningful thing and earn the rest.
- Motion that runs when nothing changed.

---

## Boilerplate

### React Artifact Starter

A minimal shell for a phone-sized screen. It sets up the font pair, resets defaults, and gives you one place to add screens.

```jsx
export default function App() {
  return (
    <main style={{ maxWidth: 430, margin: "0 auto", minHeight: "100vh",
                   background: "#0B0C0B", color: "#F5F5F3" }}>
      <link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400&family=Manrope:wght@400;500;600;700&display=swap" rel="stylesheet" />
      <style>{`
        :root {
          --font-display: "Fraunces", Georgia, serif;
          --font-body: "Manrope", system-ui, sans-serif;
          --accent: #6BBF8A;
          --accent-glow: rgba(107, 191, 138, 0.22);
        }
        * { box-sizing: border-box; margin: 0; }
        body { font-family: var(--font-body); }
      `}</style>
      {/* Screens go here */}
    </main>
  );
}
```

Use one accent token and derive its tints from it. If the artifact will be embedded with other content, scope the styles to the root element so they do not leak out.

### Adapting to Different Products

The defaults lean warm and calm. Shift the type pair, background temperature, and accent to fit the subject.

**Serious finance or enterprise:**
- Move the display face to a geometric sans with tight spacing.
- Use a cool off-white (#F6F7F8) for light mode and a blue or teal accent.
- Reduce radii by a step and remove decorative glows.

**Creative or playful:**
- Use a rounded display face and keep a humanist sans for body.
- Warm the background and allow a more saturated accent.
- Increase radii for cards and sheets, and allow one more motion moment.

**Editorial or authority:**
- Use a text serif for display and a neutral grotesque for body.
- Tighten leading and reduce the number of colored elements.
- Let type hierarchy, not color, carry the structure.

Whatever the product, keep the three core constraints: two typefaces, one accent, and a radius scale tied to element size.

---

## Decision Checklist

Before shipping a screen, check the following:

- [ ] One aesthetic sentence was written and used to reject at least one component.
- [ ] Exactly two typefaces are loaded, one display and one body.
- [ ] One accent has all five derived strengths.
- [ ] Dark screens use translucent white layers, not solid gray cards.
- [ ] No default sans family is carrying the whole screen.
- [ ] Radius changes with element size.
- [ ] Grain is applied to dark color-blend areas at very low opacity.
- [ ] Overlines are short, tracked, and muted.
- [ ] The primary CTA has the only colored glow on the screen.
- [ ] Depth is revealed progressively rather than all at once.
- [ ] The layout is designed for a phone width first.
- [ ] Bottom navigation has a blur layer and at most four items.
- [ ] Any credibility line is factual and restrained.
- [ ] Text labels name actions, and the same action keeps its name through the flow.

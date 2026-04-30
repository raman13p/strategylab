# StrategyLab Design System

**Direction:** Editorial / Academic. Warm paper aesthetic in light mode, warm ink aesthetic in dark mode. Restrained accent use. Serif display fonts paired with refined sans-serif body text. Sober copy. Premium polish.

This document is the source of truth. Every component reads from these tokens. Upload to Claude Project knowledge.

---

## 1. Typography

### Font families

```ts
displayFont: 'Fraunces, Georgia, serif'
bodyFont:    'Inter Tight, -apple-system, sans-serif'
monoFont:    'JetBrains Mono, ui-monospace, monospace'
```

**Why these:**
- **Fraunces** — variable serif with subtle warmth and characterful italics. Free via Google Fonts. Distinctive without being pretentious. Used for all display headings and important numeric values (scores).
- **Inter Tight** — the condensed variant of Inter. Familiar but slightly more distinctive than default Inter. Free via Google Fonts. Used for all body text, UI labels, buttons.
- **JetBrains Mono** — for code, raw scores in tables, anything that benefits from tabular alignment.

**Why not other options:**
- *Inter (default)* — too generic, every Vercel app uses it
- *Newsreader* — also good but Fraunces has more character
- *Geist* — Vercel's font, signals "another Next.js project"

### Type scale

```ts
'display-xl': { fontSize: '40px', lineHeight: '1.1',  letterSpacing: '-0.02em',  fontFamily: 'serif', fontWeight: 500 }  // hero / page titles
'display-lg': { fontSize: '32px', lineHeight: '1.15', letterSpacing: '-0.018em', fontFamily: 'serif', fontWeight: 500 }  // section openers
'display':    { fontSize: '28px', lineHeight: '1.2',  letterSpacing: '-0.015em', fontFamily: 'serif', fontWeight: 500 }  // welcome banners
'heading':    { fontSize: '22px', lineHeight: '1.25', letterSpacing: '-0.01em',  fontFamily: 'serif', fontWeight: 500 }  // brand wordmark, card titles
'subheading': { fontSize: '18px', lineHeight: '1.3',  letterSpacing: '-0.005em', fontFamily: 'serif', fontWeight: 500 }  // session titles
'body-lg':    { fontSize: '16px', lineHeight: '1.6',  letterSpacing: '-0.003em', fontFamily: 'sans',  fontWeight: 400 }  // primary body
'body':       { fontSize: '14px', lineHeight: '1.55', letterSpacing: '-0.002em', fontFamily: 'sans',  fontWeight: 400 }  // standard UI text
'body-sm':    { fontSize: '13px', lineHeight: '1.5',  letterSpacing: '0',        fontFamily: 'sans',  fontWeight: 400 }  // metadata, labels
'caption':    { fontSize: '12px', lineHeight: '1.45', letterSpacing: '0.01em',   fontFamily: 'sans',  fontWeight: 400 }  // captions, fine print
'label':      { fontSize: '11px', lineHeight: '1.4',  letterSpacing: '0.12em',   fontFamily: 'sans',  fontWeight: 500, textTransform: 'uppercase' }  // section labels
```

### Typography rules

1. **Sentence case everywhere.** Never Title Case in UI. "Active session" not "Active Session". "Sign in to continue" not "Sign In To Continue".
2. **Two weights only:** 400 regular, 500 medium. Never 600 or 700 — they look heavy and digital.
3. **Serif for display, sans for body.** Serif headings give academic weight; sans body keeps reading effortless.
4. **Numeric scores use serif.** A score like "28/50" rendered in Fraunces feels significant. In sans, it feels like a notification.
5. **Tabular numbers** (`font-variant-numeric: tabular-nums`) on any column of numbers — scoreboards, results tables, leaderboards. Prevents jitter when values change.
6. **No mid-sentence bolding.** Bold is for headings and labels only.

---

## 2. Color system

### Light mode (Paper)

```ts
// Backgrounds
'bg-canvas':       '#faf8f3'   // app background — warm off-white
'bg-surface':      '#ffffff'   // cards, elevated content
'bg-surface-alt':  '#f5f2e9'   // hover states, subtle wells
'bg-overlay':      'rgba(20, 19, 15, 0.55)'  // modal backdrops

// Text
'text-primary':    '#1f1f1c'   // body text, headings — warm near-black
'text-secondary':  '#6b6862'   // metadata, labels
'text-tertiary':   '#9a978f'   // disabled, hints
'text-inverse':    '#faf8f3'   // text on dark accents

// Borders
'border-subtle':   '#ebe7d8'   // dividers within cards
'border-default':  '#d6d2c4'   // card borders, input borders
'border-strong':   '#a8a499'   // active inputs, focused states

// Accent — single color, used sparingly
'accent':          '#2d4a3e'   // deep forest green — for live/active states, primary CTAs
'accent-text':     '#faf8f3'   // text on accent backgrounds
'accent-subtle':   '#e8efe9'   // accent-tinted backgrounds (success states)

// Semantic
'success':         '#2d4a3e'   // same as accent — they coincide
'warning':         '#8b6914'   // muted gold — warning states
'danger':          '#8b2d2d'   // muted oxblood — destructive actions, errors
'info':            '#2d4a6b'   // muted blue — informational
```

### Dark mode (Ink)

```ts
// Backgrounds
'bg-canvas':       '#14130f'   // app background — warm near-black
'bg-surface':      '#1c1a16'   // cards
'bg-surface-alt':  '#252320'   // hover states
'bg-overlay':      'rgba(0, 0, 0, 0.7)'  // modal backdrops

// Text
'text-primary':    '#f0ece1'   // body text — warm off-white (NOT pure white)
'text-secondary':  '#8a8678'   // metadata
'text-tertiary':   '#5c5a52'   // disabled
'text-inverse':    '#14130f'   // text on light accents

// Borders
'border-subtle':   '#2a2823'   // dividers
'border-default':  '#3a3833'   // card borders
'border-strong':   '#5c5a52'   // active inputs

// Accent
'accent':          '#6ba585'   // sage green — softer than light mode forest green
'accent-text':     '#0d1410'   // text on accent
'accent-subtle':   '#1f2a23'   // accent-tinted backgrounds

// Semantic
'success':         '#6ba585'
'warning':         '#c8a04d'
'danger':          '#c46b6b'
'info':            '#6b8fc4'
```

### Color rules

1. **Never pure black or pure white.** Light mode uses `#1f1f1c` and `#faf8f3`. Dark mode uses `#14130f` and `#f0ece1`. Pure values feel digital and cold.
2. **Single accent color, used sparingly.** The deep forest green should appear on maybe 2-3 elements per screen — primary CTA, live indicator, success checkmark. If everything is accented, nothing is.
3. **Semantic colors are muted.** Standard danger red (`#dc2626`) is too aggressive for an academic context. Use the muted versions.
4. **Accent inverts in dark mode.** Light forest green (#2d4a3e) becomes sage (#6ba585) in dark mode for legibility. They're not the same color.

---

## 3. Spacing system

Based on a 4px grid. Use Tailwind's default spacing.

```ts
// Common values used in this product
'1': '4px'    // micro-gaps within tight UI
'2': '8px'    // gap between badge and label
'3': '12px'   // gap between related items
'4': '16px'   // padding within cards
'5': '20px'   // padding within larger cards
'6': '24px'   // gap between sections within a card
'8': '32px'   // padding inside major surfaces
'12': '48px'  // gap between major page sections
'16': '64px'  // top/bottom of pages
```

### Container widths

```ts
'reading':   'max-width: 640px'  // long-form text
'narrow':    'max-width: 768px'  // forms, settings
'standard':  'max-width: 1024px' // default app width
'wide':      'max-width: 1280px' // dashboards, tables
```

---

## 4. Border radius

```ts
'sm': '6px'   // buttons, inputs, badges
'md': '10px'  // cards, panels
'lg': '14px'  // major surfaces, modals
'full': '9999px'  // pills, avatars
```

Corners are softer than typical SaaS apps (more 10-14px, less 4-8px). This contributes to the editorial feel.

---

## 5. Motion

### Duration

```ts
'fast':    '120ms'  // hover state changes, color transitions
'default': '200ms'  // panel slides, dropdowns
'slow':    '320ms'  // modal entrances, page transitions
```

### Easing

```ts
'standard': 'cubic-bezier(0.2, 0, 0, 1)'   // most things
'enter':    'cubic-bezier(0, 0, 0.2, 1)'   // appearing
'exit':     'cubic-bezier(0.4, 0, 1, 1)'   // disappearing
```

### Motion rules

1. **No bouncy springs.** Academic tools shouldn't feel toy-like.
2. **Page entrances:** subtle fade + 4px translate-up over 320ms.
3. **Hover states:** 120ms color transition, never scale or shadow changes.
4. **Modals:** 200ms fade + 8px translate-up.
5. **No animation longer than 320ms** unless it's a deliberate moment (round-end reveal).
6. **Respect `prefers-reduced-motion`.** All transitions respect the user's OS preference.

---

## 6. Component patterns

### Buttons

```
Primary:    bg-accent, text-accent-text, no border
Secondary:  transparent bg, border-default, text-primary
Ghost:      transparent, text-primary, hover bg-surface-alt
Destructive: bg-danger, text-inverse
```

All buttons: 36px tall (compact), 44px tall (standard), 52px tall (prominent CTAs only).
Padding: 16px horizontal at compact, 20px at standard.
Font: 13px medium for compact, 14px medium for standard.
Border radius: 6px (sm).

### Cards

```
Surface:    bg-surface, border 0.5px border-default, radius-md (10px), padding 24px
Embedded:   bg-surface-alt, no border, radius-md, padding 16px
```

Always 0.5px borders, never 1px. The sub-pixel border feels more refined.

### Form inputs

```
Height:    44px (slightly taller than typical 40px — gives breathing room)
Padding:   12px horizontal, 10px vertical
Border:    0.5px border-default
Radius:    6px
Focus:     border-strong + 3px accent ring at 30% opacity
```

### Badges (LIVE indicators, status)

```
Height:     22px
Padding:    4px 10px
Font size:  11px
Letter-spacing: 0.04em
Border radius: 999px (full pill)
```

### Section labels (the "ACTIVE SESSION" style)

```
Font:           11px
Color:          text-secondary
Text transform: uppercase
Letter spacing: 0.12em
Margin bottom:  12px
Font weight:    500
```

This label style is one of the editorial direction's signatures. Use it to introduce sections within a page.

---

## 7. Dark mode mechanics

We use CSS custom properties + the `dark:` variant in Tailwind for switching.

```css
:root {
  --bg-canvas: #faf8f3;
  --text-primary: #1f1f1c;
  /* ... light mode values */
}

[data-theme='dark'] {
  --bg-canvas: #14130f;
  --text-primary: #f0ece1;
  /* ... dark mode values */
}
```

User preference resolution:
1. If user has set theme → use it
2. Else → match `prefers-color-scheme` from OS
3. Default → light mode

Theme switching uses `next-themes` library — handles SSR, persistence, system preference all in one.

---

## 8. Voice & copy guidelines

Words matter as much as visuals. The copy choices reinforce the editorial direction.

### Do

- "Sign in to continue" (not "Sign in!")
- "Session complete." (not "Session complete! 🎉")
- "We couldn't load your data. Try refreshing." (specific, calm)
- "Round 4 of 10" (tabular, factual)
- "Your move" (direct)
- "You played as Player A" (clear)

### Don't

- Exclamation points unless something genuinely deserves one
- Emojis in functional UI (acceptable in user-generated content like chat)
- "Awesome!", "Great!", "Oops!" — generic SaaS-speak
- "Click here" — describe the action verb
- Jargon when plain language works

### Specific phrasings to lock in

```
- Sign in screen:        "Sign in"
- Empty practice list:   "You haven't played any practice rounds yet."
- Empty sessions list:   "No active sessions."
- Round timeout:         "Time's up. Your move was recorded as <move>."
- Score reveal:          "You scored <N> points this round."
- Strategy reveal:       "Your opponent was playing: <strategy>."
- Wrong guess:           "Not quite — they were playing <strategy>."
- Correct guess:         "Correct — they were playing <strategy>."
- Session complete:      "Session complete."
- Loading:               "Loading…" (with the proper ellipsis character, not three dots)
```

---

## 9. Iconography

**Library:** Lucide (works with shadcn/ui out of the box).

**Sizing:**
- Inline icons in body text: 14px
- Buttons: 16px
- Section headers: 20px
- Hero icons (rare): 24px

**Color:** inherits text color of parent. Never use icon-specific colors except for semantic states (success checkmark uses success color).

**Stroke width:** 1.5 (Lucide default is 2; 1.5 is more refined and matches our typography weight choices).

---

## 10. The 5% "delight" rule

Most UI is sober and functional. But pick 2-3 small moments to add craft:

1. **Score reveals.** When a round ends, the score animates in with a subtle counter (0 → 28 over 400ms). The serif numerals at large size feel celebratory.
2. **Strategy reveal.** When the bot's strategy is unmasked, fade in the name with a 1-line description in italic Fraunces.
3. **Sign-in success.** Just before redirect, brief "Welcome back, Raman." in display-lg.

Don't add "delight" to everything. Three moments per app is enough. More is exhausting.

---

## 11. What this system explicitly rejects

- Purple-to-pink gradients
- Glass morphism / translucent blur effects
- Drop shadows on cards
- Bouncy spring animations
- Emoji-laden empty states
- Heavy font weights (600, 700, 900)
- Pure black or pure white
- Generic SaaS phrases ("Welcome aboard!", "You're all set!")
- Inter as the only font
- 1px borders (use 0.5px)

These would all undermine the academic-publishing feel.

---

## 12. Implementation files (delivered in Drop 2)

```
src/
  config/
    design-tokens.ts          # all values from this doc as TS constants
    branding.ts               # app name, university name (configurable)
  app/
    globals.css               # CSS variables, font imports, base styles
  lib/
    fonts.ts                  # Next/Font setup for Fraunces + Inter Tight
  components/
    ui/                       # shadcn primitives, restyled to match tokens
    layout/
      page-header.tsx         # the section-label + display heading pattern
      surface.tsx             # the card primitive
```

Tailwind config maps the tokens into utility classes so we use `bg-canvas`, `text-secondary`, etc. directly in JSX.

# StrategyLab — Game Specification

This document supersedes earlier strategy/scenario assumptions. Based on
analysis of the original Wheeler/HBP simulation reference.

**IP note:** We use clean-room implementations of the underlying game
theory (public domain — Axelrod, Rapoport). We do match Wheeler's
strategy *names* because they're descriptive English words, not original
creative work. We do NOT copy his scenarios, UI text, or branding.

---

## The 8 strategies (Practice Mode)

These names match Wheeler's set. The behaviors are derived from the
underlying game theory.

```ts
type StrategyId =
  | 'cooperate'        // Always Cooperate
  | 'compete'          // Always Defect
  | 'grim_trigger'     // Cooperates until opponent defects once, then defects forever
  | 'grudge'           // Cooperates until opponent defects, then forgives only after 2 cooperations
  | 'random'           // 50/50 each round
  | 'slow_to_anger'    // Defects only after opponent defects 2x in a row
  | 'slow_to_trust'    // Defects until opponent cooperates 2x in a row
  | 'tit_for_tat'      // Cooperates first, then mirrors opponent's last move
```

### Display names + descriptions (shown in UI)

```ts
const STRATEGY_LABELS: Record<StrategyId, { name: string; description: string }> = {
  cooperate:     { name: 'COOPERATE',     description: 'Always cooperates.' },
  compete:       { name: 'COMPETE',       description: 'Always competes.' },
  grim_trigger:  { name: 'GRIM TRIGGER',  description: 'Cooperates until opponent competes, then never cooperates again.' },
  grudge:        { name: 'GRUDGE',        description: 'Cooperates until opponent competes, then cooperates again only when opponent cooperates twice in a row.' },
  random:        { name: 'RANDOM',        description: '50/50 chance of cooperating or competing regardless of prior moves.' },
  slow_to_anger: { name: 'SLOW TO ANGER', description: 'Cooperates until opponent competes twice in a row.' },
  slow_to_trust: { name: 'SLOW TO TRUST', description: 'Competes until opponent cooperates twice in a row, then cooperates.' },
  tit_for_tat:   { name: 'TIT FOR TAT',   description: "Cooperates first, then matches opponent's move for move." },
};
```

### Implementation contract

Each strategy is a pure function:

```ts
type Move = 'cooperate' | 'compete';

interface MoveContext {
  myMoves: Move[];          // my own move history
  opponentMoves: Move[];    // opponent's move history
  currentRound: number;     // 0-indexed
}

type Strategy = (ctx: MoveContext) => Move;
```

Strategies must be **deterministic given a seed** (for Random, accept an
RNG). This makes unit testing tractable.

---

## Schema migration needed

The existing migration uses these enum values:

```sql
'always_cooperate', 'always_compete', 'tit_for_tat', 'tit_for_two_tats',
'grim_trigger', 'pavlov', 'random', 'prober'
```

These need to be replaced with:

```sql
'cooperate', 'compete', 'tit_for_tat', 'grudge',
'grim_trigger', 'random', 'slow_to_anger', 'slow_to_trust'
```

Migration `0003_correct_strategy_names.sql` will be added in Drop 2.

---

## Practice Mode flow (3 tabs)

The student experience progresses through three phases shown as tabs:

### Tab 1: PREPARE

- Scenario context (chosen by instructor)
- Rules of the game
- Payoff matrix shown visually
- "Start" button to enter Tab 2

### Tab 2: MOVES & STRATEGY (main play)

Two-column layout:

**Left column — Game state**
- "Choose your move" — Cooperate (circle) and Compete (triangle) buttons
- "Move history" — table with Round / You / Counterpart, moves shown as colored shapes
- Running score

**Right column — Strategy deduction**
- "Counterpart's strategy" header
- "Click to eliminate strategies that you deem impossible" instruction
- List of all 8 strategies with descriptions
- Each strategy is **clickable to strike-through / dim** as the student eliminates it
- "Enter Strategy" button (prominent, becomes the primary CTA once one strategy remains, or any time the student is ready to commit)

### Tab 3: RESULTS

- Reveal of bot's actual strategy
- Whether student's guess was correct
- Final score
- Score breakdown by round
- "Play again" / "Return to dashboard" actions

### Mechanics

- Student sees only their own and counterpart's past moves
- Student can eliminate strategies any time
- Submitting a strategy guess ends the game (regardless of rounds remaining)
- Round count is configurable; default 10
- Practice Mode is **untimed** — no round timer (only Play Mode has timing)

---

## Move iconography

Following the original simulation's clarity-first visual language:

```
Cooperate: ●  filled circle
Compete:   ▲  filled triangle
```

In our editorial palette:

**Light mode:**
- Cooperate circle: deep teal-blue `#2d4a6b` (info color)
- Compete triangle: muted oxblood `#8b2d2d` (danger color)

**Dark mode:**
- Cooperate circle: soft blue `#6b8fc4`
- Compete triangle: soft red `#c46b6b`

These colors are deliberate semantic choices: cooperation reads as "trust/water/calm", competition as "warning/conflict/heat". They're also distinguishable by shape alone (accessibility).

Rendered as inline SVG, not emojis or shape characters.

Sizing:
- In move history table: 14px
- On move-choice buttons: 32px
- In score reveals: 24px

---

## Scenario system

Instructors choose from presets or write a custom scenario at session creation.

### Default presets (clean-room — DO NOT match HBP's set)

We need 3-4 generic options that cover different cooperation contexts.
**Do not use:** political campaign, hikers, condo neighbors (HBP's exact set).

Proposed clean-room presets:

```ts
const SCENARIO_PRESETS = [
  {
    id: 'no_scenario',
    name: 'No scenario',
    description: 'Pure abstract game. Cooperate or Compete.',
    flavor: null,
  },
  {
    id: 'duopoly',
    name: 'Two competing firms',
    description: 'Two firms in the same market. Cooperate = sustain prices. Compete = undercut.',
    flavor: 'You are one of two firms in a small market. Each round, you decide whether to maintain prices (cooperate) or undercut your rival (compete). Sustained cooperation grows the market for both; mutual undercutting shrinks it.',
  },
  {
    id: 'research_partners',
    name: 'Research partnership',
    description: 'Joint research project. Cooperate = share findings. Compete = withhold.',
    flavor: 'You and a counterpart are running parallel research projects with shared infrastructure. Each round, you choose whether to share findings (cooperate) or keep results private (compete) to gain competitive advantage.',
  },
  {
    id: 'supply_chain',
    name: 'Supplier negotiation',
    description: 'Long-term supplier relationship. Cooperate = transparent pricing. Compete = squeeze.',
    flavor: 'You are negotiating with a long-term supplier. Each round represents a contract renewal. Cooperate means transparent fair pricing; compete means leveraging power for short-term gain.',
  },
  {
    id: 'custom',
    name: 'Custom scenario',
    description: 'Instructor writes their own.',
    flavor: null, // filled by instructor
  },
];
```

These avoid HBP's set while covering similar pedagogical territory
(business competition, knowledge sharing, ongoing relationships).

---

## Round timing & defaults

Confirmed from "20-30 minute seat time" reference:

```ts
const DEFAULT_GAME_CONFIG = {
  numRounds: 10,
  roundSeconds: 30,        // play mode only
  groupSize: 4,            // play mode only
  bonusRoundsEnabled: false,
  bonusRounds: 2,
  bonusMultiplier: 2.0,
  scoringMode: 'pairwise', // default — instructor can switch to pooled
  payoffMatrix: {
    CC: [3, 3],
    CD: [0, 5],
    DC: [5, 0],
    DD: [1, 1],
  },
  defaultMoveOnTimeout: 'compete',
  revealIdentities: false,
};
```

A full Play Mode session: 10 rounds × 30s = 5 minutes of play, plus
~10-15 minutes of setup, debrief, and chat in bonus rounds. Fits the
20-30 minute target.

---

## Customization (instructor controls)

Confirmed feature parity with the reference:

| Setting | Type | Default | Notes |
|---|---|---|---|
| Number of rounds | int 5-30 | 10 | |
| Round length (Play Mode) | int 15-90 sec | 30 | |
| Bonus rounds | bool + count | false / 0 | |
| Bonus multiplier | float | 2.0 | |
| Reveal identities | bool | false | Show real names vs labels |
| Scenario | preset / custom | no_scenario | |
| Scoring mode | pooled / pairwise | pairwise | |
| Payoff matrix | 4 numbers | 3,3 / 0,5 / 5,0 / 1,1 | |
| Group size | int 3-6 | 4 | Play Mode only |
| Default on timeout | C / D | compete | |

---

## Reporting (Phase 4 — instructor console)

Confirmed feature parity:

- **Class view:** all sessions, all groups, summary stats
- **Group view:** per-round moves, scores, chat transcripts
- **Player view:** individual student's history across sessions

Plus our additions:

- Cooperation rate per student / per group / per session
- Score trajectory charts
- LLM-generated debriefs (Phase 5)
- CSV export

---

## What we're NOT copying

To respect IP boundaries:

- ❌ HBP's specific scenarios (political campaign, hikers, condo)
- ❌ HBP's UI copy / labels beyond strategy names (which are descriptive)
- ❌ HBP's color choices for moves (we use editorial palette)
- ❌ HBP's tab labels exactly — we use "Prepare / Play / Results" not "Prepare / Moves & Strategy / Results"
- ❌ Wheeler's name or HBP product reference anywhere in the product

## What we're matching for pedagogical fidelity

These are necessary for the game to teach the same concepts:

- ✓ The 8 strategy names (descriptive English, not creative IP)
- ✓ The strategy elimination mechanic (core pedagogy)
- ✓ Three-phase structure (PREPARE / PLAY / RESULTS)
- ✓ Shape-based move iconography (circle/triangle)
- ✓ Pooled and pairwise scoring options
- ✓ Bonus rounds with chat
- ✓ The customization options listed above

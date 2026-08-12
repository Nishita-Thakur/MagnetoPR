# Polarity — Co-op Charge Puzzle

A 2-player, same-keyboard co-op puzzle game built with vanilla JavaScript and
the HTML5 Canvas. Two players collect charge orbs to satisfy a gate
condition, meet at a co-op key, and reach the power terminal together —
all before the clock runs out.

## How to Play

| Player | Movement | Label |
|--------|----------|-------|
| Player 1 | `W` `A` `S` `D` | P1 |
| Player 2 | Arrow keys | P2 |

Both players share one keyboard and play on the same screen at the same time.

**Goal of every level:**
1. Collect orbs to satisfy the gate's charge condition (see below) — the
   gate opens (and can close again if the condition stops being true).
2. Both players stand on the **co-op key** at the same time to pick it up.
3. Both players reach the **power terminal** while holding the key to clear
   the level.

Get caught by a monster (Level 3) and it drains your charge back to 0 and
sends you back to your start point.

## Gate Rules

Every gate cares about **charge**, which players build up (or reduce) by
collecting orbs — orbs can be positive or negative. Across *all* levels, two
rules always apply:

- **Nonzero for both players** — each player's charge must be nonzero
  (positive *or* negative, just not exactly `0`). One player can't sit idle
  at 0 while the other does all the work.
- **Live re-evaluation** — the gate condition is checked every frame, so a
  gate can open *and close again* if charge changes (e.g. a monster drains
  a player mid-puzzle).

On top of that shared baseline, each level adds its own condition:

| Level | Orbs | Gate condition |
|-------|------|-----------------|
| **1** | Visible, mixed +/- values | P1's charge + P2's charge = **6** |
| **2** | Hidden (serial-numbered `#1`–`#8`), arithmetic progression 2,4,…,16 | P1's charge = P2's charge (equal, and nonzero) |
| **3** | Hidden (serial-numbered `#1`–`#6`), signed values −8,−4,−2,2,4,8 — plus two chaser monsters | P1's charge = P2's charge (equal, and nonzero) |

## Project Structure

```
.
├── index.html
├── style.css
├── js/
│   ├── input.js       # Keyboard handling for both players
│   ├── physics.js      # Circle-vs-wall collision, player-vs-player separation
│   ├── player.js        # Player entity (movement, charge, hit/reset)
│   ├── entities.js       # Orb, Wall, Door, Key, Goal, Monster
│   ├── levels.js          # Level 1–3 definitions (walls, orbs, gate config)
│   └── main.js             # Game loop, state machine, HUD, audio
└── audio/
    ├── 49447089-game-start-317318.mp3                    # played when a level starts
    ├── floraphonic-triangle-beep-long-6-185301.mp3        # played when a level is cleared
    ├── freesound_community-wrong-buzzer-6268.mp3          # played when the clock runs out
    └── puyopuyomegafan1234-winner-game-sound-404167.mp3   # played when the final level is won
```

> The `audio/` folder must sit next to `index.html` (a sibling of `js/`) —
> `main.js` loads the files with relative paths like `./audio/<file>.mp3`.

## Running Locally

No build step or dependencies — it's plain HTML/CSS/JS.

1. Clone the repo.
2. Make sure the four `.mp3` files above are in an `audio/` folder at the
   project root.
3. Serve the folder with any static file server (opening `index.html`
   directly can work, but a local server avoids browser autoplay/CORS
   quirks), e.g.:
   ```bash
   npx serve .
   # or
   python3 -m http.server
   ```
4. Open the served URL in a browser and enter both players' names to start.

## Controls Summary

- **Retry** button — rebuilds the current level (players, orbs, gate, key,
  terminal) without resetting the clock.
- Level fail (time runs out) sends both players back to **Level 1** with a
  fresh clock.

// ============================================================
// LEVELS
// World is a fixed 960x540 arena. Each level is built fresh
// via a factory function so replaying/advancing never reuses
// stale entity state.
// ============================================================

const WORLD_W = 960;
const WORLD_H = 540;

const WALL_THICKNESS = 24;

function perimeterWalls() {
    return [
        new Wall(0, 0, WORLD_W, WALL_THICKNESS),                      // top
        new Wall(0, WORLD_H - WALL_THICKNESS, WORLD_W, WALL_THICKNESS), // bottom
        new Wall(0, 0, WALL_THICKNESS, WORLD_H),                      // left
        new Wall(WORLD_W - WALL_THICKNESS, 0, WALL_THICKNESS, WORLD_H) // right
    ];
}

const GATE_X = 470;
const GATE_W = 22;

// --------------------------------------------------------------
// MYSTERY SERIAL-NUMBERED ORBS
// Each orb only shows its serial number (#1, #2, #3...) — its
// real charge value follows a progression the players have to
// work out for themselves by collecting orbs and watching their
// charge totals change.
//
// kind: "AP" -> value = a + (serial - 1) * d
// kind: "GP" -> value = a * r ^ (serial - 1)
// --------------------------------------------------------------

function buildProgressionOrbs(positions, kind, a, step) {

    return positions.map((pos, i) => {

        const serial = i + 1;

        const value =
            kind === "AP"
                ? a + (serial - 1) * step
                : a * Math.pow(step, serial - 1);

        return new Orb(pos.x, pos.y, value, `#${serial}`);
    });
}

const Levels = [

    // --------------------------------------------------------
    // LEVEL 1 — six +1 orbs, gate opens at 6
    // --------------------------------------------------------
    {
        name: "LEVEL 1",
        objective: "Collect charge (P1=6, P2=6, or combined=6) to open the gate.",
        timeLimit: 60,
        target: 6,
        build() {
            return {
                walls: [
                    ...perimeterWalls(),
                    new Wall(200, 140, 20, 260),
                    new Wall(320, 40, 20, 200),
                    new Wall(320, 340, 20, 160)
                ],
                orbs: [
                    new Orb(120, 90, 1),
                    new Orb(120, 450, 1),
                    new Orb(260, 270, 1),
                    new Orb(380, 100, 1),
                    new Orb(380, 440, 1),
                    new Orb(140, 270, 1)
                ],
                door: new Door(
                    GATE_X, WALL_THICKNESS, GATE_W, WORLD_H - WALL_THICKNESS * 2,
                    { mode: "target", target: 6 }
                ),
                key: new Key(650, 270),
                goal: new Goal(870, 210, 60, 120),
                p1Start: { x: 60, y: 240 },
                p2Start: { x: 60, y: 300 }
            };
        }
    },

    // --------------------------------------------------------
    // LEVEL 2 — Mystery orbs, Arithmetic Progression
    // Orbs only show a serial number. Real values follow
    // value = 2 + (serial-1)*2  ->  2, 4, 6, 8, 10, 12
    // Gate opens once P1's total charge equals P2's total charge.
    // --------------------------------------------------------
    {
        name: "LEVEL 2",
        objective: "Orbs are numbered, not valued — each hides an AP. Match P1's and P2's charge exactly to open the gate.",
        timeLimit: 90,
        build() {
            return {
                walls: [
                    ...perimeterWalls(),
                    new Wall(150, 40, 20, 180),
                    new Wall(150, 320, 20, 180),
                    new Wall(300, 200, 20, 140)
                ],
                orbs: buildProgressionOrbs(
                    [
                        { x: 100, y: 90 },
                        { x: 220, y: 90 },
                        { x: 100, y: 450 },
                        { x: 220, y: 450 },
                        { x: 380, y: 90 },
                        { x: 380, y: 450 }
                    ],
                    "AP",
                    2,  // first term
                    2   // common difference
                ),
                door: new Door(
                    GATE_X, WALL_THICKNESS, GATE_W, WORLD_H - WALL_THICKNESS * 2,
                    { mode: "equal" }
                ),
                key: new Key(650, 270),
                goal: new Goal(870, 210, 60, 120),
                p1Start: { x: 60, y: 240 },
                p2Start: { x: 60, y: 300 }
            };
        }
    },

    // --------------------------------------------------------
    // LEVEL 3 — Mystery orbs, Geometric Progression
    // Orbs only show a serial number. Real values follow
    // value = 1 * 2^(serial-1)  ->  1, 2, 4, 8
    // Gate opens once P1's total charge equals P2's total charge.
    // --------------------------------------------------------
    {
        name: "LEVEL 3",
        objective: "Same mystery-serial trick, now a GP. Match P1's and P2's charge exactly to open the gate.",
        timeLimit: 90,
        build() {
            return {
                walls: [
                    ...perimeterWalls(),
                    new Wall(120, 40, 20, 160),
                    new Wall(120, 340, 20, 160),
                    new Wall(260, 160, 20, 220),
                    new Wall(380, 40, 20, 140),
                    new Wall(380, 360, 20, 140)
                ],
                orbs: buildProgressionOrbs(
                    [
                        { x: 80, y: 90 },
                        { x: 80, y: 450 },
                        { x: 190, y: 270 },
                        { x: 320, y: 90 }
                    ],
                    "GP",
                    1,  // first term
                    2   // common ratio
                ),
                door: new Door(
                    GATE_X, WALL_THICKNESS, GATE_W, WORLD_H - WALL_THICKNESS * 2,
                    { mode: "equal" }
                ),
                key: new Key(650, 270),
                goal: new Goal(870, 210, 60, 120),
                p1Start: { x: 60, y: 240 },
                p2Start: { x: 60, y: 300 }
            };
        }
    }
];
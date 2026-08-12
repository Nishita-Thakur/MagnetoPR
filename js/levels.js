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
// real charge value (from the given progression) is only
// revealed once collected, via the HUD charge total.
// --------------------------------------------------------------

function buildSerialOrbs(positions, values) {

    return positions.map((pos, i) => {
        const serial = i + 1;
        return new Orb(pos.x, pos.y, values[i], `#${serial}`);
    });
}

const Levels = [

    // --------------------------------------------------------
    // LEVEL 1 — a wide spread of orbs with mixed positive and
    // negative values. Players pick whichever combination sums
    // to 6 for P1, P2, or the two combined.
    // --------------------------------------------------------
    {
        name: "LEVEL 1",
        objective: "Orbs carry mixed +/- values — collect a combination so P1, P2, or their combined total hits 6.",
        timeLimit: 60,
        build() {
            return {
                walls: [
                    ...perimeterWalls(),
                    new Wall(200, 140, 20, 260),
                    new Wall(320, 40, 20, 200),
                    new Wall(320, 340, 20, 160)
                ],
                orbs: [
                    new Orb(70, 70, 3),
                    new Orb(70, 470, -2),
                    new Orb(140, 270, 5),
                    new Orb(60, 270, 1),
                    new Orb(160, 400, 6),
                    new Orb(230, 270, -5),
                    new Orb(260, 90, -4),
                    new Orb(260, 460, 2),
                    new Orb(380, 80, -1),
                    new Orb(380, 460, 4),
                    new Orb(410, 150, 2),
                    new Orb(430, 350, -3)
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
    // LEVEL 2 — Mystery orbs, Arithmetic Progression.
    // Hidden values: 2, 4, 6, 8, 10, 12, 14, 16
    // Gate opens once P1's charge + P2's charge combined == 36
    // (e.g. 2+4+14+16, or 6+8+10+12 — any split works).
    // --------------------------------------------------------
    {
        name: "LEVEL 2",
        objective: "8 numbered orbs hide an AP (common difference 2). Get P1 + P2's combined charge to exactly 36.",
        timeLimit: 90,
        build() {
            return {
                walls: [
                    ...perimeterWalls(),
                    new Wall(150, 40, 20, 160),
                    new Wall(150, 300, 20, 200),
                    new Wall(300, 140, 20, 140),
                    new Wall(300, 360, 20, 140)
                ],
                orbs: buildSerialOrbs(
                    [
                        { x: 90, y: 80 },
                        { x: 200, y: 80 },
                        { x: 90, y: 270 },
                        { x: 380, y: 80 },
                        { x: 90, y: 460 },
                        { x: 200, y: 460 },
                        { x: 380, y: 460 },
                        { x: 380, y: 270 }
                    ],
                    [2, 4, 6, 8, 10, 12, 14, 16]
                ),
                door: new Door(
                    GATE_X, WALL_THICKNESS, GATE_W, WORLD_H - WALL_THICKNESS * 2,
                    { mode: "combinedTarget", target: 36 }
                ),
                key: new Key(650, 270),
                goal: new Goal(870, 210, 60, 120),
                p1Start: { x: 60, y: 240 },
                p2Start: { x: 60, y: 300 }
            };
        }
    },

    // --------------------------------------------------------
    // LEVEL 3 — Mystery orbs, signed progression.
    // Hidden values: -8, -4, -2, 2, 4, 8
    // Gate opens once P1 + P2's combined charge == 0.
    // A proper maze layout, patrolled by two slow chaser
    // monsters — get hit and you're drained back to your start.
    // --------------------------------------------------------
    {
        name: "LEVEL 3",
        objective: "6 numbered orbs hide -8,-4,-2,2,4,8. Get P1 + P2's combined charge to exactly 0 — and dodge the chasers.",
        timeLimit: 90,
        build() {
            return {
                walls: [
                    ...perimeterWalls(),

                    // Maze corridors (left play area, before the gate)
                    new Wall(110, 24, 20, 150),
                    new Wall(110, 250, 20, 150),
                    new Wall(200, 90, 20, 150),
                    new Wall(200, 330, 20, 150),
                    new Wall(290, 24, 20, 130),
                    new Wall(290, 230, 20, 180),
                    new Wall(380, 90, 20, 130),
                    new Wall(380, 310, 20, 180),
                    new Wall(150, 210, 90, 20),
                    new Wall(320, 300, 90, 20)
                ],
                orbs: buildSerialOrbs(
                    [
                        { x: 65, y: 80 },
                        { x: 65, y: 460 },
                        { x: 160, y: 270 },
                        { x: 250, y: 80 },
                        { x: 250, y: 460 },
                        { x: 430, y: 270 }
                    ],
                    [-8, -4, -2, 2, 4, 8]
                ),
                monsters: [
                    new Monster(250, 270),
                    new Monster(410, 100)
                ],
                door: new Door(
                    GATE_X, WALL_THICKNESS, GATE_W, WORLD_H - WALL_THICKNESS * 2,
                    { mode: "combinedTarget", target: 0 }
                ),
                key: new Key(650, 270),
                goal: new Goal(870, 210, 60, 120),
                p1Start: { x: 60, y: 240 },
                p2Start: { x: 60, y: 300 }
            };
        }
    }
];
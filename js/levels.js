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

const Levels = [

    // --------------------------------------------------------
    // LEVEL 1 — six +1 orbs, gate opens at 6
    // --------------------------------------------------------
    {
        name: "LEVEL 1",
        objective: "Collect charge (P1=6, P2=6, or combined=6) to open the gate.",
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
                door: new Door(GATE_X, WALL_THICKNESS, GATE_W, WORLD_H - WALL_THICKNESS * 2, 6),
                key: new Key(650, 270),
                goal: new Goal(870, 210, 60, 120),
                p1Start: { x: 60, y: 240 },
                p2Start: { x: 60, y: 300 }
            };
        }
    },

    // --------------------------------------------------------
    // LEVEL 2 — Arithmetic Progression orbs: 1,2,3,4,5,6
    // --------------------------------------------------------
    {
        name: "LEVEL 2",
        objective: "AP orbs (1,2,3,4,5,6) — combine any subset so P1, P2, or their sum hits 10.",
        target: 10,
        build() {
            return {
                walls: [
                    ...perimeterWalls(),
                    new Wall(150, 40, 20, 180),
                    new Wall(150, 320, 20, 180),
                    new Wall(300, 200, 20, 140)
                ],
                orbs: [
                    new Orb(100, 90, 1),
                    new Orb(220, 90, 2),
                    new Orb(100, 450, 3),
                    new Orb(220, 450, 4),
                    new Orb(380, 90, 5),
                    new Orb(380, 450, 6)
                ],
                door: new Door(GATE_X, WALL_THICKNESS, GATE_W, WORLD_H - WALL_THICKNESS * 2, 10),
                key: new Key(650, 270),
                goal: new Goal(870, 210, 60, 120),
                p1Start: { x: 60, y: 240 },
                p2Start: { x: 60, y: 300 }
            };
        }
    },

    // --------------------------------------------------------
    // LEVEL 3 — Geometric Progression orbs: 1,2,4,8
    // --------------------------------------------------------
    {
        name: "LEVEL 3",
        objective: "GP orbs (1,2,4,8) — combine any subset so P1, P2, or their sum hits 12.",
        target: 12,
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
                orbs: [
                    new Orb(80, 90, 1),
                    new Orb(80, 450, 2),
                    new Orb(190, 270, 4),
                    new Orb(320, 90, 8),
                    // A couple of decoys so the AP/GP choice matters
                    new Orb(320, 450, 1),
                    new Orb(420, 270, 2)
                ],
                door: new Door(GATE_X, WALL_THICKNESS, GATE_W, WORLD_H - WALL_THICKNESS * 2, 12),
                key: new Key(650, 270),
                goal: new Goal(870, 210, 60, 120),
                p1Start: { x: 60, y: 240 },
                p2Start: { x: 60, y: 300 }
            };
        }
    }
];
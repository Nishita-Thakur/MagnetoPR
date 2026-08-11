// ============================================================
// MAIN
// Game loop, canvas centering/scaling, level loading, and the
// overall gameplay state machine.
// ============================================================

console.log("MAIN.JS STARTED");

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const hud = document.getElementById("hud");
const chargeP1El = document.getElementById("charge-p1");
const chargeP2El = document.getElementById("charge-p2");
const levelNameEl = document.getElementById("level-name");
const objectiveEl = document.getElementById("objective-text");

const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlay-title");
const overlayText = document.getElementById("overlay-text");
const overlayBtn = document.getElementById("overlay-btn");

// Fixed internal render resolution — CSS handles scaling/centering.
canvas.width = WORLD_W;
canvas.height = WORLD_H;

let levelIndex = 0;
let level = null;

let p1 = new Player(0, 0, "#3d6fd6", "P1");
let p2 = new Player(0, 0, "#e0e6ee", "P2");

// "menu" | "playing" | "levelComplete" | "gameComplete"
let state = "menu";

// --------------------------------------------------------------
// CANVAS CENTERING / SCALING
// --------------------------------------------------------------

function resizeCanvas() {

    const hudHeight = hud.offsetHeight;

    const availW = window.innerWidth;
    const availH = window.innerHeight - hudHeight;

    const scale = Math.max(
        0.1,
        Math.min(availW / WORLD_W, availH / WORLD_H)
    );

    const dispW = WORLD_W * scale;
    const dispH = WORLD_H * scale;

    canvas.style.width = `${dispW}px`;
    canvas.style.height = `${dispH}px`;

    canvas.style.left = `${(availW - dispW) / 2}px`;
    canvas.style.top = `${hudHeight + (availH - dispH) / 2}px`;
}

window.addEventListener("resize", resizeCanvas);

// --------------------------------------------------------------
// LEVEL LOADING
// --------------------------------------------------------------

function loadLevel(index) {

    levelIndex = index;

    const def = Levels[index];
    level = def.build();

    p1.reset(level.p1Start.x, level.p1Start.y);
    p2.reset(level.p2Start.x, level.p2Start.y);

    levelNameEl.textContent = def.name;
    objectiveEl.textContent = def.objective;

    updateHUD();
}

function updateHUD() {
    chargeP1El.textContent = p1.charge;
    chargeP2El.textContent = p2.charge;
}

// --------------------------------------------------------------
// OVERLAY HELPERS
// --------------------------------------------------------------

function showOverlay(title, text, btnLabel) {
    overlayTitle.textContent = title;
    overlayText.textContent = text;
    overlayBtn.textContent = btnLabel;
    overlay.classList.remove("hidden");
}

function hideOverlay() {
    overlay.classList.add("hidden");
}

overlayBtn.addEventListener("click", () => {

    if (state === "menu") {
        state = "playing";
        loadLevel(0);
        hideOverlay();
        return;
    }

    if (state === "levelComplete") {
        const next = levelIndex + 1;

        if (next < Levels.length) {
            state = "playing";
            loadLevel(next);
            hideOverlay();
        } else {
            state = "gameComplete";
            showOverlay(
                "All Circuits Complete",
                "You and your partner powered every terminal. Well played.",
                "Play Again"
            );
        }
        return;
    }

    if (state === "gameComplete") {
        state = "playing";
        loadLevel(0);
        hideOverlay();
    }
});

// --------------------------------------------------------------
// UPDATE
// --------------------------------------------------------------

function update() {

    if (state !== "playing" || !level) return;

    const v1 = Input.p1Vector();
    const v2 = Input.p2Vector();

    const wallList = [
        ...level.walls,
        ...(level.door.asWallIfClosed() ? [level.door.asWallIfClosed()] : [])
    ];

    Physics.moveEntity(p1, v1.x * p1.speed, v1.y * p1.speed, wallList);
    Physics.moveEntity(p2, v2.x * p2.speed, v2.y * p2.speed, wallList);

    Physics.resolvePlayerCollision(p1, p2);

    Physics.clampToWorld(p1, WORLD_W, WORLD_H);
    Physics.clampToWorld(p2, WORLD_W, WORLD_H);

    p1.update();
    p2.update();

    // Orb collection
    for (const orb of level.orbs) {
        orb.update();
        orb.tryCollect(p1);
        orb.tryCollect(p2);
    }

    updateHUD();

    // Gate condition
    level.door.checkCondition(p1, p2);

    // Co-op key — only meaningful once players can reach it,
    // but the check itself is always safe to run.
    level.key.tryCollectTogether(p1, p2);

    // Win condition
    if (
        level.key.collected &&
        level.goal.contains(p1) &&
        level.goal.contains(p2)
    ) {

        state = "levelComplete";

        const isLast = levelIndex === Levels.length - 1;

        showOverlay(
            isLast ? "Final Terminal Powered" : `${Levels[levelIndex].name} Complete`,
            isLast
                ? "One more step to full completion..."
                : "Both players reached the power terminal.",
            isLast ? "Finish" : `Start ${Levels[levelIndex + 1].name}`
        );
    }
}

// --------------------------------------------------------------
// DRAW
// --------------------------------------------------------------

function draw() {

    ctx.clearRect(0, 0, WORLD_W, WORLD_H);

    // Faint circuit-grid backdrop
    drawGrid();

    if (!level) return;

    for (const wall of level.walls) wall.draw(ctx);

    level.door.draw(ctx);

    for (const orb of level.orbs) orb.draw(ctx);

    level.key.draw(ctx);

    const bothInGoal =
        level.key.collected &&
        level.goal.contains(p1) &&
        level.goal.contains(p2);

    level.goal.draw(ctx, bothInGoal);

    p1.draw(ctx);
    p2.draw(ctx);
}

function drawGrid() {

    ctx.save();
    ctx.strokeStyle = "rgba(44,58,82,0.25)";
    ctx.lineWidth = 1;

    const step = 40;

    for (let x = 0; x <= WORLD_W; x += step) {
        ctx.beginPath();
        ctx.moveTo(x + 0.5, 0);
        ctx.lineTo(x + 0.5, WORLD_H);
        ctx.stroke();
    }

    for (let y = 0; y <= WORLD_H; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(WORLD_W, y + 0.5);
        ctx.stroke();
    }

    ctx.restore();
}

// --------------------------------------------------------------
// LOOP
// --------------------------------------------------------------

function loop() {
    update();
    draw();
    requestAnimationFrame(loop);
}

// --------------------------------------------------------------
// BOOT
// --------------------------------------------------------------

Input.init();
resizeCanvas();

showOverlay(
    "Polarity",
    "A 2-player co-op charge puzzle. Collect charge, open the gate, meet at the key, and power the terminal together.",
    "Start Level 1"
);

requestAnimationFrame(loop);
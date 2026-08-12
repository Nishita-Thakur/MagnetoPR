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
const levelTimerEl = document.getElementById("level-timer");
const retryBtn = document.getElementById("retry-btn");

const overlay = document.getElementById("overlay");
const overlayBox = document.getElementById("overlay-box");
const overlayTitle = document.getElementById("overlay-title");
const overlayText = document.getElementById("overlay-text");
const overlayBtn = document.getElementById("overlay-btn");

const nameScreen = document.getElementById("name-screen");
const nameContinueBtn = document.getElementById("name-continue-btn");
const inputP1 = document.getElementById("input-p1");
const inputP2 = document.getElementById("input-p2");
const avatarP1 = document.getElementById("avatar-p1");
const avatarP2 = document.getElementById("avatar-p2");
const hudLabelP1 = document.getElementById("hud-label-p1");
const hudLabelP2 = document.getElementById("hud-label-p2");

// Fixed internal render resolution — CSS handles scaling/centering.
canvas.width = WORLD_W;
canvas.height = WORLD_H;

// --------------------------------------------------------------
// AUDIO — level-clear / level-lost stingers.
// Expects an "audio" folder living next to the "js" folder
// (i.e. as a sibling of index.html) with these two files in it.
// --------------------------------------------------------------

const sfxLevelClear = new Audio("./audio/floraphonic-triangle-beep-long-6-185301.mp3");
const sfxLevelLost = new Audio("./audio/freesound_community-wrong-buzzer-6268.mp3");
const sfxLevelStart = new Audio("./audio/49447089-game-start-317318.mp3");
const sfxGameWon = new Audio("./audio/puyopuyomegafan1234-winner-game-sound-404167.mp3");

function playSfx(audioEl) {
    audioEl.currentTime = 0;
    audioEl.play().catch(() => {
        // Autoplay can be blocked until the page has seen a user
        // gesture — harmless to ignore here since gameplay itself
        // already requires interaction (name entry / start button).
    });
}

let levelIndex = 0;
let level = null;

let timeRemaining = 0;

let p1 = new Player(0, 0, "#3d6fd6", "P1");
let p2 = new Player(0, 0, "#e0e6ee", "P2");

let p1FullName = "Player 1";
let p2FullName = "Player 2";

// "menu" | "playing" | "levelComplete" | "gameComplete" | "timeUp"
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
// NAME ENTRY
// A one-time screen shown before the instructions overlay so
// both players can identify themselves. The typed names are
// reduced to short initials for in-canvas labels/HUD, while
// the full names are kept for the end-of-game win screen.
// --------------------------------------------------------------

function getInitials(rawName) {

    const trimmed = rawName.trim();

    if (!trimmed) return null;

    const parts = trimmed.split(/\s+/);

    if (parts.length === 1) {
        return parts[0].slice(0, 2).toUpperCase();
    }

    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function updateAvatarPreview(inputEl, avatarEl, fallback) {
    avatarEl.textContent = getInitials(inputEl.value) || fallback;
}

inputP1.addEventListener("input", () => updateAvatarPreview(inputP1, avatarP1, "P1"));
inputP2.addEventListener("input", () => updateAvatarPreview(inputP2, avatarP2, "P2"));

function beginNameEntry() {

    const rawP1 = inputP1.value.trim();
    const rawP2 = inputP2.value.trim();

    p1FullName = rawP1 || "Player 1";
    p2FullName = rawP2 || "Player 2";

    const initialsP1 = getInitials(rawP1) || "P1";
    const initialsP2 = getInitials(rawP2) || "P2";

    p1.label = initialsP1;
    p2.label = initialsP2;

    hudLabelP1.textContent = `${initialsP1} · WASD`;
    hudLabelP2.textContent = `${initialsP2} · ARROWS`;

    nameScreen.classList.add("hidden");

    showOverlay(
        "Polarity",
        "A 2-player co-op charge puzzle. Collect charge, open the gate, meet at the key, and power the terminal together.",
        "Start Level 1"
    );
}

nameContinueBtn.addEventListener("click", beginNameEntry);

[inputP1, inputP2].forEach((el) => {
    el.addEventListener("keydown", (e) => {
        if (e.key === "Enter") beginNameEntry();
    });
});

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

    // A brand-new level gets a fresh clock at its own time limit.
    timeRemaining = def.timeLimit;

    playSfx(sfxLevelStart);

    updateHUD();
}

// --------------------------------------------------------------
// RETRY — rebuilds the current level's layout (players, orbs,
// gate, key, terminal all reset) but deliberately does NOT
// touch timeRemaining. The clock just keeps running.
// --------------------------------------------------------------

function retryLevel() {

    if (!level) return;

    const def = Levels[levelIndex];
    level = def.build();

    p1.reset(level.p1Start.x, level.p1Start.y);
    p2.reset(level.p2Start.x, level.p2Start.y);

    updateHUD();
}

retryBtn.addEventListener("click", () => {
    if (state === "playing") {
        retryLevel();
    }
});

function updateHUD() {
    chargeP1El.textContent = p1.charge;
    chargeP2El.textContent = p2.charge;
}

function formatTime(seconds) {

    const s = Math.max(0, Math.ceil(seconds));
    const m = Math.floor(s / 60);
    const rem = s % 60;

    return `${m}:${rem.toString().padStart(2, "0")}`;
}

function updateTimerDisplay() {

    levelTimerEl.textContent = formatTime(timeRemaining);
    levelTimerEl.classList.toggle("low-time", timeRemaining <= 15 && timeRemaining > 0);
}

// --------------------------------------------------------------
// OVERLAY HELPERS
// --------------------------------------------------------------

function showOverlay(title, text, btnLabel, variant = "default") {
    overlayTitle.textContent = title;
    overlayText.textContent = text;
    overlayBtn.textContent = btnLabel;
    overlay.classList.remove("hidden");
    overlayBox.classList.toggle("overlay-fail", variant === "fail");
    overlayBox.classList.toggle("overlay-win", variant === "win");
    retryBtn.classList.add("hidden");
}

function hideOverlay() {
    overlay.classList.add("hidden");
    overlayBox.classList.remove("overlay-fail");
    overlayBox.classList.remove("overlay-win");
    retryBtn.classList.remove("hidden");
}

overlayBtn.addEventListener("click", () => {

    if (state === "menu") {
        state = "playing";
        loadLevel(0);
        hideOverlay();
        startLoop();
        return;
    }

    if (state === "levelComplete") {
        const next = levelIndex + 1;

        if (next < Levels.length) {
            state = "playing";
            loadLevel(next);
            hideOverlay();
            startLoop();
        } else {
            state = "gameComplete";
            showOverlay(
                "You Won The Game!",
                `${p1FullName} & ${p2FullName} — every terminal powered, every gate cracked. Flawless co-op run.`,
                "Replay",
                "win"
            );
        }
        return;
    }

    if (state === "timeUp") {
        // Failure sends the players back to Level 1 entirely,
        // with a fresh clock for that level.
        state = "playing";
        loadLevel(0);
        hideOverlay();
        startLoop();
        return;
    }

    if (state === "gameComplete") {
        state = "playing";
        loadLevel(0);
        hideOverlay();
        startLoop();
    }
});

// --------------------------------------------------------------
// UPDATE
// --------------------------------------------------------------

function update(dt) {

    if (state !== "playing" || !level) return;

    timeRemaining -= dt;

    if (timeRemaining <= 0) {
        timeRemaining = 0;
        updateTimerDisplay();

        state = "timeUp";
        playSfx(sfxLevelLost);
        showOverlay(
            "Circuit Failed",
            "The clock ran out before both terminals lit up. The charge dissipated — try the sequence again from the start.",
            "Replay from Level 1",
            "fail"
        );
        stopLoop();
        return;
    }

    updateTimerDisplay();

    const v1 = Input.p1Vector();
    const v2 = Input.p2Vector();

    const wallList = [
        ...level.walls,
        ...(level.door.asWallIfClosed() ? [level.door.asWallIfClosed()] : [])
    ];

    // Baseline movement speeds were tuned per-frame at 60fps —
    // scale by dt so motion stays smooth and consistent no
    // matter the actual frame rate.
    const frameScale = dt * 60;

    Physics.moveEntity(p1, v1.x * p1.speed * frameScale, v1.y * p1.speed * frameScale, wallList);
    Physics.moveEntity(p2, v2.x * p2.speed * frameScale, v2.y * p2.speed * frameScale, wallList);

    Physics.resolvePlayerCollision(p1, p2);

    Physics.clampToWorld(p1, WORLD_W, WORLD_H);
    Physics.clampToWorld(p2, WORLD_W, WORLD_H);

    p1.update(dt);
    p2.update(dt);

    // Orb collection
    for (const orb of level.orbs) {
        orb.update();
        orb.tryCollect(p1);
        orb.tryCollect(p2);
    }

    updateHUD();

    // Monsters (Level 3): slow chasers that drain charge and
    // knock a caught player back to their start on contact.
    if (level.monsters) {
        for (const monster of level.monsters) {

            monster.update(dt, [p1, p2], wallList);

            const hitsP1 = Math.hypot(p1.x - monster.x, p1.y - monster.y) < p1.radius + monster.radius;
            const hitsP2 = Math.hypot(p2.x - monster.x, p2.y - monster.y) < p2.radius + monster.radius;

            // A hit sends the player home and zeroes their charge —
            // but the orbs that charge came from go back into play
            // instead of vanishing, so the combined-charge puzzle
            // never becomes unsolvable because of a monster tag.
            if (hitsP1 && p1.invulnerableTimer <= 0) {
                for (const orb of level.orbs) {
                    if (orb.collectedBy === p1) orb.release();
                }
                p1.hit();
            }

            if (hitsP2 && p2.invulnerableTimer <= 0) {
                for (const orb of level.orbs) {
                    if (orb.collectedBy === p2) orb.release();
                }
                p2.hit();
            }
        }
        updateHUD();
    }

    // Gate condition — the gate is re-evaluated live every frame
    // (see Door.checkCondition), so it can open AND close again as
    // charge changes. Remaining orbs are left in play rather than
    // being auto-collected, since they may still be needed to
    // reopen the gate later.
    const wasDoorOpen = level.door.open;
    const anyOrbCollected = level.orbs.some((o) => o.collected);
    level.door.checkCondition(p1, p2, { anyOrbCollected });

    // If the gate just slammed shut, anyone who had already
    // crossed to the far side gets sent back to their start —
    // they'll need to re-hit the target charge to open it again.
    if (wasDoorOpen && !level.door.open) {
        const gateFarEdge = level.door.x + level.door.w;
        if (p1.x > gateFarEdge) {
            p1.x = p1.startX;
            p1.y = p1.startY;
        }
        if (p2.x > gateFarEdge) {
            p2.x = p2.startX;
            p2.y = p2.startY;
        }
    }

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

        // The special "game won" sting plays only for the run that
        // actually finishes the game (clearing Level 3); every other
        // level clear gets the normal beep.
        playSfx(isLast ? sfxGameWon : sfxLevelClear);

        showOverlay(
            isLast ? "Final Terminal Powered" : `${Levels[levelIndex].name} Complete`,
            isLast
                ? "One more step to full completion..."
                : "Both players reached the power terminal.",
            isLast ? "Finish" : `Start ${Levels[levelIndex + 1].name}`
        );
        stopLoop();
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

    if (level.monsters) {
        for (const monster of level.monsters) monster.draw(ctx);
    }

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

let lastFrameTime = null;
let loopActive = false;

function loop(timestamp) {

    if (!loopActive) return;

    if (lastFrameTime === null) lastFrameTime = timestamp;

    const dt = Math.min(0.05, (timestamp - lastFrameTime) / 1000);
    lastFrameTime = timestamp;

    update(dt);
    draw();
    requestAnimationFrame(loop);
}

// Only the "playing" state needs a continuous render loop —
// every menu/overlay screen is static, so keeping the loop
// running behind them just burns CPU/GPU for nothing (and was
// the source of the name-entry screen feeling laggy, since its
// blur was being recomposited on every frame).
function startLoop() {
    if (loopActive) return;
    loopActive = true;
    lastFrameTime = null;
    requestAnimationFrame(loop);
}

function stopLoop() {
    loopActive = false;
}

// --------------------------------------------------------------
// BOOT
// --------------------------------------------------------------

Input.init();
resizeCanvas();

inputP1.focus();

// A single static paint for the empty arena behind the
// name-entry/instructions screens — the continuous loop only
// starts once gameplay actually begins (see startLoop()).
draw();
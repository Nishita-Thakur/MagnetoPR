const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const chargeP1El = document.getElementById("charge-p1");
const chargeP2El = document.getElementById("charge-p2");
const levelNameEl = document.getElementById("level-name");
const objectiveEl = document.getElementById("objective-text");

let W = 960;
let H = 540;

const keys = {};

window.addEventListener("keydown", e => {
    keys[e.code] = true;

    if (
        ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"]
        .includes(e.code)
    ) {
        e.preventDefault();
    }
});

window.addEventListener("keyup", e => {
    keys[e.code] = false;
});

class Player {
    constructor(x, y, color, id) {
        this.x = x;
        this.y = y;
        this.vx = 0;
        this.vy = 0;
        this.radius = 16;
        this.color = color;
        this.id = id;
        this.charge = 0;
    }

    update(up, down, left, right) {
        let dx = 0;
        let dy = 0;

        if (keys[up]) dy--;
        if (keys[down]) dy++;
        if (keys[left]) dx--;
        if (keys[right]) dx++;

        const len = Math.hypot(dx, dy);

        if (len > 0) {
            dx /= len;
            dy /= len;

            this.vx += dx * 0.7;
            this.vy += dy * 0.7;
        }

        this.vx *= 0.86;
        this.vy *= 0.86;

        const speed = Math.hypot(this.vx, this.vy);

        if (speed > 5) {
            this.vx = this.vx / speed * 5;
            this.vy = this.vy / speed * 5;
        }

        this.x += this.vx;
        this.y += this.vy;
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius + 5, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(61,111,214,0.12)";
        ctx.fill();

        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = "#0d1117";
        ctx.fill();

        ctx.lineWidth = 2.5;
        ctx.strokeStyle = this.color;
        ctx.stroke();

        ctx.fillStyle = "#eef2f7";
        ctx.font = "bold 11px Consolas";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        ctx.fillText(
            this.charge > 0 ? `+${this.charge}` : this.charge,
            this.x,
            this.y
        );

        ctx.font = "10px Consolas";
        ctx.fillStyle = "#9aa7b8";
        ctx.fillText(`P${this.id}`, this.x, this.y - 27);
    }
}

class Orb {
    constructor(x, y, value) {
        this.x = x;
        this.y = y;
        this.value = value;
        this.radius = 10;
        this.collected = false;
    }

    draw() {
        if (this.collected) return;

        ctx.beginPath();
        ctx.arc(this.x, this.y, 14, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(61,111,214,0.15)";
        ctx.fill();

        ctx.beginPath();
        ctx.arc(this.x, this.y, 10, 0, Math.PI * 2);
        ctx.fillStyle = "#3d6fd6";
        ctx.fill();

        ctx.strokeStyle = "#eef2f7";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = "#eef2f7";
        ctx.font = "bold 11px Consolas";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("+", this.x, this.y);
    }
}

class Wall {
    constructor(x, y, w, h) {
        this.x = x;
        this.y = y;
        this.w = w;
        this.h = h;
    }

    draw() {
        ctx.fillStyle = "#1a2230";
        ctx.fillRect(this.x, this.y, this.w, this.h);

        ctx.strokeStyle = "#2c3a52";
        ctx.lineWidth = 1;
        ctx.strokeRect(this.x, this.y, this.w, this.h);
    }
}

class Door {
    constructor() {
        this.x = 320;
        this.y = 240;
        this.w = 20;
        this.h = 60;
        this.open = false;
    }

    draw() {
        if (this.open) return;

        ctx.fillStyle = "#eef2f7";
        ctx.fillRect(this.x, this.y, this.w, this.h);

        ctx.strokeStyle = "#3d6fd6";
        ctx.lineWidth = 2;

        for (let y = this.y + 14; y < this.y + this.h; y += 14) {
            ctx.beginPath();
            ctx.moveTo(this.x, y);
            ctx.lineTo(this.x + this.w, y);
            ctx.stroke();
        }
    }
}

class Goal {
    constructor() {
        this.x = 860;
        this.y = 230;
        this.w = 60;
        this.h = 80;
    }

    draw() {
        ctx.fillStyle = "rgba(61,111,214,0.08)";
        ctx.fillRect(this.x, this.y, this.w, this.h);

        ctx.strokeStyle = "#3d6fd6";
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.strokeRect(this.x, this.y, this.w, this.h);
        ctx.setLineDash([]);
    }
}

class Key {
    constructor() {
        this.x = 700;
        this.y = 270;
    }

    draw() {
        ctx.strokeStyle = "#3d6fd6";
        ctx.lineWidth = 3;

        ctx.beginPath();
        ctx.arc(this.x - 5, this.y, 5, 0, Math.PI * 2);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x + 12, this.y);
        ctx.moveTo(this.x + 7, this.y);
        ctx.lineTo(this.x + 7, this.y + 5);
        ctx.stroke();
    }
}

const walls = [
    new Wall(0, 0, 960, 20),
    new Wall(0, 520, 960, 20),
    new Wall(0, 0, 20, 540),
    new Wall(940, 0, 20, 540),
    new Wall(300, 100, 20, 340)
];

const orbs = [
    new Orb(120, 120, 1),
    new Orb(180, 420, 1),
    new Orb(220, 200, 1),
    new Orb(250, 340, 1),
    new Orb(130, 460, 1),
    new Orb(200, 80, 1)
];

const door = new Door();
const key = new Key();
const goal = new Goal();

const p1 = new Player(60, 270, "#3d6fd6", 1);
const p2 = new Player(60, 340, "#eef2f7", 2);

levelNameEl.textContent = "LEVEL 1";
objectiveEl.textContent =
    "Collect 6 orbs to open the door and reach the goal.";

function circleRectCollision(player, wall) {
    const closestX = Math.max(
        wall.x,
        Math.min(player.x, wall.x + wall.w)
    );

    const closestY = Math.max(
        wall.y,
        Math.min(player.y, wall.y + wall.h)
    );

    const dx = player.x - closestX;
    const dy = player.y - closestY;

    const distance = Math.hypot(dx, dy);

    if (distance < player.radius) {
        if (distance === 0) return;

        const push = player.radius - distance;

        player.x += dx / distance * push;
        player.y += dy / distance * push;

        player.vx *= -0.2;
        player.vy *= -0.2;
    }
}

function collectOrbs(player) {
    for (const orb of orbs) {
        if (orb.collected) continue;

        const d = Math.hypot(
            player.x - orb.x,
            player.y - orb.y
        );

        if (d < player.radius + orb.radius) {
            orb.collected = true;
            player.charge += orb.value;
        }
    }
}

function clampPlayer(player) {
    player.x = Math.max(
        player.radius,
        Math.min(W - player.radius, player.x)
    );

    player.y = Math.max(
        player.radius,
        Math.min(H - player.radius, player.y)
    );
}

function update() {

    p1.update("KeyW", "KeyS", "KeyA", "KeyD");
    p2.update(
        "ArrowUp",
        "ArrowDown",
        "ArrowLeft",
        "ArrowRight"
    );

    for (const wall of walls) {
        circleRectCollision(p1, wall);
        circleRectCollision(p2, wall);
    }

    if (!door.open) {
        circleRectCollision(p1, door);
        circleRectCollision(p2, door);
    }

    collectOrbs(p1);
    collectOrbs(p2);

    if (p1.charge + p2.charge >= 6) {
        door.open = true;
    }

    clampPlayer(p1);
    clampPlayer(p2);

    chargeP1El.textContent = p1.charge;
    chargeP2El.textContent = p2.charge;
}

function drawGrid() {
    ctx.strokeStyle = "rgba(44,58,82,0.35)";
    ctx.lineWidth = 1;

    for (let x = 0; x <= W; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
    }

    for (let y = 0; y <= H; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
    }
}

function render() {

    const screenW = window.innerWidth;
    const screenH = window.innerHeight;

    ctx.setTransform(1, 0, 0, 1, 0, 0);

    ctx.fillStyle = "#05070a";
    ctx.fillRect(0, 0, screenW, screenH);

    const offsetX = Math.max(0, (screenW - W) / 2);
    const offsetY = Math.max(80, (screenH - H) / 2);

    ctx.save();

    ctx.translate(offsetX, offsetY);

    drawGrid();

    for (const wall of walls) {
        wall.draw();
    }

    door.draw();

    for (const orb of orbs) {
        orb.draw();
    }

    key.draw();
    goal.draw();

    p1.draw();
    p2.draw();

    ctx.strokeStyle = "#2c3a52";
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, W, H);

    ctx.restore();
}

function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;

    canvas.style.width = "100%";
    canvas.style.height = "100%";
}

window.addEventListener("resize", resize);

resize();

console.log("POLARITY GAME STARTED");

function gameLoop() {
    update();
    render();
    requestAnimationFrame(gameLoop);
}

gameLoop();
// ============================================================
// ENTITIES
// ============================================================


// ============================================================
// ORB
// ============================================================

class Orb {

    // displayLabel: if set, shown instead of the real charge
    // value (e.g. "#3" for a mystery serial-numbered orb whose
    // actual value the player only learns once they collect it).
    constructor(x, y, value, displayLabel = null) {
        this.x = x;
        this.y = y;
        this.value = value;
        this.displayLabel = displayLabel;
        this.radius = 10;
        this.collected = false;
        this.pulse = Math.random() * Math.PI * 2;
    }

    update() {
        this.pulse += 0.05;
    }

    tryCollect(player) {

        if (this.collected) return false;

        const distance = Math.hypot(
            player.x - this.x,
            player.y - this.y
        );

        if (distance < player.radius + this.radius) {

            this.collected = true;
            player.addCharge(this.value);

            return true;
        }

        return false;
    }

    draw(ctx) {

        if (this.collected) return;

        const glow = 3 + Math.sin(this.pulse) * 1.5;

        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius + glow, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(61,111,214,0.16)";
        ctx.fill();

        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = "#3d6fd6";
        ctx.fill();

        ctx.lineWidth = 2;
        ctx.strokeStyle = "#eef2f7";
        ctx.stroke();

        ctx.fillStyle = "#eef2f7";
        ctx.font = "bold 10px Consolas, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        ctx.fillText(
            this.displayLabel !== null
                ? this.displayLabel
                : (this.value > 0 ? `+${this.value}` : `${this.value}`),
            this.x,
            this.y
        );
    }
}


// ============================================================
// WALL
// ============================================================

class Wall {

    constructor(x, y, w, h) {
        this.x = x;
        this.y = y;
        this.w = w;
        this.h = h;
    }

    draw(ctx) {

        ctx.fillStyle = "#1a2230";
        ctx.fillRect(this.x, this.y, this.w, this.h);

        ctx.strokeStyle = "#2c3a52";
        ctx.lineWidth = 1;
        ctx.strokeRect(this.x + 0.5, this.y + 0.5, this.w - 1, this.h - 1);
    }
}


// ============================================================
// FULL HEIGHT GATE
// ============================================================

class Door {

    // config:
    //   { mode: "target", target: 6 }
    //     -> opens if P1 == target, OR P2 == target, OR P1+P2 == target
    //   { mode: "equal" }
    //     -> opens once P1 and P2 hold the exact same (nonzero) charge
    constructor(x, y, w, h, config) {

        this.x = x;
        this.y = y;
        this.w = w;
        this.h = h;

        this.mode = config.mode;
        this.target = config.target ?? null;

        this.open = false;
    }


    // --------------------------------------------------------
    // GATE CONDITION — once opened, it STAYS open.
    // --------------------------------------------------------

    checkCondition(p1, p2) {

        if (this.open) {
            return true;
        }

        if (this.mode === "target") {

            const p1HasTarget = p1.charge === this.target;
            const p2HasTarget = p2.charge === this.target;
            const combinedIsTarget = p1.charge + p2.charge === this.target;

            if (p1HasTarget || p2HasTarget || combinedIsTarget) {
                this.open = true;
            }

        } else if (this.mode === "equal") {

            if (p1.charge > 0 && p1.charge === p2.charge) {
                this.open = true;
            }
        }

        return this.open;
    }

    asWallIfClosed() {

        if (this.open) return null;

        return { x: this.x, y: this.y, w: this.w, h: this.h };
    }

    draw(ctx) {

        // ---- OPEN ----
        if (this.open) {

            ctx.strokeStyle = "rgba(61,111,214,0.25)";
            ctx.lineWidth = 1;
            ctx.setLineDash([4, 6]);

            ctx.beginPath();
            ctx.moveTo(this.x + this.w / 2, this.y);
            ctx.lineTo(this.x + this.w / 2, this.y + this.h);
            ctx.stroke();

            ctx.setLineDash([]);
            return;
        }

        // ---- CLOSED FULL HEIGHT GATE ----
        ctx.fillStyle = "#eef2f7";
        ctx.fillRect(this.x, this.y, this.w, this.h);

        ctx.strokeStyle = "#3d6fd6";
        ctx.lineWidth = 2;

        for (let y = this.y + 20; y < this.y + this.h; y += 25) {
            ctx.beginPath();
            ctx.moveTo(this.x, y);
            ctx.lineTo(this.x + this.w, y);
            ctx.stroke();
        }
    }
}


// ============================================================
// CO-OP KEY
// ============================================================

class Key {

    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.radius = 15;
        this.collected = false;
    }


    // --------------------------------------------------------
    // BOTH PLAYERS MUST BE AT THE KEY AT THE SAME TIME
    // --------------------------------------------------------

    tryCollectTogether(p1, p2) {

        if (this.collected) return false;

        const distanceP1 = Math.hypot(p1.x - this.x, p1.y - this.y);
        const distanceP2 = Math.hypot(p2.x - this.x, p2.y - this.y);

        const p1Touching = distanceP1 < p1.radius + this.radius;
        const p2Touching = distanceP2 < p2.radius + this.radius;

        if (p1Touching && p2Touching) {
            this.collected = true;
            return true;
        }

        return false;
    }

    draw(ctx) {

        if (this.collected) return;

        ctx.beginPath();
        ctx.arc(this.x, this.y, 28, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(61,111,214,0.06)";
        ctx.fill();

        ctx.strokeStyle = "#3d6fd6";
        ctx.lineWidth = 1;
        ctx.setLineDash([5, 5]);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.strokeStyle = "#3d6fd6";
        ctx.lineWidth = 3;

        ctx.beginPath();
        ctx.arc(this.x - 5, this.y, 6, 0, Math.PI * 2);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.lineTo(this.x + 15, this.y);
        ctx.moveTo(this.x + 8, this.y);
        ctx.lineTo(this.x + 8, this.y + 6);
        ctx.moveTo(this.x + 14, this.y);
        ctx.lineTo(this.x + 14, this.y + 6);
        ctx.stroke();

        ctx.fillStyle = "#9aa7b8";
        ctx.font = "10px Consolas, monospace";
        ctx.textAlign = "center";
        ctx.fillText("CO-OP KEY", this.x, this.y + 42);
    }
}


// ============================================================
// POWER TERMINAL
// ============================================================

class Goal {

    constructor(x, y, w, h) {
        this.x = x;
        this.y = y;
        this.w = w;
        this.h = h;
    }

    contains(entity) {
        return (
            entity.x >= this.x &&
            entity.x <= this.x + this.w &&
            entity.y >= this.y &&
            entity.y <= this.y + this.h
        );
    }

    draw(ctx, active) {

        ctx.fillStyle = active
            ? "rgba(61,111,214,0.18)"
            : "rgba(61,111,214,0.08)";
        ctx.fillRect(this.x, this.y, this.w, this.h);

        ctx.strokeStyle = "#3d6fd6";
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x, this.y, this.w, this.h);

        const cx = this.x + this.w / 2;
        const cy = this.y + this.h / 2;

        ctx.beginPath();
        ctx.arc(cx, cy, 18, 0, Math.PI * 2);
        ctx.fillStyle = "#0d1117";
        ctx.fill();

        ctx.strokeStyle = "#eef2f7";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = "#eef2f7";
        ctx.font = "bold 14px Consolas, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("P", cx, cy);

        ctx.font = "10px Consolas, monospace";
        ctx.fillStyle = "#9aa7b8";
        ctx.fillText("POWER TERMINAL", cx, this.y + this.h + 18);
    }
}
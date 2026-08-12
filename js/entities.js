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
        this.collectedBy = null;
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
            this.collectedBy = player;
            player.addCharge(this.value);

            return true;
        }

        return false;
    }

    // Puts the orb back into play, uncounted — used when a
    // monster drains the player who was holding its charge, so
    // that charge isn't permanently lost from the puzzle.
    release() {
        this.collected = false;
        this.collectedBy = null;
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
    //     -> opens once P1's charge + P2's charge combined == target
    //        (both players must individually hold nonzero charge —
    //        positive or negative, just not exactly 0 — so a single
    //        player can't hit the target alone while the other sits
    //        idle)
    //   { mode: "equal" }
    //     -> opens once P1 and P2 hold the exact same charge, and
    //        that shared charge is nonzero
    //   { mode: "combinedTarget", target: 36 }
    //     -> opens once P1's charge + P2's charge == target, with
    //        both players individually nonzero (requires at least
    //        one orb to have been collected, so a target of 0 can't
    //        trivially trigger at 0+0)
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
    // GATE CONDITION — re-checked live every call, so the gate
    // can open and close again as charge changes.
    // context.anyOrbCollected is only required by "combinedTarget".
    // --------------------------------------------------------

    checkCondition(p1, p2, context = {}) {

        // Re-evaluated fresh every call (not sticky) — the gate
        // opens AND closes live as charge changes, so collecting
        // or losing charge after the fact can shut it again.
        if (this.mode === "target") {

            // Both players must individually hold nonzero charge
            // (positive or negative, just not exactly 0) — one
            // player parked at 0 while the other carries the whole
            // target no longer opens it.
            this.open =
                p1.charge !== 0 &&
                p2.charge !== 0 &&
                p1.charge + p2.charge === this.target;

        } else if (this.mode === "equal") {

            this.open = p1.charge !== 0 && p1.charge === p2.charge;

        } else if (this.mode === "combinedTarget") {

            this.open =
                p1.charge !== 0 &&
                p2.charge !== 0 &&
                context.anyOrbCollected &&
                p1.charge + p2.charge === this.target;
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


// ============================================================
// MONSTER
// Slow, wall-aware chaser. Touching a player drains their
// charge and sends them back to their start point, with a
// brief invulnerability window afterward.
// ============================================================

class Monster {

    constructor(x, y, avoidPoints = []) {
        this.x = x;
        this.y = y;
        this.radius = 10; // smaller than before so it doesn't wedge/glitch in tight corridors
        this.speed = 1.05; // deliberately slower than player speed (slowed further so it's easier to dodge in tight corridors)
        this._mouth = 0;
        this._facing = 1;

        // Points (e.g. player spawn locations) this monster is
        // gently kept away from, so it can never camp on a
        // player's respawn spot and re-trigger hits in a loop.
        this.avoidPoints = avoidPoints;
        this.safeRadius = 70;
    }

    // Chases whichever player is currently nearer, sliding
    // along walls via the same collision system players use.
    // Movement is scaled by dt (relative to a 60fps baseline)
    // so chase speed stays consistent regardless of frame rate.
    update(dt, players, walls) {

        let target = players[0];
        let bestDist = Infinity;

        for (const p of players) {
            const d = Math.hypot(p.x - this.x, p.y - this.y);
            if (d < bestDist) {
                bestDist = d;
                target = p;
            }
        }

        const dx = target.x - this.x;
        const dy = target.y - this.y;
        const len = Math.hypot(dx, dy) || 1;

        const frameScale = dt * 60;

        const vx = (dx / len) * this.speed * frameScale;
        const vy = (dy / len) * this.speed * frameScale;

        if (vx !== 0) this._facing = vx > 0 ? 1 : -1;

        Physics.moveEntity(this, vx, vy, walls);

        // Push back out of any spawn safe-zone it wandered into.
        // Routed through Physics.moveEntity (as a movement delta,
        // rather than setting x/y directly) so the push itself gets
        // checked against the walls too — otherwise the monster
        // could be shoved straight into a wall and glitch/stick
        // right at the edge of the safe zone.
        for (const point of this.avoidPoints) {
            const d = Math.hypot(this.x - point.x, this.y - point.y);
            if (d < this.safeRadius) {
                const nx = (this.x - point.x) / (d || 1);
                const ny = (this.y - point.y) / (d || 1);
                const pushX = point.x + nx * this.safeRadius - this.x;
                const pushY = point.y + ny * this.safeRadius - this.y;
                Physics.moveEntity(this, pushX, pushY, walls);
            }
        }

        this._mouth += dt * 8;
    }

    draw(ctx) {

        const openness = (Math.sin(this._mouth) + 1) / 2; // 0..1
        const mouthAngle = 0.15 + openness * 0.55;

        const baseAngle = this._facing > 0 ? 0 : Math.PI;

        ctx.save();

        // Faint danger glow
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius + 5, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(217,112,79,0.14)";
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(this.x, this.y);
        ctx.arc(
            this.x,
            this.y,
            this.radius,
            baseAngle + mouthAngle,
            baseAngle - mouthAngle + Math.PI * 2
        );
        ctx.closePath();

        ctx.fillStyle = "#d9704f";
        ctx.fill();

        ctx.lineWidth = 2;
        ctx.strokeStyle = "#eef2f7";
        ctx.stroke();

        // Eye
        const eyeX = this.x + Math.cos(baseAngle + Math.PI / 2) * 4;
        const eyeY = this.y - this.radius * 0.4;

        ctx.beginPath();
        ctx.arc(eyeX, eyeY, 2, 0, Math.PI * 2);
        ctx.fillStyle = "#0d1117";
        ctx.fill();

        ctx.restore();
    }
}
// ============================================================
// PLAYER
// ============================================================

class Player {

    constructor(x, y, color, label) {

        this.x = x;
        this.y = y;

        this.radius = 14;
        this.speed = 4.2;

        this.color = color;
        this.label = label;

        this.charge = 0;

        // For a small squash/stretch juice effect when charge
        // changes.
        this._pulse = 0;

        // Brief invulnerability after a monster hit so contact
        // doesn't repeatedly re-trigger every frame.
        this.invulnerableTimer = 0;
        this.startX = x;
        this.startY = y;
    }

    addCharge(value) {
        this.charge += value;
        this._pulse = 1;
    }

    reset(x, y) {
        this.x = x;
        this.y = y;
        this.startX = x;
        this.startY = y;
        this.charge = 0;
        this._pulse = 0;
        this.invulnerableTimer = 0;
    }

    // Called when a monster catches this player: drains charge
    // and sends them back to their level start point.
    hit() {
        if (this.invulnerableTimer > 0) return;

        this.charge = 0;
        this.x = this.startX;
        this.y = this.startY;
        this.invulnerableTimer = 1.5;
        this._pulse = 1;
    }

    update(dt) {
        if (this._pulse > 0) {
            this._pulse = Math.max(0, this._pulse - 0.04);
        }
        if (this.invulnerableTimer > 0) {
            this.invulnerableTimer = Math.max(0, this.invulnerableTimer - (dt || 0));
        }
    }

    draw(ctx) {

        const bump = 1 + this._pulse * 0.35;

        ctx.save();

        if (this.invulnerableTimer > 0) {
            // Flicker while briefly invulnerable after a hit.
            ctx.globalAlpha = 0.4 + 0.4 * Math.abs(Math.sin(this.invulnerableTimer * 12));
        }

        // Outer glow
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius * bump + 6, 0, Math.PI * 2);
        ctx.fillStyle = this.color + "22";
        ctx.fill();

        // Body
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius * bump, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();

        ctx.lineWidth = 2;
        ctx.strokeStyle = "#eef2f7";
        ctx.stroke();

        // Direction-agnostic "core" dot for a bit of character
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius * bump * 0.35, 0, Math.PI * 2);
        ctx.fillStyle = "#eef2f7";
        ctx.fill();

        // Label above the player
        ctx.fillStyle = "#9aa7b8";
        ctx.font = "bold 10px Consolas, monospace";
        ctx.textAlign = "center";
        ctx.textBaseline = "alphabetic";
        ctx.fillText(this.label, this.x, this.y - this.radius - 10);

        ctx.restore();
    }
}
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
    }

    addCharge(value) {
        this.charge += value;
        this._pulse = 1;
    }

    reset(x, y) {
        this.x = x;
        this.y = y;
        this.charge = 0;
        this._pulse = 0;
    }

    update() {
        if (this._pulse > 0) {
            this._pulse = Math.max(0, this._pulse - 0.04);
        }
    }

    draw(ctx) {

        const bump = 1 + this._pulse * 0.35;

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
    }
}
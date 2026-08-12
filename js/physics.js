// ============================================================
// PHYSICS
// Circle (player) vs axis-aligned-rectangle (wall) collision,
// resolved per-axis so players slide along walls instead of
// sticking to them.
// ============================================================

const Physics = {

    // --------------------------------------------------------
    // Move a circular entity by (vx, vy), resolving collisions
    // against a list of rectangles {x, y, w, h}. Axes are
    // resolved separately so diagonal movement into a corner
    // still slides correctly.
    // --------------------------------------------------------

    moveEntity(entity, vx, vy, walls) {

        // ---- X axis ----
        entity.x += vx;

        for (const wall of walls) {
            this._resolveCircleRect(entity, wall, "x");
        }

        // ---- Y axis ----
        entity.y += vy;

        for (const wall of walls) {
            this._resolveCircleRect(entity, wall, "y");
        }

        // ---- SETTLE PASSES ----
        // The two blocks above resolve movement against walls one
        // axis at a time — that's what lets an entity slide along a
        // wall instead of sticking to it. But at a concave corner
        // (two walls meeting near a right angle), pushing an entity
        // out of wall A can shove it straight into wall B, and
        // nothing re-checks that. Without another look, the entity
        // can end up glitched/embedded right at that corner. These
        // extra resolve-only passes (no additional movement) let the
        // position converge to somewhere clear of every wall, not
        // just whichever one was checked last.
        for (let pass = 0; pass < 3; pass++) {
            for (const wall of walls) {
                this._resolveCircleRect(entity, wall, "x");
            }
            for (const wall of walls) {
                this._resolveCircleRect(entity, wall, "y");
            }
        }
    },

    _resolveCircleRect(entity, rect, axis) {

        const closestX = Math.max(
            rect.x,
            Math.min(entity.x, rect.x + rect.w)
        );

        const closestY = Math.max(
            rect.y,
            Math.min(entity.y, rect.y + rect.h)
        );

        const dx = entity.x - closestX;
        const dy = entity.y - closestY;

        const distSq = dx * dx + dy * dy;
        const r = entity.radius;

        if (distSq >= r * r) {
            return;
        }

        // Overlapping. Push the entity out along the axis
        // that was just moved on.
        if (axis === "x") {

            if (entity.x < closestX) {
                entity.x = rect.x - r;
            } else if (entity.x > closestX) {
                entity.x = rect.x + rect.w + r;
            } else {
                // Centered exactly on the rect on this axis —
                // push out based on which side has less overlap.
                const leftPush = entity.x - (rect.x - r);
                const rightPush = (rect.x + rect.w + r) - entity.x;
                entity.x += leftPush < rightPush ? -leftPush : rightPush;
            }

        } else {

            if (entity.y < closestY) {
                entity.y = rect.y - r;
            } else if (entity.y > closestY) {
                entity.y = rect.y + rect.h + r;
            } else {
                const topPush = entity.y - (rect.y - r);
                const bottomPush = (rect.y + rect.h + r) - entity.y;
                entity.y += topPush < bottomPush ? -topPush : bottomPush;
            }
        }
    },

    // --------------------------------------------------------
    // Keep two players from overlapping — gently repel them
    // apart along the line between their centers instead of
    // letting them stack.
    // --------------------------------------------------------

    resolvePlayerCollision(p1, p2) {

        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;

        const dist = Math.hypot(dx, dy) || 0.0001;
        const minDist = p1.radius + p2.radius;

        if (dist >= minDist) {
            return;
        }

        const overlap = minDist - dist;
        const nx = dx / dist;
        const ny = dy / dist;

        p1.x -= (nx * overlap) / 2;
        p1.y -= (ny * overlap) / 2;

        p2.x += (nx * overlap) / 2;
        p2.y += (ny * overlap) / 2;
    },

    // --------------------------------------------------------
    // Clamp an entity's center inside the world bounds so
    // nothing can be pushed off-screen by repel forces.
    // --------------------------------------------------------

    clampToWorld(entity, worldW, worldH) {

        entity.x = Math.max(
            entity.radius,
            Math.min(entity.x, worldW - entity.radius)
        );

        entity.y = Math.max(
            entity.radius,
            Math.min(entity.y, worldH - entity.radius)
        );
    }
};
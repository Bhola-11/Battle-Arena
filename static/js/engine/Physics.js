/**
 * Battle Arena - Physics Engine
 * 60 FPS deterministic physics integrator with wall-bounce and pushbox resolution.
 */

class Physics {
    static GRAVITY = 0.85;
    static TERMINAL_VELOCITY = 22;
    static GROUND_Y = 560;        // Floor level in canvas coordinate space
    static ARENA_MIN_X = 60;     // Left boundary
    static ARENA_MAX_X = 1220;   // Right boundary
    static GROUND_FRICTION = 0.82;
    static AIR_FRICTION = 0.98;

    static updateFighterPhysics(fighter) {
        // Apply vertical gravity if airborne
        if (!fighter.isGrounded) {
            fighter.velocity.y += Physics.GRAVITY;
            if (fighter.velocity.y > Physics.TERMINAL_VELOCITY) {
                fighter.velocity.y = Physics.TERMINAL_VELOCITY;
            }
            fighter.velocity.x *= Physics.AIR_FRICTION;
        } else {
            // Apply horizontal friction on ground
            fighter.velocity.x *= Physics.GROUND_FRICTION;
            if (Math.abs(fighter.velocity.x) < 0.05) {
                fighter.velocity.x = 0;
            }
        }

        // Integrate position
        fighter.position.add(fighter.velocity);

        // Ground collision & landing
        if (fighter.position.y >= Physics.GROUND_Y) {
            fighter.position.y = Physics.GROUND_Y;
            if (!fighter.isGrounded) {
                fighter.isGrounded = true;
                fighter.velocity.y = 0;
                fighter.onLand();
            }
        } else {
            fighter.isGrounded = false;
        }

        // Wall boundary collision & wall bounce mechanics
        if (fighter.position.x < Physics.ARENA_MIN_X) {
            fighter.position.x = Physics.ARENA_MIN_X;
            if (fighter.isInHitStun && Math.abs(fighter.velocity.x) > 6) {
                fighter.velocity.x = -fighter.velocity.x * 0.5; // Wall bounce
                fighter.triggerWallBounce();
            } else {
                fighter.velocity.x = 0;
            }
        } else if (fighter.position.x > Physics.ARENA_MAX_X) {
            fighter.position.x = Physics.ARENA_MAX_X;
            if (fighter.isInHitStun && Math.abs(fighter.velocity.x) > 6) {
                fighter.velocity.x = -fighter.velocity.x * 0.5; // Wall bounce
                fighter.triggerWallBounce();
            } else {
                fighter.velocity.x = 0;
            }
        }
    }

    static resolvePushboxes(f1, f2) {
        const b1 = f1.getPushboxBounds();
        const b2 = f2.getPushboxBounds();

        if (Box.intersects(b1, b2)) {
            const overlapX1 = b1.right - b2.x;
            const overlapX2 = b2.right - b1.x;
            const minOverlap = Math.min(overlapX1, overlapX2);

            const pushAmount = minOverlap / 2;
            if (f1.position.x < f2.position.x) {
                f1.position.x = Math.max(Physics.ARENA_MIN_X, f1.position.x - pushAmount);
                f2.position.x = Math.min(Physics.ARENA_MAX_X, f2.position.x + pushAmount);
            } else {
                f1.position.x = Math.min(Physics.ARENA_MAX_X, f1.position.x + pushAmount);
                f2.position.x = Math.max(Physics.ARENA_MIN_X, f2.position.x - pushAmount);
            }
        }
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Physics;
}

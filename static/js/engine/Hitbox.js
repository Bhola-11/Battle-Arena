/**
 * Battle Arena - Hitbox & Collision Detection Engine
 * Handles AABB Hurtbox, Hitbox, Pushbox, and Projectile Collision Matrix.
 */

const BoxType = {
    HURTBOX: 'hurtbox',     // Area vulnerable to enemy attacks
    HITBOX: 'hitbox',       // Offensive attack area with active frame windows
    PUSHBOX: 'pushbox',     // Physics boundary preventing fighter overlap
    PROJECTILE: 'projectile'// Detached kinetic energy hazard
};

class Box {
    constructor(offsetX, offsetY, width, height, type = BoxType.HURTBOX) {
        this.offsetX = offsetX;
        this.offsetY = offsetY;
        this.width = width;
        this.height = height;
        this.type = type;
        
        // Combat Attributes (Hitbox specific)
        this.damage = 0;
        this.hitstun = 15;        // Frames opponent is incapacitated
        this.blockstun = 8;       // Frames opponent is trapped in block
        this.knockback = new Vector2D(5, -4);
        this.hitStop = 6;         // Freeze frames on impact for juice
        this.isHeavy = false;
        this.isKnockdown = false;
        this.isArmorBreaking = false;
        this.unblockable = false;
        this.activeStartFrame = 0;
        this.activeEndFrame = 10;
        this.hasHit = false;      // Prevents multi-hitting on same frame unless multi-hit move
    }

    getBounds(ownerX, ownerY, facingDirection = 1) {
        // If facing left (-1), flip X offset relative to owner anchor
        const actualX = (facingDirection === 1) 
            ? ownerX + this.offsetX 
            : ownerX - this.offsetX - this.width;
        const actualY = ownerY + this.offsetY;
        
        return {
            x: actualX,
            y: actualY,
            width: this.width,
            height: this.height,
            right: actualX + this.width,
            bottom: actualY + this.height
        };
    }

    static intersects(b1, b2) {
        return (
            b1.x < b2.right &&
            b1.right > b2.x &&
            b1.y < b2.bottom &&
            b1.bottom > b2.y
        );
    }
}

class Projectile {
    constructor(config) {
        this.owner = config.owner;
        this.position = new Vector2D(config.x, config.y);
        this.velocity = new Vector2D(config.vx, config.vy);
        this.width = config.width || 36;
        this.height = config.height || 24;
        this.damage = config.damage || 45;
        this.hitstun = config.hitstun || 18;
        this.blockstun = config.blockstun || 10;
        this.knockback = config.knockback || new Vector2D(6, -3);
        this.color = config.color || '#FF5500';
        this.type = config.type || 'fireball'; // 'fireball', 'whirlwind', 'kunai', 'void'
        this.duration = config.duration || 120; // Frames before despawn
        this.age = 0;
        this.isAlive = true;
        this.facing = config.facing || 1;
        this.pierce = config.pierce || 1;
    }

    update() {
        if (!this.isAlive) return;
        this.position.add(this.velocity);
        this.age++;
        if (this.age >= this.duration) {
            this.isAlive = false;
        }
    }

    getBounds() {
        return {
            x: this.position.x - this.width / 2,
            y: this.position.y - this.height / 2,
            width: this.width,
            height: this.height,
            right: this.position.x + this.width / 2,
            bottom: this.position.y + this.height / 2
        };
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { BoxType, Box, Projectile };
}

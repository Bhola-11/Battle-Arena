/**
 * Battle Arena - Ignis: The Blaze Striker
 * Rushdown martial artist with blazing jabs, dragon uppercuts, fireballs, and nova kick.
 */

class Ignis extends FighterBase {
    constructor(config = {}) {
        super({
            id: config.id || 'p1',
            name: 'Ignis',
            characterCode: 'ignis',
            x: config.x || 320,
            facing: config.facing || 1,
            maxHealth: 1000,
            walkSpeed: 6.2,
            jumpPower: 16.5,
            defenseMultiplier: 1.0,
            superGainRate: 1.1,
            skinColors: config.skinColors || {
                primary: '#FF3366',
                secondary: '#FF9900',
                accent: '#FFEE00'
            }
        });

        this.initFrameData();
    }

    initFrameData() {
        // Light Attack (Flame Jab: Fast 5-frame startup, combo starter)
        const lightHitbox = new Box(15, -85, 55, 30, BoxType.HITBOX);
        lightHitbox.damage = 38;
        lightHitbox.hitstun = 14;
        lightHitbox.blockstun = 8;
        lightHitbox.knockback = new Vector2D(4, 0);
        lightHitbox.hitStop = 5;

        // Heavy Attack (Inferno Roundhouse: Heavy kick with knockback)
        const heavyHitbox = new Box(10, -90, 75, 45, BoxType.HITBOX);
        heavyHitbox.damage = 95;
        heavyHitbox.hitstun = 24;
        heavyHitbox.blockstun = 12;
        heavyHitbox.knockback = new Vector2D(9, -4);
        heavyHitbox.hitStop = 9;
        heavyHitbox.isHeavy = true;

        // Special 1 (Dragon Uppercut: Invincible anti-air rising flame strike)
        const shoryuHitbox = new Box(10, -110, 60, 110, BoxType.HITBOX);
        shoryuHitbox.damage = 135;
        shoryuHitbox.hitstun = 32;
        shoryuHitbox.blockstun = 14;
        shoryuHitbox.knockback = new Vector2D(6, -14);
        shoryuHitbox.hitStop = 11;
        shoryuHitbox.isHeavy = true;
        shoryuHitbox.isKnockdown = true;

        // Special 2 (Solar Flare Burst: Plasma projectile)
        const hadoHitbox = new Box(20, -75, 50, 40, BoxType.HITBOX);
        hadoHitbox.damage = 80;
        hadoHitbox.hitstun = 18;
        hadoHitbox.blockstun = 10;
        hadoHitbox.knockback = new Vector2D(7, -2);
        hadoHitbox.hitStop = 7;

        // Super Move (Cataclysm Nova Kick: High damage multi-stage strike)
        const superHitbox = new Box(10, -100, 95, 90, BoxType.HITBOX);
        superHitbox.damage = 290;
        superHitbox.hitstun = 45;
        superHitbox.blockstun = 20;
        superHitbox.knockback = new Vector2D(14, -8);
        superHitbox.hitStop = 16;
        superHitbox.isHeavy = true;
        superHitbox.isKnockdown = true;

        this.frameData = {
            [FighterState.LIGHT_ATTACK]: {
                startup: 4,
                active: 4,
                recovery: 8,
                totalFrames: 16,
                hitboxes: [lightHitbox]
            },
            [FighterState.HEAVY_ATTACK]: {
                startup: 8,
                active: 5,
                recovery: 14,
                totalFrames: 27,
                hitboxes: [heavyHitbox]
            },
            [FighterState.SPECIAL_1]: { // Dragon Uppercut
                startup: 5,
                active: 8,
                recovery: 18,
                totalFrames: 31,
                hitboxes: [shoryuHitbox]
            },
            [FighterState.SPECIAL_2]: { // Solar Flare Projectile
                startup: 10,
                active: 4,
                recovery: 16,
                totalFrames: 30,
                hitboxes: [hadoHitbox]
            },
            [FighterState.SUPER_MOVE]: { // Cataclysm Super
                startup: 6,
                active: 10,
                recovery: 25,
                totalFrames: 41,
                hitboxes: [superHitbox]
            }
        };
    }

    handleAttackState(input, opponent, particleEngine, soundFX) {
        // Custom physics during Dragon Uppercut
        if (this.currentState === FighterState.SPECIAL_1 && this.stateFrame === 5) {
            this.velocity.y = -14;
            this.velocity.x = this.facing * 4;
            if (particleEngine) {
                particleEngine.spawnHitSparks(this.position.x, this.position.y - 40, this.skinColors.accent, 16);
            }
        }

        // Spawn fireball on Special 2
        if (this.currentState === FighterState.SPECIAL_2 && this.stateFrame === 10 && particleEngine) {
            particleEngine.addProjectile(new Projectile({
                owner: this,
                x: this.position.x + this.facing * 35,
                y: this.position.y - 65,
                vx: this.facing * 9,
                vy: 0,
                width: 32,
                height: 24,
                damage: 85,
                hitstun: 20,
                blockstun: 10,
                color: this.skinColors.primary,
                type: 'fireball'
            }));
        }

        super.handleAttackState(input, opponent, particleEngine, soundFX);
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Ignis;
}

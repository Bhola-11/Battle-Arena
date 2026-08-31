/**
 * Battle Arena - Zephyr: The Gale Ronin
 * Agile swordmaster with superior mid-range reach, whirlwind projectile, and dash cuts.
 */

class Zephyr extends FighterBase {
    constructor(config = {}) {
        super({
            id: config.id || 'p2',
            name: 'Zephyr',
            characterCode: 'zephyr',
            x: config.x || 960,
            facing: config.facing || -1,
            maxHealth: 920,
            walkSpeed: 6.8,
            jumpPower: 17.0,
            defenseMultiplier: 0.92,
            superGainRate: 1.15,
            skinColors: config.skinColors || {
                primary: '#00E5FF',
                secondary: '#0077FF',
                accent: '#FFFFFF'
            }
        });

        this.initFrameData();
    }

    initFrameData() {
        // Light Attack (Quick Katana Slash: 80px reach)
        const lightHitbox = new Box(15, -80, 85, 30, BoxType.HITBOX);
        lightHitbox.damage = 42;
        lightHitbox.hitstun = 16;
        lightHitbox.blockstun = 9;
        lightHitbox.knockback = new Vector2D(5, -1);
        lightHitbox.hitStop = 6;

        // Heavy Attack (Crescent Moon Cleave: Massive 110px arc slash)
        const heavyHitbox = new Box(15, -100, 115, 60, BoxType.HITBOX);
        heavyHitbox.damage = 105;
        heavyHitbox.hitstun = 26;
        heavyHitbox.blockstun = 14;
        heavyHitbox.knockback = new Vector2D(10, -5);
        heavyHitbox.hitStop = 10;
        heavyHitbox.isHeavy = true;

        // Special 1 (Whirlwind Blade: Vortex projectile)
        const whirlHitbox = new Box(20, -70, 60, 50, BoxType.HITBOX);
        whirlHitbox.damage = 90;
        whirlHitbox.hitstun = 28;
        whirlHitbox.blockstun = 12;
        whirlHitbox.knockback = new Vector2D(4, -10);
        whirlHitbox.hitStop = 8;
        whirlHitbox.isKnockdown = true;

        // Special 2 (Mirage Gale Dash: Teleport dash slash through enemy)
        const dashCutHitbox = new Box(10, -85, 95, 45, BoxType.HITBOX);
        dashCutHitbox.damage = 115;
        dashCutHitbox.hitstun = 30;
        dashCutHitbox.blockstun = 15;
        dashCutHitbox.knockback = new Vector2D(12, -4);
        dashCutHitbox.hitStop = 12;
        dashCutHitbox.isHeavy = true;

        // Super Move (Thousand Petal Storm: Screen-wide spatial slashes)
        const superHitbox = new Box(-30, -110, 180, 120, BoxType.HITBOX);
        superHitbox.damage = 310;
        superHitbox.hitstun = 50;
        superHitbox.blockstun = 22;
        superHitbox.knockback = new Vector2D(16, -9);
        superHitbox.hitStop = 18;
        superHitbox.isHeavy = true;
        superHitbox.isKnockdown = true;

        this.frameData = {
            [FighterState.LIGHT_ATTACK]: {
                startup: 5,
                active: 4,
                recovery: 9,
                totalFrames: 18,
                hitboxes: [lightHitbox]
            },
            [FighterState.HEAVY_ATTACK]: {
                startup: 9,
                active: 6,
                recovery: 16,
                totalFrames: 31,
                hitboxes: [heavyHitbox]
            },
            [FighterState.SPECIAL_1]: { // Whirlwind Blade
                startup: 12,
                active: 5,
                recovery: 18,
                totalFrames: 35,
                hitboxes: [whirlHitbox]
            },
            [FighterState.SPECIAL_2]: { // Mirage Gale Dash
                startup: 6,
                active: 8,
                recovery: 14,
                totalFrames: 28,
                hitboxes: [dashCutHitbox]
            },
            [FighterState.SUPER_MOVE]: { // Thousand Petal Storm
                startup: 7,
                active: 12,
                recovery: 28,
                totalFrames: 47,
                hitboxes: [superHitbox]
            }
        };
    }

    handleAttackState(input, opponent, particleEngine, soundFX) {
        // Special 1 launches whirlwind projectile
        if (this.currentState === FighterState.SPECIAL_1 && this.stateFrame === 12 && particleEngine) {
            particleEngine.addProjectile(new Projectile({
                owner: this,
                x: this.position.x + this.facing * 40,
                y: this.position.y - 45,
                vx: this.facing * 7.5,
                vy: 0,
                width: 44,
                height: 48,
                damage: 90,
                hitstun: 28,
                blockstun: 12,
                color: this.skinColors.primary,
                type: 'whirlwind'
            }));
        }

        // Special 2 rapid forward dash
        if (this.currentState === FighterState.SPECIAL_2 && this.stateFrame >= 6 && this.stateFrame <= 14) {
            this.velocity.x = this.facing * 14;
            if (particleEngine && this.stateFrame % 2 === 0) {
                particleEngine.spawnHitSparks(this.position.x, this.position.y - 50, this.skinColors.primary, 4);
            }
        }

        super.handleAttackState(input, opponent, particleEngine, soundFX);
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Zephyr;
}

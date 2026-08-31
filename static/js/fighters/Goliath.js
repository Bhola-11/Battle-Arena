/**
 * Battle Arena - Goliath: The Titan Breaker
 * Heavy armored colossus with massive health, super armor, seismic slams, and crushing force.
 */

class Goliath extends FighterBase {
    constructor(config = {}) {
        super({
            id: config.id || 'p1',
            name: 'Goliath',
            characterCode: 'goliath',
            x: config.x || 300,
            facing: config.facing || 1,
            maxHealth: 1250,
            walkSpeed: 4.2,
            jumpPower: 14.5,
            defenseMultiplier: 1.35, // Takes 26% less damage
            superGainRate: 0.9,
            skinColors: config.skinColors || {
                primary: '#39FF14',
                secondary: '#208B10',
                accent: '#E5FF00'
            }
        });

        // Larger pushbox & hurtboxes
        this.pushbox = new Box(-30, -115, 60, 115, BoxType.PUSHBOX);
        this.hurtboxes = [
            new Box(-32, -120, 64, 120, BoxType.HURTBOX)
        ];

        this.hasSuperArmor = false;
        this.initFrameData();
    }

    initFrameData() {
        // Light Attack (Heavy Haymaker: 50 damage punch)
        const lightHitbox = new Box(15, -90, 70, 45, BoxType.HITBOX);
        lightHitbox.damage = 50;
        lightHitbox.hitstun = 18;
        lightHitbox.blockstun = 10;
        lightHitbox.knockback = new Vector2D(7, -2);
        lightHitbox.hitStop = 7;

        // Heavy Attack (Tectonic Overhead Crush: Armored high damage slam)
        const heavyHitbox = new Box(20, -110, 85, 75, BoxType.HITBOX);
        heavyHitbox.damage = 130;
        heavyHitbox.hitstun = 30;
        heavyHitbox.blockstun = 18;
        heavyHitbox.knockback = new Vector2D(12, -7);
        heavyHitbox.hitStop = 13;
        heavyHitbox.isHeavy = true;
        heavyHitbox.isKnockdown = true;

        // Special 1 (Seismic Ground Slam: Low shockwave along the ground)
        const slamHitbox = new Box(20, -40, 100, 40, BoxType.HITBOX);
        slamHitbox.damage = 110;
        slamHitbox.hitstun = 32;
        slamHitbox.blockstun = 14;
        slamHitbox.knockback = new Vector2D(8, -12);
        slamHitbox.hitStop = 10;
        slamHitbox.isKnockdown = true;

        // Special 2 (Titan Pile-Driver: Armored command grab)
        const grabHitbox = new Box(15, -95, 65, 80, BoxType.HITBOX);
        grabHitbox.damage = 160;
        grabHitbox.hitstun = 40;
        grabHitbox.blockstun = 20;
        grabHitbox.knockback = new Vector2D(10, -15);
        grabHitbox.hitStop = 15;
        grabHitbox.isHeavy = true;
        grabHitbox.unblockable = true;
        grabHitbox.isKnockdown = true;

        // Super Move (Armageddon Quake: World-ending kinetic burst)
        const superHitbox = new Box(10, -115, 140, 115, BoxType.HITBOX);
        superHitbox.damage = 360;
        superHitbox.hitstun = 55;
        superHitbox.blockstun = 25;
        superHitbox.knockback = new Vector2D(18, -11);
        superHitbox.hitStop = 20;
        superHitbox.isHeavy = true;
        superHitbox.isKnockdown = true;

        this.frameData = {
            [FighterState.LIGHT_ATTACK]: {
                startup: 7,
                active: 5,
                recovery: 12,
                totalFrames: 24,
                hitboxes: [lightHitbox]
            },
            [FighterState.HEAVY_ATTACK]: {
                startup: 13,
                active: 6,
                recovery: 20,
                totalFrames: 39,
                hitboxes: [heavyHitbox]
            },
            [FighterState.SPECIAL_1]: { // Seismic Slam
                startup: 14,
                active: 8,
                recovery: 22,
                totalFrames: 44,
                hitboxes: [slamHitbox]
            },
            [FighterState.SPECIAL_2]: { // Titan Pile-Driver
                startup: 9,
                active: 6,
                recovery: 20,
                totalFrames: 35,
                hitboxes: [grabHitbox]
            },
            [FighterState.SUPER_MOVE]: { // Armageddon Quake
                startup: 10,
                active: 14,
                recovery: 32,
                totalFrames: 56,
                hitboxes: [superHitbox]
            }
        };
    }

    handleAttackState(input, opponent, particleEngine, soundFX) {
        // Super armor during Heavy Attack startup
        if (this.currentState === FighterState.HEAVY_ATTACK && this.stateFrame < 13) {
            this.hasSuperArmor = true;
        } else {
            this.hasSuperArmor = false;
        }

        // Seismic slam screen shake and dust
        if (this.currentState === FighterState.SPECIAL_1 && this.stateFrame === 14 && particleEngine) {
            particleEngine.triggerScreenShake(14);
            particleEngine.spawnHitSparks(this.position.x + this.facing * 60, this.position.y - 10, this.skinColors.primary, 24, true);
        }

        super.handleAttackState(input, opponent, particleEngine, soundFX);
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Goliath;
}

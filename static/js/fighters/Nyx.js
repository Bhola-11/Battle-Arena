/**
 * Battle Arena - Nyx: The Shadow Weaver
 * Tactical dark assassin with multi-angle void projectiles, shadow snares, and gravity supers.
 */

class Nyx extends FighterBase {
    constructor(config = {}) {
        super({
            id: config.id || 'p2',
            name: 'Nyx',
            characterCode: 'nyx',
            x: config.x || 940,
            facing: config.facing || -1,
            maxHealth: 900,
            walkSpeed: 6.4,
            jumpPower: 16.8,
            defenseMultiplier: 0.95,
            superGainRate: 1.25,
            skinColors: config.skinColors || {
                primary: '#D000FF',
                secondary: '#7000FF',
                accent: '#FF00A0'
            }
        });

        this.initFrameData();
    }

    initFrameData() {
        // Light Attack (Shadow Kunai Strike)
        const lightHitbox = new Box(15, -85, 65, 30, BoxType.HITBOX);
        lightHitbox.damage = 36;
        lightHitbox.hitstun = 15;
        lightHitbox.blockstun = 8;
        lightHitbox.knockback = new Vector2D(5, -1);
        lightHitbox.hitStop = 5;

        // Heavy Attack (Dark Scythe Sweep)
        const heavyHitbox = new Box(15, -95, 90, 55, BoxType.HITBOX);
        heavyHitbox.damage = 98;
        heavyHitbox.hitstun = 26;
        heavyHitbox.blockstun = 13;
        heavyHitbox.knockback = new Vector2D(9, -6);
        heavyHitbox.hitStop = 10;
        heavyHitbox.isHeavy = true;

        // Special 1 (Void Shuriken Toss: Dual projectile)
        const shurikenHitbox = new Box(20, -75, 45, 35, BoxType.HITBOX);
        shurikenHitbox.damage = 75;
        shurikenHitbox.hitstun = 22;
        shurikenHitbox.blockstun = 10;
        shurikenHitbox.knockback = new Vector2D(6, -2);
        shurikenHitbox.hitStop = 7;

        // Special 2 (Umbral Spike Snare: Floor shadow spike)
        const spikeHitbox = new Box(70, -60, 60, 60, BoxType.HITBOX);
        spikeHitbox.damage = 110;
        spikeHitbox.hitstun = 35;
        spikeHitbox.blockstun = 15;
        spikeHitbox.knockback = new Vector2D(2, -14);
        spikeHitbox.hitStop = 12;
        spikeHitbox.isHeavy = true;
        spikeHitbox.isKnockdown = true;

        // Super Move (Void Singularity: Eclipse Nova)
        const superHitbox = new Box(0, -110, 160, 110, BoxType.HITBOX);
        superHitbox.damage = 320;
        superHitbox.hitstun = 52;
        superHitbox.blockstun = 24;
        superHitbox.knockback = new Vector2D(15, -10);
        superHitbox.hitStop = 18;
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
                recovery: 15,
                totalFrames: 28,
                hitboxes: [heavyHitbox]
            },
            [FighterState.SPECIAL_1]: { // Void Shuriken Toss
                startup: 9,
                active: 4,
                recovery: 17,
                totalFrames: 30,
                hitboxes: [shurikenHitbox]
            },
            [FighterState.SPECIAL_2]: { // Umbral Spike Snare
                startup: 12,
                active: 8,
                recovery: 20,
                totalFrames: 40,
                hitboxes: [spikeHitbox]
            },
            [FighterState.SUPER_MOVE]: { // Void Singularity
                startup: 8,
                active: 14,
                recovery: 30,
                totalFrames: 52,
                hitboxes: [superHitbox]
            }
        };
    }

    handleAttackState(input, opponent, particleEngine, soundFX) {
        // Special 1 throws dark kunai
        if (this.currentState === FighterState.SPECIAL_1 && this.stateFrame === 9 && particleEngine) {
            particleEngine.addProjectile(new Projectile({
                owner: this,
                x: this.position.x + this.facing * 35,
                y: this.position.y - 70,
                vx: this.facing * 10,
                vy: 0.5,
                width: 28,
                height: 18,
                damage: 75,
                hitstun: 22,
                blockstun: 10,
                color: this.skinColors.primary,
                type: 'kunai',
                facing: this.facing
            }));
        }

        // Special 2 spawns shadow floor spikes
        if (this.currentState === FighterState.SPECIAL_2 && this.stateFrame === 12 && particleEngine && opponent) {
            particleEngine.spawnHitSparks(
                this.position.x + this.facing * 90,
                Physics.GROUND_Y - 30,
                this.skinColors.primary,
                20,
                true
            );
        }

        super.handleAttackState(input, opponent, particleEngine, soundFX);
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Nyx;
}

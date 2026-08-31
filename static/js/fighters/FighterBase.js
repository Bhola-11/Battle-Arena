/**
 * Battle Arena - FighterBase Master Fighting State Machine
 * Deterministic frame-by-frame combat engine, cancel windows, and hitbox dispatcher.
 */

const FighterState = {
    IDLE: 'IDLE',
    WALK: 'WALK',
    DASH: 'DASH',
    JUMP: 'JUMP',
    CROUCH: 'CROUCH',
    BLOCK: 'BLOCK',
    LIGHT_ATTACK: 'LIGHT_ATTACK',
    HEAVY_ATTACK: 'HEAVY_ATTACK',
    SPECIAL_1: 'SPECIAL_1',
    SPECIAL_2: 'SPECIAL_2',
    SUPER_MOVE: 'SUPER_MOVE',
    HIT_STUN: 'HIT_STUN',
    BLOCK_STUN: 'BLOCK_STUN',
    KNOCKDOWN: 'KNOCKDOWN',
    WAKEUP: 'WAKEUP',
    VICTORY: 'VICTORY',
    DEFEAT: 'DEFEAT'
};

class FighterBase {
    constructor(config) {
        this.id = config.id || 'p1';
        this.name = config.name || 'Fighter';
        this.characterCode = config.characterCode || 'ignis';
        this.facing = config.facing || 1; // 1 = Right, -1 = Left
        this.position = new Vector2D(config.x || 300, Physics.GROUND_Y);
        this.velocity = new Vector2D(0, 0);

        // Vitals
        this.maxHealth = config.maxHealth || 1000;
        this.health = this.maxHealth;
        this.recentDamageTaken = 0;
        this.recentDamageDecayTimer = 0;

        // Stamina & Super Meter
        this.maxStamina = 100;
        this.stamina = 100;
        this.superMeter = 0; // 0 to 100
        this.maxSuperMeter = 100;

        // State Machine
        this.currentState = FighterState.IDLE;
        this.stateFrame = 0;
        this.stateDuration = 0;
        this.isGrounded = true;
        this.isBlocking = false;
        this.isCrouching = false;
        this.hasHitOpponentThisMove = false;
        this.canCancelIntoSpecial = false;
        this.canCancelIntoSuper = false;

        // Visual effects & juice
        this.hitFlashFrames = 0;
        this.skinColors = config.skinColors || {
            primary: '#FF3366',
            secondary: '#FF9900',
            accent: '#FFEE00'
        };

        // Stats & Scalings
        this.walkSpeed = config.walkSpeed || 5.5;
        this.jumpPower = config.jumpPower || 16.5;
        this.defenseMultiplier = config.defenseMultiplier || 1.0;
        this.superGainRate = config.superGainRate || 1.0;

        // Pushbox & Hurtbox
        this.pushbox = new Box(-20, -100, 40, 100, BoxType.PUSHBOX);
        this.hurtboxes = [
            new Box(-22, -105, 44, 105, BoxType.HURTBOX)
        ];
        this.activeHitboxes = [];

        // Frame Data Dictionary (Implemented in child classes)
        this.frameData = {};

        // Combo Tracking
        this.currentComboCount = 0;
        this.currentComboDamage = 0;
        this.comboResetTimer = 0;
    }

    update(input, opponent, particleEngine, soundFX) {
        this.stateFrame++;

        // Flash timer
        if (this.hitFlashFrames > 0) this.hitFlashFrames--;

        // Stamina regen
        if (this.currentState !== FighterState.BLOCK && this.stamina < this.maxStamina) {
            this.stamina = Math.min(this.maxStamina, this.stamina + 0.35);
        }

        // Combo decay
        if (this.comboResetTimer > 0) {
            this.comboResetTimer--;
            if (this.comboResetTimer <= 0) {
                this.currentComboCount = 0;
                this.currentComboDamage = 0;
            }
        }

        // Process current state
        this.handleState(input, opponent, particleEngine, soundFX);

        // Apply physics
        Physics.updateFighterPhysics(this);
    }

    handleState(input, opponent, particleEngine, soundFX) {
        switch (this.currentState) {
            case FighterState.IDLE:
            case FighterState.WALK:
                this.handleNeutralState(input, opponent, particleEngine, soundFX);
                break;
            case FighterState.JUMP:
                this.handleJumpState(input, opponent, particleEngine, soundFX);
                break;
            case FighterState.CROUCH:
                this.handleCrouchState(input, opponent, particleEngine, soundFX);
                break;
            case FighterState.BLOCK:
                this.handleBlockState(input, opponent);
                break;
            case FighterState.LIGHT_ATTACK:
            case FighterState.HEAVY_ATTACK:
            case FighterState.SPECIAL_1:
            case FighterState.SPECIAL_2:
            case FighterState.SUPER_MOVE:
                this.handleAttackState(input, opponent, particleEngine, soundFX);
                break;
            case FighterState.HIT_STUN:
            case FighterState.BLOCK_STUN:
                this.handleStunState();
                break;
            case FighterState.KNOCKDOWN:
                this.handleKnockdownState();
                break;
            case FighterState.WAKEUP:
                this.handleWakeupState();
                break;
            default:
                break;
        }
    }

    handleNeutralState(input, opponent, particleEngine, soundFX) {
        // Auto turn to face opponent in neutral
        if (opponent) {
            this.facing = (this.position.x < opponent.position.x) ? 1 : -1;
        }

        // Check for attack inputs
        if (input.superMove && this.superMeter >= 100) {
            this.changeState(FighterState.SUPER_MOVE);
            this.superMeter = 0;
            if (soundFX) soundFX.playSuperFlash();
            if (particleEngine) particleEngine.spawnSuperFlash(this.position.x, this.position.y - 60, this.skinColors.primary);
            return;
        }
        if (input.special) {
            if (input.down) {
                this.changeState(FighterState.SPECIAL_2);
            } else {
                this.changeState(FighterState.SPECIAL_1);
            }
            if (soundFX) soundFX.playSpecialWhoosh();
            return;
        }
        if (input.heavy) {
            this.changeState(FighterState.HEAVY_ATTACK);
            return;
        }
        if (input.light) {
            this.changeState(FighterState.LIGHT_ATTACK);
            return;
        }

        // Jump
        if (input.up && this.isGrounded) {
            this.velocity.y = -this.jumpPower;
            if (input.left) this.velocity.x = -this.walkSpeed * 0.9;
            if (input.right) this.velocity.x = this.walkSpeed * 0.9;
            this.changeState(FighterState.JUMP);
            if (particleEngine) particleEngine.spawnLandingDust(this.position.x, this.position.y);
            return;
        }

        // Crouch / Block
        if (input.down && this.isGrounded) {
            this.changeState(FighterState.CROUCH);
            return;
        }

        if (input.block && this.isGrounded && this.stamina > 10) {
            this.changeState(FighterState.BLOCK);
            return;
        }

        // Walk movement
        if (input.left) {
            this.velocity.x = -this.walkSpeed;
            this.changeState(FighterState.WALK);
        } else if (input.right) {
            this.velocity.x = this.walkSpeed;
            this.changeState(FighterState.WALK);
        } else {
            this.changeState(FighterState.IDLE);
        }
    }

    handleJumpState(input, opponent, particleEngine, soundFX) {
        if (input.light && this.currentState !== FighterState.LIGHT_ATTACK) {
            this.changeState(FighterState.LIGHT_ATTACK);
        } else if (input.heavy && this.currentState !== FighterState.HEAVY_ATTACK) {
            this.changeState(FighterState.HEAVY_ATTACK);
        }
    }

    handleCrouchState(input, opponent, particleEngine, soundFX) {
        if (!input.down) {
            this.changeState(FighterState.IDLE);
            return;
        }
        if (input.light) {
            this.changeState(FighterState.LIGHT_ATTACK);
            return;
        }
        if (input.heavy) {
            this.changeState(FighterState.HEAVY_ATTACK);
            return;
        }
    }

    handleBlockState(input, opponent) {
        if (!input.block || this.stamina <= 0) {
            this.changeState(FighterState.IDLE);
            return;
        }
        this.stamina = Math.max(0, this.stamina - 0.15);
    }

    handleAttackState(input, opponent, particleEngine, soundFX) {
        const moveData = this.frameData[this.currentState];
        if (!moveData) {
            this.changeState(FighterState.IDLE);
            return;
        }

        // Cancel windows
        if (this.hasHitOpponentThisMove) {
            if (this.canCancelIntoSuper && input.superMove && this.superMeter >= 100) {
                this.changeState(FighterState.SUPER_MOVE);
                this.superMeter = 0;
                if (soundFX) soundFX.playSuperFlash();
                if (particleEngine) particleEngine.spawnSuperFlash(this.position.x, this.position.y - 60, this.skinColors.primary);
                return;
            }
            if (this.canCancelIntoSpecial && input.special) {
                this.changeState(input.down ? FighterState.SPECIAL_2 : FighterState.SPECIAL_1);
                if (soundFX) soundFX.playSpecialWhoosh();
                return;
            }
        }

        // Spawn hitboxes during active frames
        if (this.stateFrame >= moveData.startup && this.stateFrame < moveData.startup + moveData.active) {
            this.activeHitboxes = moveData.hitboxes || [];
        } else {
            this.activeHitboxes = [];
        }

        // Recovery end
        if (this.stateFrame >= moveData.totalFrames) {
            this.activeHitboxes = [];
            this.changeState(this.isGrounded ? FighterState.IDLE : FighterState.JUMP);
        }
    }

    handleStunState() {
        if (this.stateFrame >= this.stateDuration) {
            this.changeState(this.isGrounded ? FighterState.IDLE : FighterState.JUMP);
        }
    }

    handleKnockdownState() {
        if (this.stateFrame >= 35) {
            this.changeState(FighterState.WAKEUP);
        }
    }

    handleWakeupState() {
        if (this.stateFrame >= 15) {
            this.changeState(FighterState.IDLE);
        }
    }

    changeState(newState, duration = 0) {
        this.currentState = newState;
        this.stateFrame = 0;
        this.stateDuration = duration;
        this.hasHitOpponentThisMove = false;
        this.canCancelIntoSpecial = false;
        this.canCancelIntoSuper = false;
        if (newState !== FighterState.LIGHT_ATTACK &&
            newState !== FighterState.HEAVY_ATTACK &&
            newState !== FighterState.SPECIAL_1 &&
            newState !== FighterState.SPECIAL_2 &&
            newState !== FighterState.SUPER_MOVE) {
            this.activeHitboxes = [];
        }
    }

    onLand() {
        if (this.currentState === FighterState.JUMP) {
            this.changeState(FighterState.IDLE);
        }
    }

    triggerWallBounce() {
        this.velocity.y = -8;
    }

    takeHit(hitbox, attacker, particleEngine, soundFX) {
        // Check if blocking
        const isFacingAttacker = (this.facing === 1 && attacker.position.x < this.position.x) ||
                                 (this.facing === -1 && attacker.position.x > this.position.x);

        if (this.currentState === FighterState.BLOCK && isFacingAttacker && !hitbox.unblockable) {
            // Block successfully
            const blockDamage = Math.max(1, Math.floor(hitbox.damage * 0.15));
            this.health = Math.max(0, this.health - blockDamage);
            this.stamina = Math.max(0, this.stamina - 15);
            this.superMeter = Math.min(this.maxSuperMeter, this.superMeter + 3);
            attacker.superMeter = Math.min(attacker.maxSuperMeter, attacker.superMeter + 4);

            this.changeState(FighterState.BLOCK_STUN, hitbox.blockstun);
            this.velocity.x = -this.facing * 4;

            if (soundFX) soundFX.playBlock();
            if (particleEngine) particleEngine.spawnBlockSparks(this.position.x, this.position.y - 60);
            return 'blocked';
        }

        // Clean Hit connected
        const rawDamage = hitbox.damage / this.defenseMultiplier;
        // Combo damage scaling: 100%, 85%, 72%, 60%, 50% min
        const comboScaling = Math.max(0.4, 1.0 - (attacker.currentComboCount * 0.12));
        const finalDamage = Math.max(2, Math.floor(rawDamage * comboScaling));

        this.health = Math.max(0, this.health - finalDamage);
        this.hitFlashFrames = 6;

        // Attacker rewards
        attacker.hasHitOpponentThisMove = true;
        attacker.canCancelIntoSpecial = true;
        attacker.canCancelIntoSuper = true;
        attacker.currentComboCount++;
        attacker.currentComboDamage += finalDamage;
        attacker.comboResetTimer = 55;
        attacker.superMeter = Math.min(attacker.maxSuperMeter, attacker.superMeter + (hitbox.isHeavy ? 12 : 6) * attacker.superGainRate);
        this.superMeter = Math.min(this.maxSuperMeter, this.superMeter + 4);

        // Knockback and hit reaction
        if (hitbox.isKnockdown || this.health <= 0 || !this.isGrounded) {
            this.velocity.x = this.facing * -hitbox.knockback.x * 1.2;
            this.velocity.y = hitbox.knockback.y;
            this.changeState(FighterState.KNOCKDOWN);
        } else {
            this.velocity.x = this.facing * -hitbox.knockback.x;
            this.changeState(FighterState.HIT_STUN, hitbox.hitstun);
        }

        // Audio & Visual Juiciness
        if (particleEngine) {
            particleEngine.triggerHitStop(hitbox.hitStop || 6);
            particleEngine.triggerScreenShake(hitbox.isHeavy ? 10 : 5);
            particleEngine.spawnHitSparks(
                this.position.x,
                this.position.y - 60,
                attacker.skinColors.accent,
                hitbox.isHeavy ? 20 : 12,
                hitbox.isHeavy
            );
        }

        if (soundFX) {
            if (hitbox.isHeavy) soundFX.playHeavyHit();
            else soundFX.playLightHit();
        }

        return 'hit';
    }

    getPushboxBounds() {
        return this.pushbox.getBounds(this.position.x, this.position.y, this.facing);
    }

    getHurtboxBounds() {
        return this.hurtboxes.map(h => h.getBounds(this.position.x, this.position.y, this.facing));
    }

    getHitboxBounds() {
        return this.activeHitboxes.map(hb => hb.getBounds(this.position.x, this.position.y, this.facing));
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { FighterState, FighterBase };
}

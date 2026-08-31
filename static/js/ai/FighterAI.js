/**
 * Battle Arena - FighterAI Intelligent Agent
 * Multi-difficulty, archetype-driven AI with reaction buffers and combo punish trees.
 */

class FighterAI {
    constructor(fighter, difficulty = 'normal', personality = 'balanced') {
        this.fighter = fighter;
        this.difficulty = difficulty.toLowerCase();
        this.personality = personality.toLowerCase();
        
        // Difficulty parameters
        this.reactionDelay = 14;      // Frames before registering opponent move
        this.blockProbability = 0.55;  // Chance to block incoming attacks
        this.antiAirProbability = 0.6; // Chance to anti-air jumping player
        this.comboExecutionSkill = 0.7;// Chance to complete optimal combo
        this.aggressionFactor = 0.5;   // 0 = defensive turtler, 1 = hyper rushdown

        this.configureDifficulty();
        this.configurePersonality();

        this.decisionTimer = 0;
        this.currentIntent = {
            left: false,
            right: false,
            up: false,
            down: false,
            light: false,
            heavy: false,
            special: false,
            superMove: false,
            block: false
        };

        this.reactionBuffer = [];
        this.buildBehaviorTree();
    }

    configureDifficulty() {
        switch (this.difficulty) {
            case 'easy':
                this.reactionDelay = 26;
                this.blockProbability = 0.22;
                this.antiAirProbability = 0.15;
                this.comboExecutionSkill = 0.25;
                break;
            case 'normal':
                this.reactionDelay = 14;
                this.blockProbability = 0.55;
                this.antiAirProbability = 0.60;
                this.comboExecutionSkill = 0.65;
                break;
            case 'hard':
                this.reactionDelay = 7;
                this.blockProbability = 0.85;
                this.antiAirProbability = 0.88;
                this.comboExecutionSkill = 0.90;
                break;
            case 'expert':
                this.reactionDelay = 2;
                this.blockProbability = 0.96;
                this.antiAirProbability = 0.98;
                this.comboExecutionSkill = 0.99;
                break;
        }
    }

    configurePersonality() {
        switch (this.personality) {
            case 'defensive':
                this.aggressionFactor = 0.2;
                this.blockProbability = Math.min(0.98, this.blockProbability + 0.15);
                break;
            case 'aggressive':
                this.aggressionFactor = 0.85;
                this.comboExecutionSkill = Math.min(1.0, this.comboExecutionSkill + 0.1);
                break;
            case 'combo':
                this.aggressionFactor = 0.65;
                this.comboExecutionSkill = 1.0;
                break;
            case 'balanced':
            default:
                this.aggressionFactor = 0.5;
                break;
        }
    }

    buildBehaviorTree() {
        // Master Behavior Tree for AI decision making
        this.tree = new BTSelector([
            // 1. Super Move Punish / Finisher
            new BTSequence([
                new BTCondition(ctx => ctx.self.superMeter >= 100 && ctx.dist < 180 && ctx.oppInHitStun),
                new BTAction(ctx => {
                    ctx.intent.superMove = true;
                    return NodeStatus.SUCCESS;
                })
            ]),

            // 2. Anti-Air when player is jumping towards AI
            new BTSequence([
                new BTCondition(ctx => !ctx.opp.isGrounded && ctx.dist < 160 && Math.random() < this.antiAirProbability),
                new BTAction(ctx => {
                    ctx.intent.special = true; // Trigger anti-air dragon upper / slash
                    return NodeStatus.SUCCESS;
                })
            ]),

            // 3. Block incoming active attack
            new BTSequence([
                new BTCondition(ctx => ctx.oppIsAttacking && ctx.dist < 200 && Math.random() < this.blockProbability),
                new BTAction(ctx => {
                    ctx.intent.block = true;
                    if (ctx.opp.currentState === FighterState.CROUCH) {
                        ctx.intent.down = true; // Low block
                    }
                    return NodeStatus.SUCCESS;
                })
            ]),

            // 4. Combo Link / Cancel into Special on clean hit
            new BTSequence([
                new BTCondition(ctx => ctx.self.hasHitOpponentThisMove && ctx.self.canCancelIntoSpecial),
                new BTAction(ctx => {
                    if (Math.random() < this.comboExecutionSkill) {
                        ctx.intent.special = true;
                        if (Math.random() < 0.4) ctx.intent.down = true;
                    }
                    return NodeStatus.SUCCESS;
                })
            ]),

            // 5. Close Range Pressure (Poke / Heavy / Throw)
            new BTSequence([
                new BTCondition(ctx => ctx.dist < 100 && ctx.self.isGrounded),
                new BTAction(ctx => {
                    const roll = Math.random();
                    if (roll < 0.45) {
                        ctx.intent.light = true;
                    } else if (roll < 0.8) {
                        ctx.intent.heavy = true;
                    } else {
                        ctx.intent.special = true;
                    }
                    return NodeStatus.SUCCESS;
                })
            ]),

            // 6. Mid-Range Neutral & Spacing
            new BTSequence([
                new BTCondition(ctx => ctx.dist >= 100 && ctx.dist < 320),
                new BTAction(ctx => {
                    const isFacingRight = ctx.self.position.x < ctx.opp.position.x;
                    const roll = Math.random();

                    if (roll < this.aggressionFactor) {
                        // Advance forward
                        if (isFacingRight) ctx.intent.right = true;
                        else ctx.intent.left = true;
                        
                        if (Math.random() < 0.25) ctx.intent.light = true;
                    } else if (roll < 0.75) {
                        // Projectile zone
                        ctx.intent.special = true;
                        ctx.intent.down = (Math.random() < 0.5);
                    } else {
                        // Backdash / retreat spacing
                        if (isFacingRight) ctx.intent.left = true;
                        else ctx.intent.right = true;
                    }
                    return NodeStatus.SUCCESS;
                })
            ]),

            // 7. Long Range Approach
            new BTAction(ctx => {
                const isFacingRight = ctx.self.position.x < ctx.opp.position.x;
                if (isFacingRight) ctx.intent.right = true;
                else ctx.intent.left = true;

                // Long range projectile
                if (Math.random() < 0.35) {
                    ctx.intent.special = true;
                }
                return NodeStatus.SUCCESS;
            })
        ]);
    }

    update(opponent) {
        // Reset intent
        this.currentIntent = {
            left: false,
            right: false,
            up: false,
            down: false,
            light: false,
            heavy: false,
            special: false,
            superMove: false,
            block: false
        };

        if (!opponent) return this.currentIntent;

        const distance = Math.abs(this.fighter.position.x - opponent.position.x);
        const oppIsAttacking = (
            opponent.currentState === FighterState.LIGHT_ATTACK ||
            opponent.currentState === FighterState.HEAVY_ATTACK ||
            opponent.currentState === FighterState.SPECIAL_1 ||
            opponent.currentState === FighterState.SPECIAL_2 ||
            opponent.currentState === FighterState.SUPER_MOVE
        );
        const oppInHitStun = (opponent.currentState === FighterState.HIT_STUN);

        const context = {
            self: this.fighter,
            opp: opponent,
            dist: distance,
            oppIsAttacking: oppIsAttacking,
            oppInHitStun: oppInHitStun,
            intent: this.currentIntent
        };

        // Evaluate tree
        this.tree.evaluate(context);

        return this.currentIntent;
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = FighterAI;
}

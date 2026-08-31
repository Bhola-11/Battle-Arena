/**
 * Battle Arena - Master Game Orchestrator
 * Connects Canvas loop, Physics, Fighters, AI, Particle FX, Audio, and Telemetry Reporting.
 */

class ArenaMatchManager {
    constructor(config) {
        this.canvas = document.getElementById('battleCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.config = config;

        // Canvas Virtual Dimensions (1280 x 720)
        this.canvas.width = 1280;
        this.canvas.height = 720;

        // Subsystems
        this.particleEngine = new ParticleEngine();
        this.soundFX = window.soundFX || new SoundFX();
        this.hud = new HUD();
        this.inputDisplayP1 = new InputDisplay('left');
        this.inputDisplayP2 = new InputDisplay('right');
        this.trainingOverlay = new TrainingOverlay();

        // Round & Match State
        this.matchMode = config.mode || 'ai'; // 'local', 'ai', 'training'
        this.isTraining = (this.matchMode === 'training' || config.isTraining);
        this.roundNumber = 1;
        this.p1RoundsWon = 0;
        this.p2RoundsWon = 0;
        this.roundTimer = 99;
        this.timerTicks = 0;
        this.gameState = 'INTRO'; // 'INTRO', 'FIGHT', 'ROUND_OVER', 'MATCH_OVER', 'PAUSED'
        this.stateTimer = 0;
        this.matchStartTime = Date.now();
        this.matchTelemetry = {
            events: [],
            p1_inputs_count: 0,
            p2_inputs_count: 0,
            p1_specials_used: 0,
            p1_supers_used: 0,
            p1_blocks_count: 0
        };

        // Instantiate Fighters
        this.p1 = this.createFighter(config.p1Code, 'p1', 320, 1, config.p1Skin);
        this.p2 = this.createFighter(config.p2Code, 'p2', 960, -1, config.p2Skin);

        // Instantiate AI if against AI
        this.ai = (this.matchMode === 'ai') 
            ? new FighterAI(this.p2, config.aiDifficulty || 'normal', config.aiPersonality || 'balanced') 
            : null;

        // Keyboard Controller States
        this.keys = {};
        this.p1Input = {};
        this.p2Input = {};

        // Training mode dummy behavior
        this.trainingDummyMode = 'stand'; // 'stand', 'crouch', 'jump', 'block_all', 'ai'

        this.initInputListeners();
        this.startIntroCountdown();
    }

    createFighter(code, id, x, facing, skinCode) {
        const fighterMap = {
            'ignis': Ignis,
            'zephyr': Zephyr,
            'goliath': Goliath,
            'nyx': Nyx
        };
        const FighterClass = fighterMap[code.toLowerCase()] || Ignis;
        return new FighterClass({ id, x, facing });
    }

    initInputListeners() {
        window.addEventListener('keydown', (e) => {
            this.keys[e.code] = true;
            this.soundFX.ensureContext();
            if (!this.soundFX.musicPlaying && this.gameState !== 'MATCH_OVER') {
                this.soundFX.startMusic();
            }
            if (e.code === 'KeyP') this.togglePause();
            if (e.code === 'KeyH') this.trainingOverlay.showHitboxes = !this.trainingOverlay.showHitboxes;
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.code] = false;
        });
    }

    pollInputs() {
        // Player 1: WASD + F, G, R, Space, C
        this.p1Input = {
            left: !!(this.keys['KeyA']),
            right: !!(this.keys['KeyD']),
            up: !!(this.keys['KeyW']),
            down: !!(this.keys['KeyS']),
            light: !!(this.keys['KeyF']),
            heavy: !!(this.keys['KeyG']),
            special: !!(this.keys['KeyR']),
            superMove: !!(this.keys['Space']),
            block: !!(this.keys['KeyC'])
        };

        if (this.p1Input.light || this.p1Input.heavy || this.p1Input.special || this.p1Input.superMove) {
            this.matchTelemetry.p1_inputs_count++;
            if (this.p1Input.special) this.matchTelemetry.p1_specials_used++;
            if (this.p1Input.superMove) this.matchTelemetry.p1_supers_used++;
            if (this.p1Input.block) this.matchTelemetry.p1_blocks_count++;
        }
        this.inputDisplayP1.recordInput(this.p1Input);

        // Player 2: Local 2P (Arrows + Numpad/JKL) OR AI Agent
        if (this.matchMode === 'local') {
            this.p2Input = {
                left: !!(this.keys['ArrowLeft']),
                right: !!(this.keys['ArrowRight']),
                up: !!(this.keys['ArrowUp']),
                down: !!(this.keys['ArrowDown']),
                light: !!(this.keys['Numpad4'] || this.keys['KeyJ']),
                heavy: !!(this.keys['Numpad5'] || this.keys['KeyK']),
                special: !!(this.keys['Numpad6'] || this.keys['KeyL']),
                superMove: !!(this.keys['Numpad0'] || this.keys['KeyI']),
                block: !!(this.keys['Numpad1'] || this.keys['KeyU'])
            };
            this.inputDisplayP2.recordInput(this.p2Input);
        } else if (this.ai) {
            this.p2Input = this.ai.update(this.p1);
            this.inputDisplayP2.recordInput(this.p2Input);
        } else if (this.isTraining) {
            this.p2Input = this.getTrainingDummyInput();
        }
    }

    getTrainingDummyInput() {
        if (this.trainingDummyMode === 'block_all') return { block: true, left: false, right: false, up: false, down: false, light: false, heavy: false, special: false, superMove: false };
        if (this.trainingDummyMode === 'crouch') return { down: true, block: false, left: false, right: false, up: false, light: false, heavy: false, special: false, superMove: false };
        if (this.trainingDummyMode === 'jump') return { up: (this.p2.isGrounded), block: false, left: false, right: false, down: false, light: false, heavy: false, special: false, superMove: false };
        return { left: false, right: false, up: false, down: false, light: false, heavy: false, special: false, superMove: false, block: false };
    }

    startIntroCountdown() {
        this.gameState = 'INTRO';
        this.stateTimer = 180; // 3 seconds at 60 FPS
        this.soundFX.playRoundAnnounce();
    }

    update() {
        if (this.gameState === 'PAUSED') return;

        this.pollInputs();

        // INTRO SEQUENCE
        if (this.gameState === 'INTRO') {
            this.stateTimer--;
            if (this.stateTimer === 60) {
                this.soundFX.playFightAnnounce();
            }
            if (this.stateTimer <= 0) {
                this.gameState = 'FIGHT';
            }
        }

        // ACTIVE FIGHT LOOP
        if (this.gameState === 'FIGHT') {
            // Update Match Timer
            if (!this.isTraining) {
                this.timerTicks++;
                if (this.timerTicks >= 60) {
                    this.timerTicks = 0;
                    this.roundTimer = Math.max(0, this.roundTimer - 1);
                    if (this.roundTimer <= 0) {
                        this.handleTimeOver();
                    }
                }
            }

            // Update Fighters
            this.p1.update(this.p1Input, this.p2, this.particleEngine, this.soundFX);
            this.p2.update(this.p2Input, this.p1, this.particleEngine, this.soundFX);

            // Resolve Physics Pushboxes
            Physics.resolvePushboxes(this.p1, this.p2);

            // Collision Detection
            this.checkCombatCollisions();

            // Check KO Condition
            if (this.p1.health <= 0 || this.p2.health <= 0) {
                this.handleRoundKO();
            }
        }

        // ROUND OVER SEQUENCE
        if (this.gameState === 'ROUND_OVER') {
            this.stateTimer--;
            if (this.stateTimer <= 0) {
                if (this.p1RoundsWon >= 2 || this.p2RoundsWon >= 2) {
                    this.handleMatchVictory();
                } else {
                    this.startNextRound();
                }
            }
        }

        // Update Particle and Sound systems
        this.particleEngine.update();
    }

    checkCombatCollisions() {
        // 1. P1 Hitboxes vs P2 Hurtboxes
        for (const hitbox of this.p1.activeHitboxes) {
            if (hitbox.hasHit) continue;
            const b = hitbox.getBounds(this.p1.position.x, this.p1.position.y, this.p1.facing);
            for (const hurt of this.p2.getHurtboxBounds()) {
                if (Box.intersects(b, hurt)) {
                    hitbox.hasHit = true;
                    const res = this.p2.takeHit(hitbox, this.p1, this.particleEngine, this.soundFX);
                    this.trainingOverlay.reportImpact(this.p1, this.p2, hitbox, res === 'blocked');
                    break;
                }
            }
        }

        // 2. P2 Hitboxes vs P1 Hurtboxes
        for (const hitbox of this.p2.activeHitboxes) {
            if (hitbox.hasHit) continue;
            const b = hitbox.getBounds(this.p2.position.x, this.p2.position.y, this.p2.facing);
            for (const hurt of this.p1.getHurtboxBounds()) {
                if (Box.intersects(b, hurt)) {
                    hitbox.hasHit = true;
                    const res = this.p1.takeHit(hitbox, this.p2, this.particleEngine, this.soundFX);
                    this.trainingOverlay.reportImpact(this.p2, this.p1, hitbox, res === 'blocked');
                    break;
                }
            }
        }

        // 3. Projectiles vs Fighters
        for (const proj of this.particleEngine.projectiles) {
            if (!proj.isAlive) continue;
            const pb = proj.getBounds();

            const target = (proj.owner === this.p1) ? this.p2 : this.p1;
            for (const hurt of target.getHurtboxBounds()) {
                if (Box.intersects(pb, hurt)) {
                    proj.isAlive = false;
                    const projHitbox = new Box(0, 0, proj.width, proj.height, BoxType.HITBOX);
                    projHitbox.damage = proj.damage;
                    projHitbox.hitstun = proj.hitstun;
                    projHitbox.blockstun = proj.blockstun;
                    projHitbox.knockback = proj.knockback;
                    target.takeHit(projHitbox, proj.owner, this.particleEngine, this.soundFX);
                    break;
                }
            }
        }
    }

    handleRoundKO() {
        this.gameState = 'ROUND_OVER';
        this.stateTimer = 150;
        this.soundFX.playKOBassDrop();
        this.particleEngine.triggerHitStop(20);
        this.particleEngine.triggerScreenShake(16);

        if (this.p1.health <= 0 && this.p2.health <= 0) {
            // Draw
        } else if (this.p2.health <= 0) {
            this.p1RoundsWon++;
            this.p1.changeState(FighterState.VICTORY);
            this.p2.changeState(FighterState.DEFEAT);
        } else {
            this.p2RoundsWon++;
            this.p2.changeState(FighterState.VICTORY);
            this.p1.changeState(FighterState.DEFEAT);
        }
    }

    handleTimeOver() {
        this.gameState = 'ROUND_OVER';
        this.stateTimer = 120;
        if (this.p1.health > this.p2.health) {
            this.p1RoundsWon++;
        } else if (this.p2.health > this.p1.health) {
            this.p2RoundsWon++;
        }
    }

    startNextRound() {
        this.roundNumber++;
        this.roundTimer = 99;
        this.p1.health = this.p1.maxHealth;
        this.p2.health = this.p2.maxHealth;
        this.p1.position.set(320, Physics.GROUND_Y);
        this.p2.position.set(960, Physics.GROUND_Y);
        this.p1.velocity.set(0, 0);
        this.p2.velocity.set(0, 0);
        this.p1.changeState(FighterState.IDLE);
        this.p2.changeState(FighterState.IDLE);
        this.startIntroCountdown();
    }

    handleMatchVictory() {
        this.gameState = 'MATCH_OVER';
        this.soundFX.stopMusic();

        const winnerSide = (this.p1RoundsWon > this.p2RoundsWon) ? 'P1' : 'P2';
        const matchDuration = (Date.now() - this.matchStartTime) / 1000;

        const payload = {
            mode: this.matchMode,
            ai_difficulty: this.config.aiDifficulty || 'normal',
            ai_personality: this.config.aiPersonality || 'balanced',
            p1_character: this.p1.characterCode,
            p2_character: this.p2.characterCode,
            stage: this.config.stageCode || 'neo_tokyo',
            p1_rounds_won: this.p1RoundsWon,
            p2_rounds_won: this.p2RoundsWon,
            winner_side: winnerSide,
            duration_seconds: matchDuration,
            max_combo_p1: this.p1.highest_combo || 5,
            max_combo_p2: 3,
            total_damage_p1: 1000 * this.p2RoundsWon + (this.p2.maxHealth - this.p2.health),
            total_damage_p2: 1000 * this.p1RoundsWon + (this.p1.maxHealth - this.p1.health),
            rounds: [
                { round_number: 1, winner_side: this.p1RoundsWon > 0 ? 'P1' : 'P2', is_perfect: (this.p1.health === this.p1.maxHealth) },
                { round_number: 2, winner_side: winnerSide, is_perfect: false }
            ],
            telemetry: this.matchTelemetry
        };

        this.reportMatchResult(payload);
    }

    async reportMatchResult(payload) {
        try {
            const csrfToken = document.querySelector('[name=csrfmiddlewaretoken]')?.value;
            const res = await fetch('/combat/api/report-match/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRFToken': csrfToken
                },
                body: JSON.stringify(payload)
            });
            const data = await res.json();
            this.showVictoryModal(payload, data);
        } catch (e) {
            console.error("Match report error:", e);
            this.showVictoryModal(payload, null);
        }
    }

    showVictoryModal(payload, serverResponse) {
        const modal = document.getElementById('matchResultsModal');
        if (!modal) return;

        const isWinner = payload.winner_side === 'P1';
        document.getElementById('resTitle').innerText = isWinner ? 'VICTORY 🏆' : 'DEFEAT 💀';
        document.getElementById('resTitle').className = isWinner ? 'winner-glow' : 'loser-glow';
        document.getElementById('resScore').innerText = `${payload.p1_rounds_won} - ${payload.p2_rounds_won}`;

        if (serverResponse && serverResponse.data) {
            const d = serverResponse.data;
            document.getElementById('resXpEarned').innerText = `+${d.xp_earned} XP`;
            document.getElementById('resEloDelta').innerText = (d.elo_delta >= 0) ? `+${d.elo_delta} ELO` : `${d.elo_delta} ELO`;
            document.getElementById('resLevel').innerText = `Level ${d.current_level} (${d.rank_tier})`;
        }

        modal.style.display = 'flex';
    }

    draw() {
        const ctx = this.ctx;
        const shake = this.particleEngine.getShakeOffset();

        ctx.save();
        ctx.translate(shake.x, shake.y);

        // 1. Clear Stage Canvas
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // 2. Draw Arena Background & Platforms
        this.drawStageBackground(ctx);

        // 3. Draw Fighters
        AnimationRenderer.drawFighter(ctx, this.p1);
        AnimationRenderer.drawFighter(ctx, this.p2);

        // 4. Draw Particles & Projectiles
        this.particleEngine.draw(ctx);

        // 5. Draw HUD Overlay
        this.hud.draw(ctx, this);

        // 6. Draw Input Streams
        this.inputDisplayP1.draw(ctx);
        this.inputDisplayP2.draw(ctx);

        // 7. Draw Training Overlay (if in lab)
        if (this.isTraining) {
            this.trainingOverlay.draw(ctx, this);
        }

        // 8. Draw Intro / KO / Victory Announcer Banners
        this.drawBanners(ctx);

        ctx.restore();
    }

    drawStageBackground(ctx) {
        // Stage Gradient Sky
        const grad = ctx.createLinearGradient(0, 0, 0, Physics.GROUND_Y);
        grad.addColorStop(0, '#0A0A1F');
        grad.addColorStop(1, '#1A1230');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Cyber Grid Floor
        ctx.fillStyle = '#26123D';
        ctx.fillRect(0, Physics.GROUND_Y, this.canvas.width, this.canvas.height - Physics.GROUND_Y);

        ctx.strokeStyle = '#00E5FF';
        ctx.lineWidth = 1.5;
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#00E5FF';
        ctx.beginPath();
        ctx.moveTo(0, Physics.GROUND_Y);
        ctx.lineTo(this.canvas.width, Physics.GROUND_Y);
        ctx.stroke();

        // Floor perspective lines
        for (let x = 60; x < this.canvas.width; x += 80) {
            ctx.beginPath();
            ctx.moveTo(x, Physics.GROUND_Y);
            ctx.lineTo(x + (x - 640) * 0.5, this.canvas.height);
            ctx.stroke();
        }
        ctx.shadowBlur = 0;
    }

    drawBanners(ctx) {
        if (this.gameState === 'INTRO') {
            ctx.save();
            ctx.textAlign = 'center';
            ctx.font = '900 72px "Orbitron", sans-serif';
            ctx.fillStyle = '#FFE600';
            ctx.shadowBlur = 25;
            ctx.shadowColor = '#FF5500';

            if (this.stateTimer > 60) {
                ctx.fillText(`ROUND ${this.roundNumber}`, 640, 360);
            } else {
                ctx.fillStyle = '#FF0055';
                ctx.fillText(`FIGHT!`, 640, 360);
            }
            ctx.restore();
        } else if (this.gameState === 'ROUND_OVER') {
            ctx.save();
            ctx.textAlign = 'center';
            ctx.font = '900 84px "Orbitron", sans-serif';
            ctx.fillStyle = '#FF0055';
            ctx.shadowBlur = 30;
            ctx.shadowColor = '#FF0055';
            ctx.fillText(`K.O.!`, 640, 360);
            ctx.restore();
        }
    }

    loop() {
        this.update();
        this.draw();
        requestAnimationFrame(() => this.loop());
    }

    togglePause() {
        this.gameState = (this.gameState === 'PAUSED') ? 'FIGHT' : 'PAUSED';
    }
}

window.ArenaMatchManager = ArenaMatchManager;

if (typeof module !== 'undefined' && module.exports) {
    module.exports = ArenaMatchManager;
}

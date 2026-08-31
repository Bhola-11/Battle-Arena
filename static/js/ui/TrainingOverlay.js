/**
 * Battle Arena - Training Mode Diagnostics & Hitbox Overlay
 * Renders AABB collision volumes, frame advantage numbers, and training dummy states.
 */

class TrainingOverlay {
    constructor() {
        this.showHitboxes = true;
        this.frameAdvantage = 0;
        this.frameAdvantageTimer = 0;
        this.lastMoveName = 'None';
    }

    draw(ctx, matchManager) {
        const p1 = matchManager.p1;
        const p2 = matchManager.p2;

        if (this.showHitboxes) {
            this.drawFighterBoxes(ctx, p1);
            this.drawFighterBoxes(ctx, p2);
            this.drawProjectiles(ctx, matchManager.particleEngine.projectiles);
        }

        // Training Mode Diagnostic Bar (Top center)
        ctx.save();
        ctx.fillStyle = 'rgba(10, 15, 25, 0.85)';
        ctx.strokeStyle = '#00FFA3';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(420, 110, 440, 56, 6);
        ctx.fill();
        ctx.stroke();

        ctx.font = '12px "Orbitron", monospace';
        ctx.fillStyle = '#AAAAAA';
        ctx.textAlign = 'left';
        ctx.fillText(`P1 STATE: ${p1.currentState} (F:${p1.stateFrame})`, 435, 130);
        ctx.fillText(`P2 STATE: ${p2.currentState} (F:${p2.stateFrame})`, 435, 152);

        // Frame Advantage Badge
        ctx.textAlign = 'right';
        ctx.font = 'bold 16px "Orbitron", monospace';
        if (this.frameAdvantageTimer > 0) {
            this.frameAdvantageTimer--;
            if (this.frameAdvantage > 0) {
                ctx.fillStyle = '#00FFA3';
                ctx.fillText(`ADV: +${this.frameAdvantage} F`, 845, 142);
            } else if (this.frameAdvantage < 0) {
                ctx.fillStyle = '#FF3366';
                ctx.fillText(`DISADV: ${this.frameAdvantage} F`, 845, 142);
            } else {
                ctx.fillStyle = '#FFE600';
                ctx.fillText(`EVEN (0 F)`, 845, 142);
            }
        } else {
            ctx.fillStyle = '#666688';
            ctx.fillText(`LAB READY`, 845, 142);
        }

        ctx.restore();
    }

    drawFighterBoxes(ctx, fighter) {
        ctx.save();

        // 1. Pushbox (Blue)
        const pushbox = fighter.getPushboxBounds();
        ctx.strokeStyle = 'rgba(0, 150, 255, 0.8)';
        ctx.fillStyle = 'rgba(0, 150, 255, 0.15)';
        ctx.lineWidth = 2;
        ctx.fillRect(pushbox.x, pushbox.y, pushbox.width, pushbox.height);
        ctx.strokeRect(pushbox.x, pushbox.y, pushbox.width, pushbox.height);

        // 2. Hurtboxes (Green)
        const hurtboxes = fighter.getHurtboxBounds();
        for (const hb of hurtboxes) {
            ctx.strokeStyle = 'rgba(0, 255, 120, 0.85)';
            ctx.fillStyle = 'rgba(0, 255, 120, 0.18)';
            ctx.lineWidth = 2;
            ctx.fillRect(hb.x, hb.y, hb.width, hb.height);
            ctx.strokeRect(hb.x, hb.y, hb.width, hb.height);
        }

        // 3. Active Hitboxes (Red)
        const hitboxes = fighter.getHitboxBounds();
        for (const atk of hitboxes) {
            ctx.strokeStyle = 'rgba(255, 30, 60, 0.95)';
            ctx.fillStyle = 'rgba(255, 30, 60, 0.35)';
            ctx.lineWidth = 2.5;
            ctx.fillRect(atk.x, atk.y, atk.width, atk.height);
            ctx.strokeRect(atk.x, atk.y, atk.width, atk.height);
        }

        ctx.restore();
    }

    drawProjectiles(ctx, projectiles) {
        ctx.save();
        for (const proj of projectiles) {
            const b = proj.getBounds();
            ctx.strokeStyle = 'rgba(255, 170, 0, 0.9)';
            ctx.fillStyle = 'rgba(255, 170, 0, 0.3)';
            ctx.lineWidth = 2;
            ctx.fillRect(b.x, b.y, b.width, b.height);
            ctx.strokeRect(b.x, b.y, b.width, b.height);
        }
        ctx.restore();
    }

    reportImpact(attacker, defender, hitbox, isBlocked) {
        const moveData = attacker.frameData[attacker.currentState];
        if (moveData) {
            const stun = isBlocked ? hitbox.blockstun : hitbox.hitstun;
            const remainingRecovery = Math.max(0, moveData.totalFrames - attacker.stateFrame);
            this.frameAdvantage = stun - remainingRecovery;
            this.frameAdvantageTimer = 60;
        }
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = TrainingOverlay;
}

/**
 * Battle Arena - Procedural Vector Animation & Fighter Renderer
 * Renders stylized HD vector fighter rigs, custom weapons, hit reactions, and FX.
 */

class AnimationRenderer {
    static drawFighter(ctx, fighter) {
        ctx.save();

        const x = fighter.position.x;
        const y = fighter.position.y;
        const facing = fighter.facing;

        // Draw ground shadow
        ctx.save();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
        ctx.beginPath();
        const shadowScale = Math.max(0.2, 1 - (Physics.GROUND_Y - y) / 400);
        ctx.ellipse(x, Physics.GROUND_Y, 40 * shadowScale, 10 * shadowScale, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Translate to fighter origin and flip if facing left
        ctx.translate(x, y);
        ctx.scale(facing, 1);

        // Flash white if in hit freeze or hitstun
        if (fighter.hitFlashFrames > 0) {
            ctx.filter = 'brightness(2.5) contrast(1.5)';
        }

        // Draw character-specific rig
        switch (fighter.characterCode) {
            case 'ignis':
                this.drawIgnisRig(ctx, fighter);
                break;
            case 'zephyr':
                this.drawZephyrRig(ctx, fighter);
                break;
            case 'goliath':
                this.drawGoliathRig(ctx, fighter);
                break;
            case 'nyx':
                this.drawNyxRig(ctx, fighter);
                break;
            default:
                this.drawIgnisRig(ctx, fighter);
                break;
        }

        ctx.restore();
    }

    // --- IGNIS (The Blaze Striker) ---
    static drawIgnisRig(ctx, f) {
        const state = f.currentState;
        const frame = f.stateFrame;
        const primary = f.skinColors.primary || '#FF3366';
        const secondary = f.skinColors.secondary || '#FF9900';
        const accent = f.skinColors.accent || '#FFEE00';

        let bodyBob = Math.sin(frame * 0.15) * 3;
        let armRot = 0;
        let legSpread = 0;

        if (state === 'WALK') {
            bodyBob = Math.abs(Math.sin(frame * 0.25)) * 6;
            legSpread = Math.sin(frame * 0.25) * 20;
        } else if (state === 'CROUCH') {
            bodyBob = 25;
        } else if (state === 'JUMP') {
            bodyBob = -5;
            legSpread = 10;
        } else if (state === 'LIGHT_ATTACK') {
            armRot = 45;
        } else if (state === 'HEAVY_ATTACK') {
            armRot = -20 + frame * 8;
        } else if (state === 'SPECIAL_1') { // Dragon Uppercut
            bodyBob = -15;
            armRot = -80;
        } else if (state === 'HIT_STUN' || state === 'KNOCKDOWN') {
            bodyBob = 10;
            armRot = -30;
        }

        // Flame aura glow if high super
        if (f.superMeter >= 50) {
            ctx.save();
            ctx.shadowBlur = 20;
            ctx.shadowColor = primary;
            ctx.strokeStyle = accent;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, -50 + bodyBob, 45, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }

        // Back Leg
        ctx.fillStyle = '#1A1A24';
        ctx.fillRect(-15 - legSpread * 0.5, -35 + bodyBob, 12, 35 - bodyBob * 0.5);
        ctx.fillStyle = primary;
        ctx.fillRect(-16 - legSpread * 0.5, -10, 14, 10); // Boot

        // Front Leg
        ctx.fillStyle = '#262638';
        ctx.fillRect(5 + legSpread * 0.5, -35 + bodyBob, 12, 35 - bodyBob * 0.5);
        ctx.fillStyle = primary;
        ctx.fillRect(4 + legSpread * 0.5, -10, 14, 10); // Boot

        // Torso / Gi
        ctx.fillStyle = primary;
        ctx.beginPath();
        ctx.roundRect(-20, -85 + bodyBob, 36, 52, 6);
        ctx.fill();

        // Belt / Sash
        ctx.fillStyle = secondary;
        ctx.fillRect(-22, -45 + bodyBob, 40, 8);
        // Belt tail
        ctx.beginPath();
        ctx.moveTo(-10, -40 + bodyBob);
        ctx.lineTo(-18 + Math.sin(frame * 0.2) * 6, -20 + bodyBob);
        ctx.lineWidth = 5;
        ctx.strokeStyle = secondary;
        ctx.stroke();

        // Head
        ctx.fillStyle = '#F5D0A9'; // Skin tone
        ctx.beginPath();
        ctx.arc(0, -96 + bodyBob, 15, 0, Math.PI * 2);
        ctx.fill();

        // Headband & Spiky Hair
        ctx.fillStyle = '#111118';
        ctx.beginPath();
        ctx.moveTo(-16, -96 + bodyBob);
        ctx.lineTo(-24, -115 + bodyBob);
        ctx.lineTo(-8, -108 + bodyBob);
        ctx.lineTo(0, -120 + bodyBob);
        ctx.lineTo(10, -108 + bodyBob);
        ctx.lineTo(22, -114 + bodyBob);
        ctx.lineTo(16, -96 + bodyBob);
        ctx.closePath();
        ctx.fill();

        // Headband ribbon
        ctx.fillStyle = secondary;
        ctx.fillRect(-16, -100 + bodyBob, 32, 6);
        ctx.beginPath();
        ctx.moveTo(-16, -98 + bodyBob);
        ctx.lineTo(-32 - Math.abs(Math.sin(frame * 0.2)) * 8, -90 + bodyBob);
        ctx.lineWidth = 4;
        ctx.strokeStyle = secondary;
        ctx.stroke();

        // Eyes
        ctx.fillStyle = accent;
        ctx.fillRect(4, -98 + bodyBob, 5, 3);

        // Arms & Fist
        ctx.save();
        ctx.translate(5, -75 + bodyBob);
        ctx.rotate((armRot * Math.PI) / 180);
        
        // Forearm
        ctx.fillStyle = '#F5D0A9';
        ctx.fillRect(0, -6, 26, 12);
        // Glowing Gauntlet / Wraps
        ctx.fillStyle = secondary;
        ctx.fillRect(14, -8, 16, 16);

        // Flame FX on special moves
        if (state === 'SPECIAL_1' || state === 'SUPER_MOVE' || state === 'HEAVY_ATTACK') {
            ctx.shadowBlur = 15;
            ctx.shadowColor = accent;
            ctx.fillStyle = accent;
            ctx.beginPath();
            ctx.arc(30, 0, 16 + Math.sin(frame * 0.8) * 4, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();
    }

    // --- ZEPHYR (The Gale Ronin) ---
    static drawZephyrRig(ctx, f) {
        const state = f.currentState;
        const frame = f.stateFrame;
        const primary = f.skinColors.primary || '#00E5FF';
        const secondary = f.skinColors.secondary || '#0077FF';
        const accent = f.skinColors.accent || '#FFFFFF';

        let bodyBob = Math.sin(frame * 0.12) * 2;
        let swordAngle = 35;

        if (state === 'WALK') {
            bodyBob = Math.abs(Math.sin(frame * 0.25)) * 4;
        } else if (state === 'CROUCH') {
            bodyBob = 22;
        } else if (state === 'LIGHT_ATTACK') {
            swordAngle = -45;
        } else if (state === 'HEAVY_ATTACK') {
            swordAngle = -110 + frame * 12;
        } else if (state === 'SPECIAL_1') {
            swordAngle = -70;
        }

        // Floating wind scarf
        ctx.save();
        ctx.strokeStyle = primary;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(-10, -85 + bodyBob);
        ctx.quadraticCurveTo(-35, -95 + Math.sin(frame * 0.2) * 12, -60, -70 + bodyBob);
        ctx.stroke();
        ctx.restore();

        // Legs (Hakama pants)
        ctx.fillStyle = '#101626';
        ctx.beginPath();
        ctx.moveTo(-20, -45 + bodyBob);
        ctx.lineTo(-24, 0);
        ctx.lineTo(24, 0);
        ctx.lineTo(20, -45 + bodyBob);
        ctx.closePath();
        ctx.fill();

        // Kimono / Robe
        ctx.fillStyle = secondary;
        ctx.beginPath();
        ctx.roundRect(-18, -85 + bodyBob, 36, 44, 4);
        ctx.fill();

        // Ronin Haori Trim
        ctx.strokeStyle = primary;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-18, -85 + bodyBob);
        ctx.lineTo(0, -45 + bodyBob);
        ctx.lineTo(18, -85 + bodyBob);
        ctx.stroke();

        // Head & Ronin Hat / Hair
        ctx.fillStyle = '#E8C39E';
        ctx.beginPath();
        ctx.arc(0, -96 + bodyBob, 14, 0, Math.PI * 2);
        ctx.fill();

        // Blue glow visor / mask
        ctx.fillStyle = '#080C14';
        ctx.fillRect(-12, -102 + bodyBob, 24, 8);
        ctx.fillStyle = primary;
        ctx.shadowBlur = 8;
        ctx.shadowColor = primary;
        ctx.fillRect(0, -100 + bodyBob, 10, 3);
        ctx.shadowBlur = 0;

        // Katana Weapon
        ctx.save();
        ctx.translate(10, -65 + bodyBob);
        ctx.rotate((swordAngle * Math.PI) / 180);

        // Hilt
        ctx.fillStyle = '#FFD700';
        ctx.fillRect(-3, -3, 6, 14);
        // Blade
        ctx.fillStyle = accent;
        ctx.shadowBlur = 12;
        ctx.shadowColor = primary;
        ctx.fillRect(-2, -65, 4, 62);
        ctx.restore();
    }

    // --- GOLIATH (The Titan Breaker) ---
    static drawGoliathRig(ctx, f) {
        const state = f.currentState;
        const frame = f.stateFrame;
        const primary = f.skinColors.primary || '#39FF14';
        const secondary = f.skinColors.secondary || '#208B10';
        const accent = f.skinColors.accent || '#E5FF00';

        let bodyBob = Math.sin(frame * 0.1) * 2;
        let armOffset = 0;

        if (state === 'CROUCH') bodyBob = 18;
        if (state === 'LIGHT_ATTACK') armOffset = 25;
        if (state === 'HEAVY_ATTACK') armOffset = 40;

        // Heavy Armored Legs
        ctx.fillStyle = '#1A2418';
        ctx.fillRect(-26, -40 + bodyBob, 20, 40);
        ctx.fillRect(6, -40 + bodyBob, 20, 40);
        ctx.fillStyle = secondary;
        ctx.fillRect(-28, -12, 24, 12);
        ctx.fillRect(4, -12, 24, 12);

        // Titan Chest Armor
        ctx.fillStyle = '#223020';
        ctx.beginPath();
        ctx.roundRect(-35, -95 + bodyBob, 70, 60, 8);
        ctx.fill();

        // Glowing Power Core Reactor
        ctx.save();
        ctx.shadowBlur = 18;
        ctx.shadowColor = primary;
        ctx.fillStyle = primary;
        ctx.beginPath();
        ctx.arc(0, -65 + bodyBob, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Armored Helmet
        ctx.fillStyle = '#111811';
        ctx.fillRect(-18, -112 + bodyBob, 36, 20);
        // Glowing Visor
        ctx.fillStyle = accent;
        ctx.fillRect(-12, -106 + bodyBob, 24, 4);

        // Huge Hydraulic Gauntlet
        ctx.fillStyle = secondary;
        ctx.beginPath();
        ctx.roundRect(15 + armOffset, -80 + bodyBob, 32, 28, 6);
        ctx.fill();
        ctx.fillStyle = primary;
        ctx.fillRect(40 + armOffset, -76 + bodyBob, 10, 20); // Knuckle plate
    }

    // --- NYX (The Shadow Weaver) ---
    static drawNyxRig(ctx, f) {
        const state = f.currentState;
        const frame = f.stateFrame;
        const primary = f.skinColors.primary || '#D000FF';
        const secondary = f.skinColors.secondary || '#7000FF';
        const accent = f.skinColors.accent || '#FF00A0';

        let bodyBob = Math.sin(frame * 0.14) * 2;
        let cloakWave = Math.sin(frame * 0.2) * 8;

        if (state === 'CROUCH') bodyBob = 22;

        // Shadow tendrils / Cloak
        ctx.save();
        ctx.fillStyle = '#0D0517';
        ctx.beginPath();
        ctx.moveTo(-20, -75 + bodyBob);
        ctx.lineTo(-30 + cloakWave, 0);
        ctx.lineTo(25 - cloakWave, 0);
        ctx.lineTo(15, -75 + bodyBob);
        ctx.closePath();
        ctx.fill();

        // Glowing Shadow Edge
        ctx.strokeStyle = primary;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();

        // Body / Suit
        ctx.fillStyle = '#1E0B33';
        ctx.beginPath();
        ctx.roundRect(-14, -82 + bodyBob, 28, 42, 4);
        ctx.fill();

        // Shadow Hood & Face
        ctx.fillStyle = '#0D0517';
        ctx.beginPath();
        ctx.arc(0, -96 + bodyBob, 15, 0, Math.PI * 2);
        ctx.fill();

        // Glowing Void Eyes
        ctx.fillStyle = accent;
        ctx.shadowBlur = 10;
        ctx.shadowColor = primary;
        ctx.beginPath();
        ctx.arc(4, -96 + bodyBob, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        // Floating Shadow Kunai
        ctx.save();
        const kunaiY = -65 + bodyBob + Math.sin(frame * 0.3) * 6;
        ctx.fillStyle = primary;
        ctx.shadowBlur = 8;
        ctx.shadowColor = accent;
        ctx.beginPath();
        ctx.moveTo(25, kunaiY);
        ctx.lineTo(18, kunaiY - 6);
        ctx.lineTo(18, kunaiY + 6);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = AnimationRenderer;
}

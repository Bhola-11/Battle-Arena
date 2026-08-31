/**
 * Battle Arena - Cyberpunk Arcade HUD
 * Renders real-time health bars with damage catch-up, stamina meters, EX super bars, and combo displays.
 */

class HUD {
    constructor() {
        this.p1DisplayHealth = 1000;
        this.p2DisplayHealth = 1000;
        this.p1CatchupHealth = 1000;
        this.p2CatchupHealth = 1000;
    }

    draw(ctx, matchManager) {
        const p1 = matchManager.p1;
        const p2 = matchManager.p2;
        const timer = matchManager.roundTimer;
        const p1Rounds = matchManager.p1RoundsWon;
        const p2Rounds = matchManager.p2RoundsWon;

        // Smoothly interpolate health bars
        this.p1DisplayHealth = p1.health;
        this.p2DisplayHealth = p2.health;
        this.p1CatchupHealth += (this.p1DisplayHealth - this.p1CatchupHealth) * 0.05;
        this.p2CatchupHealth += (this.p2DisplayHealth - this.p2CatchupHealth) * 0.05;

        const p1HpPercent = Math.max(0, this.p1DisplayHealth / p1.maxHealth);
        const p1CatchupPercent = Math.max(0, this.p1CatchupHealth / p1.maxHealth);
        const p2HpPercent = Math.max(0, this.p2DisplayHealth / p2.maxHealth);
        const p2CatchupPercent = Math.max(0, this.p2CatchupHealth / p2.maxHealth);

        const barWidth = 480;
        const barHeight = 28;

        // --- P1 HEALTH BAR (Left to Right) ---
        ctx.save();
        // Container background
        ctx.fillStyle = 'rgba(10, 10, 20, 0.85)';
        ctx.strokeStyle = '#333344';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(40, 35, barWidth, barHeight, 4);
        ctx.fill();
        ctx.stroke();

        // Catch-up damage red bar
        ctx.fillStyle = '#FF3333';
        ctx.fillRect(42, 37, (barWidth - 4) * p1CatchupPercent, barHeight - 4);

        // Active green/cyan health bar
        const p1Gradient = ctx.createLinearGradient(40, 0, 40 + barWidth, 0);
        p1Gradient.addColorStop(0, '#00FFA3');
        p1Gradient.addColorStop(1, '#00E5FF');
        ctx.fillStyle = p1Gradient;
        ctx.fillRect(42, 37, (barWidth - 4) * p1HpPercent, barHeight - 4);

        // P1 Name & Title
        ctx.font = 'bold 18px "Orbitron", sans-serif';
        ctx.fillStyle = '#FFFFFF';
        ctx.shadowBlur = 8;
        ctx.shadowColor = '#00E5FF';
        ctx.fillText(p1.name.toUpperCase(), 45, 26);
        ctx.shadowBlur = 0;

        // P1 Stamina Bar
        ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        ctx.fillRect(40, 68, 220, 8);
        ctx.fillStyle = '#FFCC00';
        ctx.fillRect(40, 68, 220 * (p1.stamina / p1.maxStamina), 8);

        // P1 Super EX Bar (Bottom Left)
        const p1SuperPercent = p1.superMeter / p1.maxSuperMeter;
        ctx.fillStyle = 'rgba(10, 10, 20, 0.8)';
        ctx.fillRect(40, 660, 320, 18);
        ctx.strokeStyle = (p1SuperPercent >= 1.0) ? '#FFE600' : '#444466';
        ctx.lineWidth = 2;
        ctx.strokeRect(40, 660, 320, 18);

        const p1SuperGrad = ctx.createLinearGradient(40, 0, 360, 0);
        p1SuperGrad.addColorStop(0, '#FF007F');
        p1SuperGrad.addColorStop(1, '#FFE600');
        ctx.fillStyle = (p1SuperPercent >= 1.0) ? p1SuperGrad : '#99004C';
        ctx.fillRect(42, 662, 316 * p1SuperPercent, 14);

        ctx.font = 'bold 12px "Orbitron", sans-serif';
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText((p1SuperPercent >= 1.0) ? '★ SUPER READY ★' : `EX: ${Math.floor(p1.superMeter)}%`, 45, 654);

        // P1 Round Win Icons
        for (let i = 0; i < 2; i++) {
            ctx.beginPath();
            ctx.arc(380 + i * 22, 75, 7, 0, Math.PI * 2);
            ctx.fillStyle = (i < p1Rounds) ? '#FFE600' : 'rgba(255, 255, 255, 0.2)';
            ctx.fill();
            ctx.strokeStyle = '#FFAA00';
            ctx.stroke();
        }

        // --- P2 HEALTH BAR (Right to Left) ---
        const p2BarX = 760;
        ctx.fillStyle = 'rgba(10, 10, 20, 0.85)';
        ctx.strokeStyle = '#333344';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(p2BarX, 35, barWidth, barHeight, 4);
        ctx.fill();
        ctx.stroke();

        // P2 Catchup
        const p2FillW = (barWidth - 4) * p2CatchupPercent;
        ctx.fillStyle = '#FF3333';
        ctx.fillRect(p2BarX + (barWidth - 4 - p2FillW), 37, p2FillW, barHeight - 4);

        // P2 Active HP
        const p2ActiveW = (barWidth - 4) * p2HpPercent;
        const p2Gradient = ctx.createLinearGradient(p2BarX, 0, p2BarX + barWidth, 0);
        p2Gradient.addColorStop(0, '#FF3366');
        p2Gradient.addColorStop(1, '#FF9900');
        ctx.fillStyle = p2Gradient;
        ctx.fillRect(p2BarX + (barWidth - 4 - p2ActiveW), 37, p2ActiveW, barHeight - 4);

        // P2 Name
        ctx.font = 'bold 18px "Orbitron", sans-serif';
        ctx.fillStyle = '#FFFFFF';
        ctx.shadowBlur = 8;
        ctx.shadowColor = '#FF3366';
        ctx.textAlign = 'right';
        ctx.fillText(p2.name.toUpperCase(), p2BarX + barWidth - 5, 26);
        ctx.shadowBlur = 0;

        // P2 Stamina
        ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
        ctx.fillRect(p2BarX + barWidth - 220, 68, 220, 8);
        ctx.fillStyle = '#FFCC00';
        ctx.fillRect(p2BarX + barWidth - (220 * (p2.stamina / p2.maxStamina)), 68, 220 * (p2.stamina / p2.maxStamina), 8);

        // P2 Super EX Bar (Bottom Right)
        const p2SuperPercent = p2.superMeter / p2.maxSuperMeter;
        const p2SuperX = 920;
        ctx.fillStyle = 'rgba(10, 10, 20, 0.8)';
        ctx.fillRect(p2SuperX, 660, 320, 18);
        ctx.strokeStyle = (p2SuperPercent >= 1.0) ? '#FFE600' : '#444466';
        ctx.lineWidth = 2;
        ctx.strokeRect(p2SuperX, 660, 320, 18);

        ctx.fillStyle = (p2SuperPercent >= 1.0) ? p1SuperGrad : '#99004C';
        ctx.fillRect(p2SuperX + 316 - (316 * p2SuperPercent), 662, 316 * p2SuperPercent, 14);

        ctx.textAlign = 'right';
        ctx.fillText((p2SuperPercent >= 1.0) ? '★ SUPER READY ★' : `EX: ${Math.floor(p2.superMeter)}%`, p2SuperX + 315, 654);

        // P2 Round Win Icons
        for (let i = 0; i < 2; i++) {
            ctx.beginPath();
            ctx.arc(880 + i * 22, 75, 7, 0, Math.PI * 2);
            ctx.fillStyle = (i < p2Rounds) ? '#FFE600' : 'rgba(255, 255, 255, 0.2)';
            ctx.fill();
            ctx.strokeStyle = '#FFAA00';
            ctx.stroke();
        }

        // --- ROUND TIMER (Center Hexagon) ---
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(15, 15, 30, 0.9)';
        ctx.strokeStyle = '#00E5FF';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(640, 52, 36, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.font = 'bold 30px "Orbitron", monospace';
        ctx.fillStyle = (timer <= 10) ? '#FF3333' : '#FFFFFF';
        ctx.fillText(Math.ceil(timer), 640, 62);

        // --- COMBO COUNTERS ---
        if (p1.currentComboCount >= 2) {
            ctx.textAlign = 'left';
            ctx.font = '900 48px "Orbitron", sans-serif';
            ctx.fillStyle = '#FFE600';
            ctx.shadowBlur = 15;
            ctx.shadowColor = '#FF5500';
            ctx.fillText(`${p1.currentComboCount} HITS!`, 60, 150);

            ctx.font = 'bold 20px "Orbitron", sans-serif';
            ctx.fillStyle = '#FFFFFF';
            ctx.fillText(`${p1.currentComboDamage} DAMAGE`, 60, 180);
            ctx.shadowBlur = 0;
        }

        if (p2.currentComboCount >= 2) {
            ctx.textAlign = 'right';
            ctx.font = '900 48px "Orbitron", sans-serif';
            ctx.fillStyle = '#FFE600';
            ctx.shadowBlur = 15;
            ctx.shadowColor = '#FF5500';
            ctx.fillText(`${p2.currentComboCount} HITS!`, 1220, 150);

            ctx.font = 'bold 20px "Orbitron", sans-serif';
            ctx.fillStyle = '#FFFFFF';
            ctx.fillText(`${p2.currentComboDamage} DAMAGE`, 1220, 180);
            ctx.shadowBlur = 0;
        }

        ctx.restore();
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = HUD;
}

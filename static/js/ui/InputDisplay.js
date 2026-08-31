/**
 * Battle Arena - Input History Display
 * Streams recent button inputs and directional motions vertically on screen edges.
 */

class InputDisplay {
    constructor(side = 'left') {
        this.side = side;
        this.history = [];
        this.maxEntries = 12;
    }

    recordInput(input) {
        // Collect active keys for this frame
        const keys = [];
        if (input.up && input.right) keys.push('↗');
        else if (input.up && input.left) keys.push('↖');
        else if (input.down && input.right) keys.push('↘');
        else if (input.down && input.left) keys.push('↙');
        else if (input.up) keys.push('↑');
        else if (input.down) keys.push('↓');
        else if (input.left) keys.push('←');
        else if (input.right) keys.push('→');

        if (input.light) keys.push('LP');
        if (input.heavy) keys.push('HP');
        if (input.special) keys.push('SP');
        if (input.superMove) keys.push('EX');
        if (input.block) keys.push('BL');

        if (keys.length > 0) {
            const entryText = keys.join(' + ');
            // Prevent spamming exact duplicate if holding
            if (this.history.length === 0 || this.history[this.history.length - 1].text !== entryText) {
                this.history.push({ text: entryText, age: 0 });
                if (this.history.length > this.maxEntries) {
                    this.history.shift();
                }
            }
        }
    }

    draw(ctx) {
        ctx.save();
        const startX = (this.side === 'left') ? 20 : 1230;
        const align = (this.side === 'left') ? 'left' : 'right';
        ctx.textAlign = align;
        ctx.font = 'bold 13px "Orbitron", monospace';

        let startY = 460;
        for (let i = this.history.length - 1; i >= 0; i--) {
            const entry = this.history[i];
            entry.age++;
            const alpha = Math.max(0.2, 1 - (entry.age / 180));

            ctx.fillStyle = `rgba(0, 229, 255, ${alpha * 0.9})`;
            ctx.shadowBlur = 4;
            ctx.shadowColor = '#00E5FF';
            ctx.fillText(entry.text, startX, startY);
            startY -= 22;
        }

        ctx.restore();
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = InputDisplay;
}

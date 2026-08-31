/**
 * Battle Arena - Particle & Visual Effects Engine
 * Produces crisp hit sparks, slash arcs, ground smoke, flame plumes, and camera shakes.
 */

class Particle {
    constructor(x, y, vx, vy, color, size, life, shape = 'circle', alphaDecay = true) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.color = color;
        this.size = size;
        this.initialSize = size;
        this.maxLife = life;
        this.life = life;
        this.shape = shape; // 'circle', 'spark_line', 'ring', 'dust'
        this.alpha = 1.0;
        this.alphaDecay = alphaDecay;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life--;
        this.alpha = Math.max(0, this.life / this.maxLife);
        if (this.shape === 'dust') {
            this.size = this.initialSize * (1 + (1 - this.alpha) * 0.8);
            this.vy *= 0.95;
            this.vx *= 0.95;
        } else if (this.shape === 'spark_line') {
            this.vx *= 0.92;
            this.vy *= 0.92;
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = this.color;
        ctx.strokeStyle = this.color;

        if (this.shape === 'circle') {
            ctx.beginPath();
            ctx.arc(this.x, this.y, Math.max(0.5, this.size), 0, Math.PI * 2);
            ctx.fill();
        } else if (this.shape === 'spark_line') {
            ctx.lineWidth = Math.max(1, this.size);
            ctx.beginPath();
            ctx.moveTo(this.x, this.y);
            ctx.lineTo(this.x - this.vx * 3, this.y - this.vy * 3);
            ctx.stroke();
        } else if (this.shape === 'ring') {
            ctx.lineWidth = 3;
            ctx.beginPath();
            const radius = (1 - this.alpha) * this.size * 2;
            ctx.arc(this.x, this.y, radius, 0, Math.PI * 2);
            ctx.stroke();
        } else if (this.shape === 'dust') {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
    }
}

class ParticleEngine {
    constructor() {
        this.particles = [];
        this.projectiles = [];
        this.shakeIntensity = 0;
        this.shakeDecay = 0.9;
        this.hitStopFrames = 0;
    }

    update() {
        // Decrement hit freeze frame
        if (this.hitStopFrames > 0) {
            this.hitStopFrames--;
            return;
        }

        // Update active particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.update();
            if (p.life <= 0) {
                this.particles.splice(i, 1);
            }
        }

        // Update active projectiles
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const proj = this.projectiles[i];
            proj.update();
            
            // Spawn projectile trail particles
            if (proj.isAlive && Math.random() < 0.8) {
                this.particles.push(new Particle(
                    proj.position.x - proj.velocity.x * 0.5 + (Math.random() - 0.5) * 8,
                    proj.position.y - proj.velocity.y * 0.5 + (Math.random() - 0.5) * 8,
                    -proj.velocity.x * 0.15 + (Math.random() - 0.5) * 1.5,
                    (Math.random() - 0.5) * 1.5,
                    proj.color,
                    Math.random() * 4 + 2,
                    16,
                    'circle'
                ));
            }

            if (!proj.isAlive) {
                this.projectiles.splice(i, 1);
            }
        }

        // Decay screen shake
        this.shakeIntensity *= this.shakeDecay;
        if (this.shakeIntensity < 0.1) this.shakeIntensity = 0;
    }

    draw(ctx) {
        // Draw Projectiles
        for (const proj of this.projectiles) {
            ctx.save();
            ctx.shadowBlur = 15;
            ctx.shadowColor = proj.color;
            ctx.fillStyle = proj.color;
            
            if (proj.type === 'fireball') {
                ctx.beginPath();
                ctx.ellipse(proj.position.x, proj.position.y, proj.width / 2, proj.height / 2, 0, 0, Math.PI * 2);
                ctx.fill();
                // Inner core
                ctx.fillStyle = '#FFFFFF';
                ctx.beginPath();
                ctx.ellipse(proj.position.x, proj.position.y, proj.width / 4, proj.height / 4, 0, 0, Math.PI * 2);
                ctx.fill();
            } else if (proj.type === 'whirlwind') {
                ctx.strokeStyle = proj.color;
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.arc(proj.position.x, proj.position.y, proj.height / 2, 0, Math.PI * 2);
                ctx.stroke();
                ctx.beginPath();
                ctx.arc(proj.position.x, proj.position.y, proj.height / 4, 0, Math.PI * 2);
                ctx.stroke();
            } else if (proj.type === 'kunai') {
                ctx.beginPath();
                const dir = proj.facing;
                ctx.moveTo(proj.position.x + dir * 18, proj.position.y);
                ctx.lineTo(proj.position.x - dir * 12, proj.position.y - 8);
                ctx.lineTo(proj.position.x - dir * 12, proj.position.y + 8);
                ctx.closePath();
                ctx.fill();
            } else {
                ctx.fillRect(proj.position.x - proj.width / 2, proj.position.y - proj.height / 2, proj.width, proj.height);
            }
            ctx.restore();
        }

        // Draw Particles
        for (const p of this.particles) {
            p.draw(ctx);
        }
    }

    triggerHitStop(frames = 6) {
        this.hitStopFrames = frames;
    }

    triggerScreenShake(intensity = 8) {
        this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    }

    getShakeOffset() {
        if (this.shakeIntensity <= 0) return { x: 0, y: 0 };
        return {
            x: (Math.random() - 0.5) * this.shakeIntensity * 2,
            y: (Math.random() - 0.5) * this.shakeIntensity * 2
        };
    }

    spawnHitSparks(x, y, color = '#FFEE00', count = 16, isHeavy = false) {
        const speedMultiplier = isHeavy ? 1.5 : 1.0;
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = (Math.random() * 8 + 4) * speedMultiplier;
            this.particles.push(new Particle(
                x,
                y,
                Math.cos(angle) * speed,
                Math.sin(angle) * speed,
                color,
                Math.random() * 3 + 2,
                Math.floor(Math.random() * 12 + 10),
                'spark_line'
            ));
        }

        // Ring shockwave
        this.particles.push(new Particle(
            x, y, 0, 0, color, isHeavy ? 35 : 20, 15, 'ring'
        ));
    }

    spawnBlockSparks(x, y) {
        for (let i = 0; i < 10; i++) {
            const angle = (Math.random() - 0.5) * Math.PI;
            const speed = Math.random() * 6 + 3;
            this.particles.push(new Particle(
                x,
                y,
                Math.cos(angle) * speed,
                Math.sin(angle) * speed,
                '#00E5FF',
                2,
                12,
                'spark_line'
            ));
        }
    }

    spawnLandingDust(x, y, color = 'rgba(200, 200, 220, 0.4)') {
        for (let i = 0; i < 8; i++) {
            const vx = (Math.random() - 0.5) * 5;
            const vy = -Math.random() * 2;
            this.particles.push(new Particle(
                x + (Math.random() - 0.5) * 20,
                y - 5,
                vx,
                vy,
                color,
                Math.random() * 6 + 4,
                18,
                'dust'
            ));
        }
    }

    spawnSuperFlash(x, y, color) {
        this.triggerHitStop(14);
        this.triggerScreenShake(12);
        for (let i = 0; i < 30; i++) {
            const angle = (i / 30) * Math.PI * 2;
            const speed = Math.random() * 12 + 6;
            this.particles.push(new Particle(
                x,
                y,
                Math.cos(angle) * speed,
                Math.sin(angle) * speed,
                color,
                4,
                24,
                'spark_line'
            ));
        }
        this.particles.push(new Particle(x, y, 0, 0, '#FFFFFF', 60, 20, 'ring'));
    }

    addProjectile(proj) {
        this.projectiles.push(proj);
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { Particle, ParticleEngine };
}

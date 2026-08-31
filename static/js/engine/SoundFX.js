/**
 * Battle Arena - Web Audio Procedural Synthesizer & SoundFX Engine
 * 100% pure procedural Web Audio API sound generation. Zero external asset dependencies.
 */

class SoundFX {
    constructor() {
        this.ctx = null;
        this.masterGain = null;
        this.sfxGain = null;
        this.musicGain = null;
        this.isMuted = false;
        this.musicPlaying = false;
        this.musicTimer = null;
        this.soundVolume = 0.8;
        this.musicVolume = 0.5;
        this.step = 0;
    }

    init() {
        if (this.ctx) return;
        try {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioContext();
            
            this.masterGain = this.ctx.createGain();
            this.masterGain.gain.setValueAtTime(1.0, this.ctx.currentTime);
            this.masterGain.connect(this.ctx.destination);

            this.sfxGain = this.ctx.createGain();
            this.sfxGain.gain.setValueAtTime(this.soundVolume, this.ctx.currentTime);
            this.sfxGain.connect(this.masterGain);

            this.musicGain = this.ctx.createGain();
            this.musicGain.gain.setValueAtTime(this.musicVolume, this.ctx.currentTime);
            this.musicGain.connect(this.masterGain);
        } catch (e) {
            console.warn("Web Audio not supported:", e);
        }
    }

    ensureContext() {
        if (!this.ctx) {
            this.init();
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    setVolumes(sfxVol, musVol) {
        this.soundVolume = sfxVol;
        this.musicVolume = musVol;
        if (this.sfxGain) this.sfxGain.gain.setValueAtTime(sfxVol, this.ctx.currentTime);
        if (this.musicGain) this.musicGain.gain.setValueAtTime(musVol, this.ctx.currentTime);
    }

    // --- SFX SYNTHESIZERS ---

    playLightHit() {
        this.ensureContext();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        
        // Punch impact oscillator
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.09);
        
        gain.gain.setValueAtTime(0.7, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.09);
        
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.09);
        
        // Noise burst snap
        this.createNoiseBurst(now, 0.05, 0.4, 1800);
    }

    playHeavyHit() {
        this.ensureContext();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;

        // Sub bass thump
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(160, now);
        osc.frequency.exponentialRampToValueAtTime(30, now + 0.22);

        gain.gain.setValueAtTime(0.9, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.22);

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(800, now);
        filter.frequency.exponentialRampToValueAtTime(100, now + 0.22);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.22);

        this.createNoiseBurst(now, 0.12, 0.7, 1200);
    }

    playBlock() {
        this.ensureContext();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(1200, now);
        osc.frequency.exponentialRampToValueAtTime(300, now + 0.1);

        gain.gain.setValueAtTime(0.6, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.1);

        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.1);
    }

    playSpecialWhoosh(pitch = 440) {
        this.ensureContext();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(pitch, now);
        osc.frequency.exponentialRampToValueAtTime(pitch * 2.2, now + 0.25);

        gain.gain.setValueAtTime(0.5, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 0.25);

        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 0.25);
    }

    playSuperFlash() {
        this.ensureContext();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;

        // Blinding freeze chime
        [523.25, 659.25, 783.99, 1046.50].forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now + idx * 0.04);

            gain.gain.setValueAtTime(0.4, now + idx * 0.04);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.6);

            osc.connect(gain);
            gain.connect(this.sfxGain);
            osc.start(now + idx * 0.04);
            osc.stop(now + 0.6);
        });
    }

    playRoundAnnounce() {
        this.ensureContext();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;

        [440, 554.37, 659.25].forEach(freq => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'sawtooth';
            osc.frequency.setValueAtTime(freq, now);
            gain.gain.setValueAtTime(0.3, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
            osc.connect(gain);
            gain.connect(this.sfxGain);
            osc.start(now);
            osc.stop(now + 0.4);
        });
    }

    playFightAnnounce() {
        this.ensureContext();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;

        [330, 440, 660, 880].forEach((freq, idx) => {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'square';
            osc.frequency.setValueAtTime(freq, now + idx * 0.05);
            gain.gain.setValueAtTime(0.35, now + idx * 0.05);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
            osc.connect(gain);
            gain.connect(this.sfxGain);
            osc.start(now + idx * 0.05);
            osc.stop(now + 0.5);
        });
    }

    playKOBassDrop() {
        this.ensureContext();
        if (!this.ctx) return;
        const now = this.ctx.currentTime;

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(25, now + 1.2);

        gain.gain.setValueAtTime(1.0, now);
        gain.gain.exponentialRampToValueAtTime(0.01, now + 1.2);

        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(now);
        osc.stop(now + 1.2);
    }

    createNoiseBurst(time, duration, volume, filterFreq) {
        const bufferSize = this.ctx.sampleRate * duration;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(filterFreq, time);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(volume, time);
        gain.gain.exponentialRampToValueAtTime(0.01, time + duration);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.sfxGain);
        noise.start(time);
    }

    // --- PROCEDURAL SYNTHWAVE MUSIC ENGINE ---

    startMusic() {
        if (this.musicPlaying) return;
        this.ensureContext();
        if (!this.ctx) return;
        this.musicPlaying = true;
        this.step = 0;
        this.scheduleMusicBeat();
    }

    stopMusic() {
        this.musicPlaying = false;
        if (this.musicTimer) {
            clearTimeout(this.musicTimer);
            this.musicTimer = null;
        }
    }

    scheduleMusicBeat() {
        if (!this.musicPlaying || !this.ctx) return;

        const bpm = 128;
        const sixteenthTime = 60 / bpm / 4;
        const now = this.ctx.currentTime;

        // Bassline pattern in D minor (D2, F2, G2, A2)
        const bassNotes = [73.42, 73.42, 87.31, 73.42, 98.00, 73.42, 110.00, 98.00];
        const bassFreq = bassNotes[this.step % bassNotes.length];

        // Play 16th bass synth
        if (this.step % 2 === 0) {
            const bOsc = this.ctx.createOscillator();
            const bGain = this.ctx.createGain();
            const bFilter = this.ctx.createBiquadFilter();

            bOsc.type = 'sawtooth';
            bOsc.frequency.setValueAtTime(bassFreq, now);

            bFilter.type = 'lowpass';
            bFilter.frequency.setValueAtTime(450, now);
            bFilter.frequency.exponentialRampToValueAtTime(120, now + 0.1);

            bGain.gain.setValueAtTime(0.25, now);
            bGain.gain.exponentialRampToValueAtTime(0.01, now + 0.12);

            bOsc.connect(bFilter);
            bFilter.connect(bGain);
            bGain.connect(this.musicGain);
            bOsc.start(now);
            bOsc.stop(now + 0.12);
        }

        // Kick on 1, 5, 9, 13 (four on the floor)
        if (this.step % 4 === 0) {
            const kOsc = this.ctx.createOscillator();
            const kGain = this.ctx.createGain();
            kOsc.frequency.setValueAtTime(130, now);
            kOsc.frequency.exponentialRampToValueAtTime(35, now + 0.09);
            kGain.gain.setValueAtTime(0.5, now);
            kGain.gain.exponentialRampToValueAtTime(0.01, now + 0.09);
            kOsc.connect(kGain);
            kGain.connect(this.musicGain);
            kOsc.start(now);
            kOsc.stop(now + 0.09);
        }

        // Snare / Clap on 4 and 12
        if (this.step % 8 === 4) {
            this.createNoiseBurst(now, 0.08, 0.2, 2400);
        }

        // Hi-hat on every offbeat 16th
        if (this.step % 2 === 1) {
            this.createNoiseBurst(now, 0.02, 0.08, 6000);
        }

        this.step++;
        this.musicTimer = setTimeout(() => this.scheduleMusicBeat(), sixteenthTime * 1000);
    }
}

// Singleton global sound instance
window.soundFX = new SoundFX();

if (typeof module !== 'undefined' && module.exports) {
    module.exports = SoundFX;
}

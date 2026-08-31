/**
 * Battle Arena - Spatial Acoustics & Voiceover DSP
 */
class SpatialAcousticEngine {
    constructor(audioContext) {
        this.ctx = audioContext;
        this.panner = null;
        if (this.ctx && this.ctx.createPanner) {
            this.panner = this.ctx.createPanner();
            this.panner.panningModel = 'HRTF';
            this.panner.distanceModel = 'inverse';
        }
    }

    updateFighterStereoPosition(fighterX, arenaWidth = 1280) {
        if (!this.panner || !this.ctx) return;
        const normalizedX = (fighterX - (arenaWidth / 2)) / (arenaWidth / 2);
        const now = this.ctx.currentTime;
        if (this.panner.positionX) {
            this.panner.positionX.setValueAtTime(normalizedX * 10, now);
        }
    }
}
if (typeof module !== 'undefined') { module.exports = SpatialAcousticEngine; }

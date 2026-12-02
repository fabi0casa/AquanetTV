/**
 * Aquanet TV - Controlador: volume.
 */
(function () {
    'use strict';

    const { asset } = window.AquanetAppContext;

    Object.assign(window.RetroTVController.prototype, {
            applyVolumeToMedia() {
                if (this.customVideo) {
                    this.customVideo.volume = this.volume;
                    this.customVideo.muted = this.isMuted;
                }
                this.showVolumeIcon();
            },
    
            showVolumeIcon() {
                if (!this.volIcon) return;
                const pct = Math.round(this.volume * 100);
                let name = 'volume-max.png';
                if (this.isMuted || pct === 0) name = 'volume-zero.png';
                else if (pct <= 33) name = 'volume-min.png';
                else if (pct <= 66) name = 'volume-med.png';
                this.volIcon.src = asset(name);
            },
    
            adjustVolume(delta) {
                if (!this.isPowerOn) return;
                this.isMuted = false;
                this.volume = Math.max(0, Math.min(1, this.volume + delta));
                this.applyVolumeToMedia();
                this.store.saveSettings({ volume: this.volume, muted: this.isMuted });
                this.showVolumeOSD();
            },
    
            volumeUp() {
                this.adjustVolume(0.05);
            },
    
            volumeDown() {
                this.adjustVolume(-0.05);
            },
    
            toggleMute() {
                if (!this.isPowerOn) return;
                this.isMuted = !this.isMuted;
                this.applyVolumeToMedia();
                this.store.saveSettings({ muted: this.isMuted });
                this.showVolumeOSD();
            },
    
            showVolumeOSD() {
                if (!this.osdVolumeBox) return;
                const pct = Math.round(this.volume * 100);
                if (this.volBarFill) this.volBarFill.style.height = (this.isMuted || pct === 0) ? '0%' : `${pct}%`;
                if (this.volText) {
                    this.volText.innerText = (this.isMuted || pct === 0) ? 'MUTE' : `VOL ${pct}%`;
                    this.volText.classList.toggle('muted', this.isMuted || pct === 0);
                }
                this.showVolumeIcon();
    
                this.osdVolumeBox.classList.remove('hidden');
                if (this.volumeTimeout) clearTimeout(this.volumeTimeout);
                this.volumeTimeout = setTimeout(() => {
                    this.osdVolumeBox.classList.add('hidden');
                }, 2200);
            }
    });
})();

/**
 * Aquanet TV - Controlador: preferences.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
            applyStoredSettings() {
                const settings = this.store.getSettings();
                this.volume = Number.isFinite(settings.volume) ? settings.volume : 0.7;
                this.isMuted = Boolean(settings.muted);
                this.isCRTActive = Boolean(settings.crt);
                this.screenEffects = Array.isArray(settings.screenEffects)
                    ? settings.screenEffects.slice()
                    : (settings.screenEffect && settings.screenEffect !== 'none' ? [settings.screenEffect] : (this.isCRTActive ? ['crt'] : []));
                this.screenEffect = this.screenEffects[0] || 'none';
                this.videoFilter = settings.filter || 'none';
            },
    
            applyScreenEffect() {
                const effects = ['crt', 'ratio43', 'vhs', 'retro60'];
                const active = id => this.screenEffects.includes(id);
                const app = document.getElementById('tv-app');
                if (app) {
                    effects.forEach(id => app.classList.toggle('effect-' + id, active(id)));
                }
                if (this.crtLayer) this.crtLayer.classList.toggle('disabled', !active('crt'));
                if (this.vhsLayer) this.vhsLayer.classList.toggle('disabled', !active('vhs'));
                if (this.retro60Layer) this.retro60Layer.classList.toggle('disabled', !active('retro60'));
                document.querySelectorAll('#settings-effect-grid [data-screen-effect]').forEach(btn => {
                    const id = btn.getAttribute('data-screen-effect');
                    btn.classList.toggle('active', id === 'none' ? this.screenEffects.length === 0 : active(id));
                });
            },
    
            applyCRTState() {
                this.applyScreenEffect();
            },
    
            toggleScreenEffect(id) {
                if (!id) return;
                if (id === 'none') {
                    this.screenEffects = [];
                } else if (this.screenEffects.includes(id)) {
                    this.screenEffects = this.screenEffects.filter(effect => effect !== id);
                } else {
                    this.screenEffects = this.screenEffects.concat(id);
                }
                this.screenEffect = this.screenEffects[0] || 'none';
                this.isCRTActive = this.screenEffects.includes('crt');
                this.applyScreenEffect();
                this.store.saveSettings({
                    screenEffects: this.screenEffects,
                    screenEffect: this.screenEffect,
                    crt: this.isCRTActive
                });
            },
    
            setScreenEffect(id) {
                this.toggleScreenEffect(id);
            },
    
            toggleCRT() {
                this.toggleScreenEffect('crt');
            },
    
            applyVideoFilter() {
                const app = document.getElementById('tv-app');
                if (app) {
                    ['vivid', 'cinema', 'warm', 'cool', 'night', 'soft', 'mono'].forEach(id => {
                        app.classList.toggle('video-filter-' + id, id === this.videoFilter);
                    });
                }
                document.querySelectorAll('#settings-filter-grid [data-video-filter]').forEach(btn => {
                    btn.classList.toggle('active', btn.getAttribute('data-video-filter') === this.videoFilter);
                });
            },
    
            setVideoFilter(id) {
                this.videoFilter = id || 'none';
                this.applyVideoFilter();
                this.store.saveSettings({ filter: this.videoFilter });
            }
    });
})();

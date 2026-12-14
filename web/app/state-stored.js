/**
 * Aquanet TV - Inicialização de estado do controlador.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
        setupStoredState() {
            // Configurações persistidas
            const settings = this.store.getSettings();
            this.volume = Number.isFinite(settings.volume) ? settings.volume : 0.7;
            this.isMuted = Boolean(settings.muted);
            this.isCRTActive = Boolean(settings.crt);
            this.screenEffects = Array.isArray(settings.screenEffects)
                ? settings.screenEffects.slice()
                : (settings.screenEffect && settings.screenEffect !== 'none' ? [settings.screenEffect] : (this.isCRTActive ? ['crt'] : []));
            this.screenEffect = this.screenEffects[0] || 'none';
            this.videoFilter = settings.filter || 'none';
            this.themeId = ['dorfic', 'frutiger', 'yellowaero', 'redaero', 'cyber', 'neobrutalism'].indexOf(settings.theme) >= 0
                ? settings.theme
                : 'aquanet';
            this.playlistId = settings.activePlaylistId || 'all';
            this.savedChannelKey = settings.lastChannelKey || null;
            this.initialChannelKey = settings.lastChannelKey || null;
            this.providerReady = false;

            // Perfis do controle remoto: template ativo + overrides do usuário
            this.remoteProfileState = this.store.getRemoteProfile();
            this.remoteProfile = (window.AquanetRemoteProfiles && window.AquanetRemoteProfiles.getProfile(this.remoteProfileState.activeId)) || null;
            if (!this.remoteProfile && window.AquanetRemoteProfiles) {
                this.remoteProfileState.activeId = window.AquanetRemoteProfiles.FALLBACK_ID;
                this.remoteProfile = window.AquanetRemoteProfiles.resolveProfile(this.remoteProfileState.activeId);
            }
            this.remoteMap = this.getProfileOverrides(this.remoteProfileState.activeId);
        }
    });
})();

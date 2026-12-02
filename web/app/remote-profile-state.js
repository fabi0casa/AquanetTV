/**
 * Aquanet TV - Controlador: remote-profile-state.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
            getProfileOverrides(profileId) {
                const state = this.remoteProfileState;
                if (!state.overrides[profileId] || typeof state.overrides[profileId] !== 'object') {
                    state.overrides[profileId] = {};
                }
                return state.overrides[profileId];
            },
    
            persistRemoteOverrides() {
                const id = this.remoteProfileState.activeId;
                this.remoteProfileState.overrides[id] = this.remoteMap;
                this.store.saveRemoteProfile(this.remoteProfileState);
                if (id === 'padrao') {
                    this.store.saveRemoteMap(Object.assign({}, this.remoteMap));
                }
            },
    
            profileHasColors() {
                const api = window.AquanetRemoteProfiles;
                if (!api) return true;
                return api.hasColors(this.remoteProfile);
            },
    
            /**
             * Fire TV e TV Box Simples: as setas laterais sempre trocam de canal,
             * sem navegar na prévia do banner nem esperar OK.
             */
            profileZapsWithArrows() {
                const id = (this.remoteProfileState && this.remoteProfileState.activeId) || '';
                return id === 'firetv' || id === 'simples';
            },
    
            isActionAvailable(actionId) {
                const api = window.AquanetRemoteProfiles;
                if (!api) return true;
                return api.isActionAvailable(this.remoteProfile, actionId);
            },
    
            applyRemoteProfile(id, options) {
                const api = window.AquanetRemoteProfiles;
                const profile = api && api.getProfile(id);
                if (!profile) return;
    
                this.remoteProfileState.activeId = profile.id;
                this.remoteProfile = profile;
                this.remoteMap = this.getProfileOverrides(profile.id);
                this.remoteTestMode = false;
                this.remapAction = null;
                this.store.saveRemoteProfile(this.remoteProfileState);
                if (profile.id === 'padrao') {
                    this.store.saveRemoteMap(Object.assign({}, this.remoteMap));
                }
    
                this.applyProfileToUI();
                this.renderRemoteProfiles();
                this.renderRemoteList();
                this.renderRemoteProfileStatus();
    
                const status = document.getElementById('remote-test-status');
                if (status && options && options.source === 'detect') {
                    status.classList.add('active');
                    status.innerText = `Perfil "${profile.name}" aplicado. As teclas padrão agora seguem este controle.`;
                }
            },
    
            applyProfileToUI() {
                const app = document.getElementById('tv-app');
                if (!app) return;
                const hasColors = this.profileHasColors();
                app.classList.toggle('profile-no-colors', !hasColors);
                app.classList.toggle('profile-colors', hasColors);
            }
    });
})();

/**
 * Aquanet TV - Controlador: remote-detect-apply.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
            applyDetectedProfile() {
                const outcome = this.detectState && this.detectState.result;
                if (!outcome || !outcome.applyId) return;
    
                const id = outcome.applyId;
                const api = window.AquanetRemoteProfiles;
                const profile = api && api.getProfile(id);
    
                this.applyRemoteProfile(id, { source: 'detect' });
                this.cancelRemoteDetection({ silent: true });
    
                const status = document.getElementById('remote-test-status');
                if (status && profile) {
                    status.classList.add('active');
                    status.innerText = window.AquanetI18n.t('remote.test.profileApplied', { name: profile.name });
                }
            },
    
            cancelRemoteDetection(options) {
                this.detectAwaitKey = null;
                this.detectState = null;
    
                const panel = document.getElementById('remote-detect-panel');
                if (panel) panel.classList.add('hidden');
                const result = document.getElementById('remote-detect-result');
                if (result) result.classList.add('hidden');
    
                if (!options || !options.silent) {
                    const status = document.getElementById('remote-test-status');
                    if (status) {
                        status.classList.remove('active');
                        status.innerText = window.AquanetI18n.t('remote.test.detectCancelled');
                    }
                }
            }
    });
})();

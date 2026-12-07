/**
 * Aquanet TV - Controlador: settings-bind.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
            bindSettingsModal() {
                if (!this.modalSettings) return;
    
                const closeBtn = document.getElementById('btn-close-settings');
                if (closeBtn) closeBtn.addEventListener('click', () => this.closeSettings());
    
                document.querySelectorAll('.settings-tab-btn').forEach(btn => {
                    btn.addEventListener('click', () => this.setSettingsTab(btn.getAttribute('data-settings-tab')));
                });
    
                const addAccount = document.getElementById('btn-settings-add-account');
                if (addAccount) {
                    addAccount.addEventListener('click', () => {
                        this.closeSettings();
                        this.openLoginModal();
                    });
                }
    
                const logout = document.getElementById('btn-settings-logout');
                if (logout) logout.addEventListener('click', () => this.handleLogout());
    
                document.querySelectorAll('#settings-filter-grid [data-video-filter]').forEach(btn => {
                    btn.addEventListener('click', () => this.setVideoFilter(btn.getAttribute('data-video-filter')));
                });
    
                document.querySelectorAll('#settings-effect-grid [data-screen-effect]').forEach(btn => {
                    btn.addEventListener('click', () => this.toggleScreenEffect(btn.getAttribute('data-screen-effect')));
                });
    
                document.querySelectorAll('#theme-grid [data-theme-choice]').forEach(card => {
                    card.addEventListener('click', () => this.setTheme(card.getAttribute('data-theme-choice')));
                });
    
                this.renderLanguagePanel();
                
                const test = document.getElementById('btn-remote-test');
                if (test) test.addEventListener('click', () => this.startRemoteTest());
    
                const reset = document.getElementById('btn-remote-reset');
                if (reset) reset.addEventListener('click', () => this.resetRemoteMap());
    
                const detect = document.getElementById('btn-remote-detect');
                if (detect) detect.addEventListener('click', () => this.startRemoteDetection());
    
                const detectCancel = document.getElementById('btn-remote-detect-cancel');
                if (detectCancel) detectCancel.addEventListener('click', () => this.cancelRemoteDetection());
    
                const detectYes = document.getElementById('btn-remote-detect-yes');
                if (detectYes) detectYes.addEventListener('click', () => this.answerDetect('yes'));
    
                const detectNo = document.getElementById('btn-remote-detect-no');
                if (detectNo) detectNo.addEventListener('click', () => this.answerDetect('no'));
    
                const detectSkip = document.getElementById('btn-remote-detect-skip');
                if (detectSkip) detectSkip.addEventListener('click', () => this.answerDetect('unknown'));
    
                const detectApply = document.getElementById('btn-remote-detect-apply');
                if (detectApply) detectApply.addEventListener('click', () => this.applyDetectedProfile());
    
                const detectKeep = document.getElementById('btn-remote-detect-keep');
                if (detectKeep) detectKeep.addEventListener('click', () => this.cancelRemoteDetection());
    
                const clear = document.getElementById('btn-clear-reminders');
                if (clear) {
                    clear.addEventListener('click', () => {
                        this.store.saveReminders([]);
                        this.renderRemindersList();
                        if (this.isGuideOpen) {
                            this.buildEPGGrid();
                            this.updateEPGSelection();
                        }
                    });
                }
            }
    });
})();

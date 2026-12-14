/**
 * Aquanet TV - Controlador: settings-navigation.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
            openSettings(tab) {
                if (!this.modalSettings) return;
                this.closeGuide();
                this.closeMiniGuide();
                this.closeVod({ keepLiveSuspended: true });
                this.hideBanner();
                this.isSettingsOpen = true;
                this.setActiveScreen('settings');
                this.modalSettings.classList.add('active');
                this.renderSettingsAccount();
                this.renderLanguagePanel();
                this.renderRemoteProfiles();
                this.renderRemoteList();
                this.renderRemindersList();
                this.applyVideoFilter();
                this.applyScreenEffect();
                this.applyTheme();
                this.renderZoomValue();
                this.setSettingsTab(tab || this.settingsTab || 'account');
            },
    
            closeSettings() {
                if (!this.modalSettings) return;
                this.modalSettings.classList.remove('active');
                this.isSettingsOpen = false;
                this.remoteTestMode = false;
                this.remapAction = null;
                this.detectAwaitKey = null;
                this.toggleQuickActions(false);
                this.setActiveScreen('tv');
                this.resumeLivePlayback();
            },
    
            setSettingsTab(tab) {
                this.settingsTab = tab || 'account';
                this.settingsFocusIndex = 0;
                document.querySelectorAll('.settings-tab-btn').forEach(btn => {
                    btn.classList.toggle('active', btn.getAttribute('data-settings-tab') === this.settingsTab);
                });
                document.querySelectorAll('.settings-panel').forEach(panel => {
                    panel.classList.toggle('active', panel.id === `settings-panel-${this.settingsTab}`);
                });
                this.focusSettingsIndex();
            },
    
            getSettingsFocusables() {
                const panel = document.getElementById(`settings-panel-${this.settingsTab}`);
                if (!panel) return [];
                const list = Array.from(panel.querySelectorAll('button, input, [tabindex="0"]'));
                const close = document.getElementById('btn-close-settings');
                if (close) list.push(close);
                return list.filter(el => !el.disabled && el.offsetParent !== null);
            },
    
            focusSettingsIndex() {
                const list = this.getSettingsFocusables();
                if (!list.length) return;
                if (this.settingsFocusIndex < 0) this.settingsFocusIndex = 0;
                if (this.settingsFocusIndex >= list.length) this.settingsFocusIndex = list.length - 1;
                const el = list[this.settingsFocusIndex];
                if (el && typeof el.focus === 'function') el.focus();
                list.forEach((item, idx) => item.classList.toggle('remote-focused', idx === this.settingsFocusIndex));
            },
    
            moveSettingsFocus(delta) {
                const list = this.getSettingsFocusables();
                if (!list.length) return;
                this.settingsFocusIndex = (this.settingsFocusIndex + delta + list.length) % list.length;
                this.focusSettingsIndex();
            },
    
            activateSettingsFocus() {
                const list = this.getSettingsFocusables();
                const el = list[this.settingsFocusIndex];
                if (el && typeof el.click === 'function') {
                    el.click();
                }
            },
    
            moveSettingsTab(delta) {
                const order = ['account', 'playback', 'themes', 'language', 'remote', 'reminders'];
                let idx = order.indexOf(this.settingsTab);
                if (idx === -1) idx = 0;
                idx = (idx + delta + order.length) % order.length;
                this.setSettingsTab(order[idx]);
            }
    });
})();

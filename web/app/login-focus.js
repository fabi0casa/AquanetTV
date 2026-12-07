/**
 * Aquanet TV - Controlador: login-focus.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
            getLoginFocusables() {
                if (!this.modalLogin) return [];
                const items = [];
                const accountsBox = document.getElementById('login-accounts-list');
                if (accountsBox) {
                    accountsBox.querySelectorAll('.account-card, button').forEach(el => {
                        if (el.offsetParent !== null) items.push(el);
                    });
                }
                this.modalLogin.querySelectorAll('.login-provider-tabs .login-tab-btn').forEach(el => {
                    if (el.offsetParent !== null) items.push(el);
                });
                const panel = this.modalLogin.querySelector('.login-tab-panel.active');
                if (panel) {
                    panel.querySelectorAll('input').forEach(el => {
                        if (el.offsetParent !== null) items.push(el);
                    });
                }
                this.modalLogin.querySelectorAll('.login-actions .btn-modal').forEach(el => {
                    if (el.offsetParent !== null) items.push(el);
                });
                return items;
            },
    
            focusLoginIndex(index) {
                const list = this.getLoginFocusables();
                if (!list.length) return;
                this.loginFocusIndex = ((index % list.length) + list.length) % list.length;
                list.forEach((el, idx) => el.classList.toggle('remote-focused', idx === this.loginFocusIndex));
                const el = list[this.loginFocusIndex];
                if (!el) return;
                if (el.tagName === 'INPUT') {
                    // Navegar não deve abrir o teclado: só o OK abre.
                    if (document.activeElement && document.activeElement !== el && document.activeElement.blur) {
                        document.activeElement.blur();
                    }
                } else {
                    el.focus();
                }
                el.scrollIntoView({ block: 'nearest' });
            },
    
            activateLoginFocus() {
                const list = this.getLoginFocusables();
                const el = list[this.loginFocusIndex];
                if (!el) return false;
                if (el.tagName === 'INPUT') {
                    el.focus();
                    try { el.select(); } catch (e) {}
                    return true;
                }
                if (typeof el.click === 'function') {
                    el.click();
                    return true;
                }
                return false;
            },
    
            readLoginConfig() {
                const tab = this.activeLoginTab;
                const config = { type: tab };
    
                if (tab === 'xtream') {
                    config.server = (document.getElementById('xtream-server') || {}).value || '';
                    config.username = (document.getElementById('xtream-user') || {}).value || '';
                    config.password = (document.getElementById('xtream-pass') || {}).value || '';
                    config.server = config.server.trim();
                    config.username = config.username.trim();
                    config.password = config.password.trim();
                    if (!config.server || !config.username || !config.password) {
                        this.showLoginStatus(window.AquanetI18n.t('login.errors.xtreamRequired'), 'error');
                        return null;
                    }
                } else if (tab === 'ezhome') {
                    config.server = ((document.getElementById('ezhome-server') || {}).value || '').trim();
                    config.username = ((document.getElementById('ezhome-user') || {}).value || '').trim();
                    config.password = ((document.getElementById('ezhome-pass') || {}).value || '').trim();
                    if (!config.server || !config.username) {
                        this.showLoginStatus(window.AquanetI18n.t('login.errors.ezhomeRequired'), 'error');
                        return null;
                    }
                } else if (tab === 'fasto') {
                    config.server = ((document.getElementById('fasto-server') || {}).value || '').trim();
                    config.username = ((document.getElementById('fasto-user') || {}).value || '').trim();
                    config.password = ((document.getElementById('fasto-pass') || {}).value || '').trim();
                    if (!config.server) {
                        this.showLoginStatus(window.AquanetI18n.t('login.errors.fastoRequired'), 'error');
                        return null;
                    }
                } else if (tab === 'm3u') {
                    config.m3uUrl = ((document.getElementById('m3u-url') || {}).value || '').trim();
                    config.epgUrl = ((document.getElementById('m3u-epg-url') || {}).value || '').trim();
                    if (!config.m3uUrl) {
                        this.showLoginStatus(window.AquanetI18n.t('login.errors.m3uRequired'), 'error');
                        return null;
                    }
                }
    
                return config;
            },
    
            async handleLoginConnect() {
                const config = this.readLoginConfig();
                if (!config) return;
    
                try {
                    await this.loadIPTVConfig(config);
                } catch (err) {
                    console.error('[IPTV] Erro ao conectar:', err);
                    this.showLoginStatus(err.message || window.AquanetI18n.t('login.errors.tuneFailed'), 'error');
                }
            }
    });
})();

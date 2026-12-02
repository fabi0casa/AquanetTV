/**
 * Aquanet TV - Controlador: login.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
            bindLoginModal() {
                if (!this.modalLogin) return;
    
                document.querySelectorAll('.login-tab-btn').forEach(btn => {
                    btn.addEventListener('click', () => this.switchLoginTab(btn.getAttribute('data-tab')));
                });
    
                const connect = document.getElementById('btn-login-connect');
                if (connect) connect.addEventListener('click', () => this.handleLoginConnect());
    
                const cancel = document.getElementById('btn-login-cancel');
                if (cancel) cancel.addEventListener('click', () => this.closeLoginModal());
            },
    
            switchLoginTab(tab) {
                this.activeLoginTab = tab;
                document.querySelectorAll('.login-tab-btn').forEach(btn => {
                    btn.classList.toggle('active', btn.getAttribute('data-tab') === tab);
                });
                document.querySelectorAll('.login-tab-panel').forEach(panel => {
                    panel.classList.toggle('active', panel.id === `tab-panel-${tab}`);
                });
            },
    
            showLoginStatus(message, type) {
                const box = document.getElementById('login-status-box');
                const orb = document.getElementById('login-status-orb');
                const text = document.getElementById('login-status-text');
                if (!box || !orb || !text) return;
                box.classList.remove('hidden');
                orb.className = 'status-orb ' + (type || 'info');
                text.innerText = message;
            },
    
            openLoginModal(error) {
                if (!this.modalLogin) return;
                this.closeSettings();
                this.modalLogin.classList.add('active');
                this.setActiveScreen('login');
                this.renderLoginAccounts();
    
                const saved = window.GenericIPTVManager.getSavedConfig();
                if (saved) {
                    if (saved.type) this.switchLoginTab(saved.type);
                    const serverEl = document.getElementById(`${saved.type}-server`);
                    const userEl = document.getElementById(`${saved.type}-user`);
                    if (serverEl && saved.server) serverEl.value = saved.server;
                    if (userEl && saved.username) userEl.value = saved.username;
                    const m3uEl = document.getElementById('m3u-url');
                    const epgEl = document.getElementById('m3u-epg-url');
                    if (m3uEl && saved.m3uUrl) m3uEl.value = saved.m3uUrl;
                    if (epgEl && saved.epgUrl) epgEl.value = saved.epgUrl;
                }
    
                const cancel = document.getElementById('btn-login-cancel');
                if (cancel) cancel.classList.toggle('hidden', !saved && this.store.getAccounts().length === 0);
    
                this.loginFocusIndex = 0;
                this.focusLoginIndex(0);
    
                if (error) {
                    this.showLoginStatus(error, 'error');
                } else {
                    const box = document.getElementById('login-status-box');
                    if (box) box.classList.add('hidden');
                }
            },
    
            closeLoginModal() {
                if (this.modalLogin) this.modalLogin.classList.remove('active');
                this.setActiveScreen('tv');
            },
    
            isLoginOpen() {
                return Boolean(this.modalLogin && this.modalLogin.classList.contains('active'));
            }
    });
})();

/**
 * Aquanet TV - Controlador: account-actions.
 */
(function () {
    'use strict';

    const { t } = window.AquanetI18n;

    Object.assign(window.RetroTVController.prototype, {
            async switchToAccount(id) {
                const account = this.store.getAccounts().find(item => item.id === id);
                if (!account) return;
                const config = this.accountConfig(account);
                if (!config) return;
    
                const name = account.username || this.accountTypeLabel(account.type);
                this.showLoginStatus(t('login.accountTuning', { name: name }), 'connecting');
    
                try {
                    await this.loadIPTVConfig(config, { accountId: account.id });
                } catch (err) {
                    console.error('[Contas] Falha ao alternar de conta:', err);
                    this.openLoginModal(err.message || t('login.accountFailed'));
                }
            },
    
            removeAccount(id) {
                const account = this.store.getAccounts().find(item => item.id === id);
                if (!account) return;
    
                const wasActive = this.store.getActiveAccountId() === id;
                this.store.removeAccount(id);
    
                if (wasActive) {
                    this.handleLogout();
                    return;
                }
    
                this.renderSettingsAccount();
                this.renderLoginAccounts();
            }
    });
})();

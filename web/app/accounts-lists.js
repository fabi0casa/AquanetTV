/**
 * Aquanet TV - Controlador: listas de contas no login e nas configurações.
 */
(function () {
    'use strict';

    const { t } = window.AquanetI18n;

    Object.assign(window.RetroTVController.prototype, {
        renderLoginAccounts() {
            const wrapper = document.getElementById('login-accounts');
            const accounts = this.store.getAccounts();
            if (wrapper) wrapper.classList.toggle('hidden', accounts.length === 0);
            this.renderAccountCards('login-accounts-list', t('accounts.none'));
        },

        renderSettingsAccounts() {
            this.renderAccountCards('settings-accounts-list', t('accounts.noneTapAdd'));
        }
    });
})();

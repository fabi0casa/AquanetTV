/**
 * Aquanet TV - Controlador: listas de contas no login e nas configurações.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
        renderLoginAccounts() {
            const wrapper = document.getElementById('login-accounts');
            const accounts = this.store.getAccounts();
            if (wrapper) wrapper.classList.toggle('hidden', accounts.length === 0);
            this.renderAccountCards('login-accounts-list', 'Nenhuma conta salva ainda.');
        },

        renderSettingsAccounts() {
            this.renderAccountCards('settings-accounts-list', 'Nenhuma conta salva. Toque em "+ Adicionar Conta" para guardar a primeira.');
        }
    });
})();

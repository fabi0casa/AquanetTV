/**
 * Aquanet TV - Controlador: dados e senha das contas salvas.
 */
(function () {
    'use strict';

    const { t } = window.AquanetI18n;

    Object.assign(window.RetroTVController.prototype, {
        accountTypeLabel(type) {
            const names = { xtream: 'XTREAM', ezhome: 'EZHOME', fasto: 'FASTO', m3u: 'M3U' };
            return names[type] || String(type || '').toUpperCase();
        },

        accountProviderUrl(account) {
            if (!account) return '';
            return account.type === 'm3u' ? (account.m3uUrl || '') : (account.server || '');
        },

        accountConfig(account) {
            if (!account || !account.type) return null;
            if (account.type === 'm3u') {
                return { type: 'm3u', m3uUrl: account.m3uUrl || '', epgUrl: account.epgUrl || '' };
            }
            return {
                type: account.type,
                server: account.server || '',
                username: account.username || '',
                password: account.password || ''
            };
        },

        accountPasswordMask() {
            return '•'.repeat(8);
        },

        toggleAccountPassword(btn) {
            if (!btn) return;
            const id = btn.getAttribute('data-account-reveal');
            const account = this.store.getAccounts().find(item => item.id === id);
            const row = btn.parentElement;
            const target = row ? row.querySelector('.account-card-password') : null;
            if (!account || !target) return;

            const shown = btn.getAttribute('data-revealed') === '1';
            if (shown) {
                target.textContent = this.accountPasswordMask();
                target.classList.remove('revealed');
                btn.setAttribute('data-revealed', '0');
                btn.setAttribute('aria-label', t('accounts.showPassword'));
                btn.setAttribute('title', t('accounts.showPassword'));
            } else {
                target.textContent = account.password || '';
                target.classList.add('revealed');
                btn.setAttribute('data-revealed', '1');
                btn.setAttribute('aria-label', t('accounts.hidePassword'));
                btn.setAttribute('title', t('accounts.hidePassword'));
            }
            btn.classList.toggle('revealed', !shown);
        }
    });
})();

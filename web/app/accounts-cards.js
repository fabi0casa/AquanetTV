/**
 * Aquanet TV - Controlador: cards e lista de contas salvas.
 */
(function () {
    'use strict';

    const { escapeHtml } = window.AquanetAppContext;
    const { t } = window.AquanetI18n;

    Object.assign(window.RetroTVController.prototype, {
        accountCardMarkup(account, activeId) {
            const isActive = account.id === activeId;
            const id = escapeHtml(account.id);
            const url = this.accountProviderUrl(account);
            const rows = [];

            if (account.username) {
                rows.push(`
                <div class="account-card-line">
                    <span class="account-card-label">${escapeHtml(t('accounts.user'))}</span>
                    <span class="account-card-value">${escapeHtml(account.username)}</span>
                </div>`);
            }

            if (account.password) {
                rows.push(`
                <div class="account-card-line">
                    <span class="account-card-label">${escapeHtml(t('accounts.password'))}</span>
                    <span class="account-card-value account-card-password">${escapeHtml(this.accountPasswordMask())}</span>
                    <button type="button" class="account-card-eye" data-account-reveal="${id}" data-revealed="0" aria-label="${escapeHtml(t('accounts.showPassword'))}" title="${escapeHtml(t('accounts.showPassword'))}">
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M1.8 12S5.6 5.8 12 5.8 22.2 12 22.2 12 18.4 18.2 12 18.2 1.8 12 1.8 12Z"/>
                            <circle cx="12" cy="12" r="3"/>
                        </svg>
                    </button>
                </div>`);
            }

            const hint = isActive ? t('accounts.active') : t('accounts.connectHint');
            return `
            <div class="account-card${isActive ? ' active' : ''}" data-account-connect="${id}" role="button" tabindex="0" aria-label="${escapeHtml(hint)}">
                <div class="account-card-head">
                    <span class="account-card-type">${escapeHtml(this.accountTypeLabel(account.type))}</span>
                    ${isActive ? `<span class="account-card-badge">${escapeHtml(t('accounts.activeBadge'))}</span>` : ''}
                </div>
                <div class="account-card-url" title="${escapeHtml(url)}">${escapeHtml(url || t('accounts.addressUnknown'))}</div>
                ${rows.join('')}
                <div class="account-card-actions">
                    <button type="button" class="account-card-btn remove" data-account-remove="${id}">${escapeHtml(t('accounts.remove'))}</button>
                </div>
            </div>`;
        },

        renderAccountCards(containerId, emptyText) {
            const container = document.getElementById(containerId);
            if (!container) return;
            const accounts = this.store.getAccounts();
            const activeId = this.store.getActiveAccountId();

            if (!accounts.length) {
                container.innerHTML = `<p class="account-empty">${escapeHtml(emptyText || t('accounts.none'))}</p>`;
                return;
            }

            const sorted = accounts.slice().sort((a, b) => Number(b.lastUsedAt || 0) - Number(a.lastUsedAt || 0));
            container.innerHTML = sorted.map(account => this.accountCardMarkup(account, activeId)).join('');

            container.querySelectorAll('[data-account-connect]').forEach(card => {
                const id = card.getAttribute('data-account-connect');
                card.addEventListener('click', (event) => {
                    if (event.target.closest('button')) return;
                    this.switchToAccount(id);
                });
                card.addEventListener('keydown', (event) => {
                    if (event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar') {
                        event.preventDefault();
                        this.switchToAccount(id);
                    }
                });
            });
            container.querySelectorAll('[data-account-reveal]').forEach(btn => {
                btn.addEventListener('click', (event) => {
                    event.stopPropagation();
                    this.toggleAccountPassword(btn);
                });
            });
            container.querySelectorAll('[data-account-remove]').forEach(btn => {
                btn.addEventListener('click', (event) => {
                    event.stopPropagation();
                    this.removeAccount(btn.getAttribute('data-account-remove'));
                });
            });
        }
    });
})();

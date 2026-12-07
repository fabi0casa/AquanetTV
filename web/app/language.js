/**
 * Aquanet TV - Controlador: idioma da interface.
 * A tela de primeiro acesso e a aba de configurações compartilham a mesma grade.
 */
(function () {
    'use strict';

    const { escapeHtml } = window.AquanetAppContext;

    function i18n() {
        return window.AquanetI18n;
    }

    Object.assign(window.RetroTVController.prototype, {
        renderLanguageGrid(containerId, onChoose) {
            const container = document.getElementById(containerId);
            if (!container || !i18n()) return;
            const current = i18n().getLanguage();
            const languages = i18n().LANGUAGES || [];

            container.innerHTML = languages.map(lang => {
                const active = lang.code === current;
                return `
                    <button type="button" class="language-card${active ? ' active' : ''}"
                        data-language-choice="${escapeHtml(lang.code)}" aria-pressed="${active}">
                        <span class="language-card-code">${escapeHtml(lang.short)}</span>
                        <span class="language-card-name">${escapeHtml(lang.name)}</span>
                        ${active ? `<span class="language-card-badge">${escapeHtml(i18n().t('common.active'))}</span>` : ''}
                    </button>`;
            }).join('');

            container.querySelectorAll('[data-language-choice]').forEach(btn => {
                btn.addEventListener('click', () => {
                    const code = btn.getAttribute('data-language-choice');
                    onChoose(code);
                });
            });
        },

        renderLanguagePanel() {
            this.renderLanguageGrid('language-grid', code => this.chooseLanguage(code));
        },

        chooseLanguage(code) {
            if (i18n()) i18n().setLanguage(code);
        },

        handleLanguageChanged() {
            this.renderLanguagePanel();

            if (Array.isArray(this.channels) && this.channels.length && typeof this.normalizeStaticChannel === 'function') {
                this.channels[0] = this.normalizeStaticChannel();
                window.CHANNELS_DATA = this.channels;
                if (typeof this.invalidateChannelCache === 'function') this.invalidateChannelCache();
            }

            if (typeof this.rebuildPlaylists === 'function' && this.channels) this.rebuildPlaylists();
            const channel = this.channels && this.channels[this.currentChannelIndex];
            if (channel && typeof this.updateBannerForChannel === 'function') {
                this.updateBannerForChannel(channel);
            }
            if (this.isGuideOpen && typeof this.buildEPGGrid === 'function') {
                this.buildEPGGrid();
                this.updateEPGSelection();
            }
            if (this.isMiniGuideOpen && typeof this.buildMiniGuide === 'function') {
                this.buildMiniGuide();
            }
            if (typeof this.renderSettingsAccount === 'function') this.renderSettingsAccount();
            if (typeof this.renderLoginAccounts === 'function') this.renderLoginAccounts();
            if (typeof this.renderRemoteProfiles === 'function') this.renderRemoteProfiles();
            if (typeof this.renderRemoteList === 'function') this.renderRemoteList();
            if (typeof this.renderRemindersList === 'function') this.renderRemindersList();
            if (this.isVodOpen && typeof this.renderVod === 'function') this.renderVod();
            if (typeof this.syncQuickActions === 'function') this.syncQuickActions();
            if (typeof this.buildSystemKeyboardKeys === 'function') this.buildSystemKeyboardKeys();
        }
    });
})();

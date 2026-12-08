/**
 * Aquanet TV - Seleção no catálogo de controles (sem redesenhar a grade).
 */
(function () {
    'use strict';

    const { escapeHtml } = window.AquanetAppContext;

    function t(key, vars) {
        return window.AquanetI18n.t(key, vars);
    }

    Object.assign(window.RetroTVController.prototype, {
        remoteGateCatalogKey() {
            const detection = this.remoteGateDetection;
            const i18n = window.AquanetI18n;
            return [
                this.remoteGateFilter || 'all',
                this.remoteGateSelectedId || '',
                (detection && detection.bestId) || '',
                (detection && detection.bestKeymapId) || '',
                this.remoteGateSuggestedKeymap || '',
                i18n && typeof i18n.getLanguage === 'function' ? i18n.getLanguage() : ''
            ].join('|');
        },

        setRemoteGateSelection(id) {
            const grid = document.getElementById('remote-gate-grid');
            if (!grid) return;
            // Troca só as classes/selos do cartão escolhido: redesenhar a
            // grade inteira a cada toque é o que pesava no WebView da TV.
            grid.querySelectorAll('[data-gate-model]').forEach(function (btn) {
                const on = btn.getAttribute('data-gate-model') === id;
                btn.classList.toggle('selected', on);
                const badges = btn.querySelector('.remote-gate-model-badges');
                if (!badges) return;
                const active = badges.querySelector('.is-active');
                if (on && !active) {
                    badges.insertAdjacentHTML('afterbegin', `<span class="remote-gate-badge is-active">${escapeHtml(t('common.active'))}</span>`);
                } else if (!on && active) {
                    active.remove();
                }
            });
            this.remoteGateCatalogSignature = this.remoteGateCatalogKey();
        }
    });
})();

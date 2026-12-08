/**
 * Aquanet TV - Controlador: tela de escolha de idioma do primeiro acesso.
 * A grade é a mesma da aba de configurações (web/app/language.js).
 */
(function () {
    'use strict';

    function i18n() {
        return window.AquanetI18n;
    }

    Object.assign(window.RetroTVController.prototype, {
        openLanguageGate() {
            const gate = document.getElementById('language-gate');
            if (!gate) return;
            this.isLanguageGateOpen = true;
            this.renderLanguageGrid('language-gate-options', code => this.confirmLanguageGate(code));
            gate.classList.remove('hidden');
            this.languageGateIndex = 0;
            this.focusLanguageGate(0);
        },

        closeLanguageGate() {
            const gate = document.getElementById('language-gate');
            if (gate) gate.classList.add('hidden');
            this.isLanguageGateOpen = false;
        },

        confirmLanguageGate(code) {
            if (i18n()) i18n().setLanguage(code);
            this.closeLanguageGate();
            if (this.remoteProfileState && !this.remoteProfileState.setupDone) {
                this.openRemoteGate();
                return;
            }
            this.initGenericIPTV();
        },

        getLanguageGateButtons() {
            return Array.from(document.querySelectorAll('#language-gate-options [data-language-choice]'));
        },

        focusLanguageGate(index) {
            const buttons = this.getLanguageGateButtons();
            if (!buttons.length) return;
            const total = buttons.length;
            this.languageGateIndex = ((index % total) + total) % total;
            buttons.forEach((btn, i) => {
                btn.classList.toggle('remote-focused', i === this.languageGateIndex);
                if (i === this.languageGateIndex && typeof btn.focus === 'function') btn.focus();
            });
        },

        moveLanguageGate(delta) {
            const current = typeof this.languageGateIndex === 'number' ? this.languageGateIndex : 0;
            this.focusLanguageGate(current + delta);
        },

        activateLanguageGate() {
            const buttons = this.getLanguageGateButtons();
            const btn = buttons[this.languageGateIndex || 0];
            if (btn && typeof btn.click === 'function') btn.click();
        }
    });
})();

/**
 * Aquanet TV - Teclado virtual: camadas de caracteres.
 * Minúsculas, MAIÚSCULAS e símbolos, alternadas pelas teclas ⇧ e ?123.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
        getSystemKeyboardLayer() {
            return this.systemKeyboardLayer || 'lower';
        },

        toggleSystemKeyboardLayer(kind) {
            const current = this.getSystemKeyboardLayer();
            let next;

            if (kind === 'shift') {
                next = current === 'upper' ? 'lower' : 'upper';
                // Shift a partir dos símbolos: guarda para onde o ?123 volta.
                this.systemKeyboardReturnLayer = next;
            } else if (current === 'symbols') {
                next = this.systemKeyboardReturnLayer || 'lower';
            } else {
                this.systemKeyboardReturnLayer = current;
                next = 'symbols';
            }

            this.systemKeyboardLayer = next;
            this.buildSystemKeyboardKeys();
            // Mantém o foco no botão da camada para poder alternar de novo.
            this.focusSystemKeyboardKeyById(kind);
        },

        focusSystemKeyboardKeyById(id) {
            const keys = this.getSystemKeyboardKeys();
            const index = keys.findIndex(key => key.getAttribute('data-system-key') === id);
            if (index >= 0) this.focusSystemKeyboardKey(index);
        }
    });
})();

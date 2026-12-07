/**
 * Aquanet TV - Teclado virtual: foco e navegação pelas setas do controle.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
        focusSystemKeyboardKey(index) {
            const keys = this.getSystemKeyboardKeys();
            if (!keys.length) return;

            const next = Math.min(keys.length - 1, Math.max(0, index));
            // Limpa também as teclas que saíram da lista (ex.: sugestão que sumiu).
            this.systemKeyboard.querySelectorAll('.focused')
                .forEach(el => el.classList.remove('focused'));
            keys[next].classList.add('focused');
            this.systemKeyboardKeyIndex = next;
            this.systemKeyboardFocusId = keys[next].getAttribute('data-system-key');
            keys[next].scrollIntoView({ block: 'nearest', inline: 'nearest' });
        },

        moveSystemKeyboardFocus(delta) {
            const keys = this.getSystemKeyboardKeys();
            if (!keys.length) return;

            const current = this.systemKeyboardKeyIndex;
            this.focusSystemKeyboardKey(current < 0 ? 0 : current + delta);
        },

        restoreSystemKeyboardFocus() {
            if (!this.systemKeyboardFocusId) return;
            this.focusSystemKeyboardKeyById(this.systemKeyboardFocusId);
        },

        activateSystemKeyboardKey() {
            const keys = this.getSystemKeyboardKeys();
            const key = keys[this.systemKeyboardKeyIndex];
            if (!key) {
                this.closeSystemKeyboard();
                return;
            }
            this.pressSystemKeyboardKey(key.getAttribute('data-system-key'));
        }
    });
})();

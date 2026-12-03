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
            keys.forEach((key, i) => key.classList.toggle('focused', i === next));
            this.systemKeyboardKeyIndex = next;
            keys[next].scrollIntoView({ block: 'nearest', inline: 'nearest' });
        },

        moveSystemKeyboardFocus(delta) {
            const keys = this.getSystemKeyboardKeys();
            if (!keys.length) return;

            const current = this.systemKeyboardKeyIndex;
            this.focusSystemKeyboardKey(current < 0 ? 0 : current + delta);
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

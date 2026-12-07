/**
 * Aquanet TV - Teclado virtual: sugestões de URL.
 * "http://" e "https://" só aparecem enquanto o campo de URL está vazio.
 */
(function () {
    'use strict';

    const URL_SUGGESTIONS = ['http://', 'https://'];

    Object.assign(window.RetroTVController.prototype, {
        isSystemKeyboardUrlInput(input) {
            return Boolean(input && input.dataset.systemKeyboardType === 'url');
        },

        buildSystemKeyboardSuggestions() {
            const box = this.systemKeyboardSuggestions;
            if (!box || box.childElementCount) return;

            URL_SUGGESTIONS.forEach(value => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'system-keyboard-suggestion';
                btn.textContent = value;
                btn.setAttribute('data-system-key', 'suggest:' + value);
                btn.addEventListener('click', () => this.pressSystemKeyboardKey('suggest:' + value));
                box.appendChild(btn);
            });
        },

        updateSystemKeyboardSuggestions() {
            const box = this.systemKeyboardSuggestions;
            if (!box) return;

            const input = this.systemKeyboardInput;
            const show = this.isSystemKeyboardUrlInput(input) && !input.value;
            const wasVisible = !box.classList.contains('hidden');
            box.classList.toggle('hidden', !show);

            // Sugestão usada some do teclado: repõe o destaque na mesma posição
            // (primeiras teclas de caractere), sem pular para a linha de ações.
            const focusedId = this.systemKeyboardFocusId || '';
            if (wasVisible && !show) {
                box.querySelectorAll('.focused').forEach(el => el.classList.remove('focused'));
                if (focusedId.indexOf('suggest:') === 0) {
                    this.focusSystemKeyboardKey(this.systemKeyboardKeyIndex);
                }
            }
        }
    });
})();

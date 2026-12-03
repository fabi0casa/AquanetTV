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
            box.classList.toggle('hidden', !show);

            // Ao completar a URL a sugestão some; o foco volta para uma ação visível.
            if (!show && box.querySelector('.focused')) this.focusSystemKeyboardKeyById('space');
        }
    });
})();

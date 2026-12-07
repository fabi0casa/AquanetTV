/**
 * Aquanet TV - Teclado virtual do sistema.
 * Assume input[type="search"], os campos de URL do provedor
 * (data-system-keyboard-type="url") e os campos do login, e impede o
 * teclado padrão do Android (readonly + inputmode="none"); a digitação
 * vem do teclado da própria TV.
 */
(function () {
    'use strict';

    const { t } = window.AquanetI18n;

    function placeholderFor(input) {
        const isUrl = Boolean(input && input.dataset && input.dataset.systemKeyboardType === 'url');
        const isSearch = Boolean(input && input.type === 'search');
        if (isUrl) return t('keyboard.typeUrl');
        if (isSearch) return t('keyboard.typeToSearch');
        return t('keyboard.typeHere');
    }

    Object.assign(window.RetroTVController.prototype, {
        bindSystemKeyboard() {
            if (this.systemKeyboardBound) return;
            this.systemKeyboardBound = true;

            this.systemKeyboard = document.getElementById('system-keyboard');
            this.systemKeyboardRows = document.getElementById('system-keyboard-rows');
            this.systemKeyboardSuggestions = document.getElementById('system-keyboard-suggestions');
            this.systemKeyboardValueEl = document.getElementById('system-keyboard-value');
            this.systemKeyboardLabel = document.getElementById('system-keyboard-label');
            if (!this.systemKeyboard) return;

            this.buildSystemKeyboardKeys();

            document.addEventListener('focusin', (event) => {
                if (this.isSystemKeyboardInput(event.target)) this.openSystemKeyboard(event.target);
            });

            document.addEventListener('click', (event) => {
                const input = event.target && event.target.closest
                    ? event.target.closest('input')
                    : null;
                if (this.isSystemKeyboardInput(input)) this.openSystemKeyboard(input);
            });

            const done = document.getElementById('system-keyboard-done');
            if (done) done.addEventListener('click', () => this.closeSystemKeyboard());

            this.systemKeyboard.addEventListener('click', (event) => {
                if (event.target === this.systemKeyboard) this.closeSystemKeyboard();
            });

            window.addEventListener('keydown', (event) => this.handleSystemKeyboardKeydown(event), true);
        },

        isSystemKeyboardInput(input) {
            if (!input || input.tagName !== 'INPUT') return false;
            if (input.type === 'search') return true;
            if (this.isSystemKeyboardUrlInput(input)) return true;
            // Usuário/senha/host do login também digitam pelo teclado da TV.
            return Boolean(input.closest && input.closest('#modal-login'));
        },

        attachSystemKeyboardInput(input) {
            if (!input || input.dataset.systemKeyboard === '1') return;
            input.dataset.systemKeyboard = '1';
            // Sem readonly o Android abriria o teclado do sistema por cima do nosso.
            input.setAttribute('readonly', 'readonly');
            input.setAttribute('inputmode', 'none');
        },

        openSystemKeyboard(input) {
            if (!this.systemKeyboard || !this.isSystemKeyboardInput(input)) return;

            // Um focusin no mesmo campo já aberto não pode zerar a seleção.
            const fresh = this.systemKeyboardInput !== input || !this.systemKeyboardOpen;

            this.attachSystemKeyboardInput(input);
            this.systemKeyboardInput = input;
            this.systemKeyboardValue = input.value || '';
            // Campo novo (ou reaberto) sempre começa nas minúsculas.
            if (fresh) this.systemKeyboardLayer = 'lower';
            this.systemKeyboardOpen = true;
            this.systemKeyboard.classList.remove('hidden');

            if (this.systemKeyboardLabel) {
                this.systemKeyboardLabel.innerText = input.getAttribute('placeholder') || t('keyboard.search');
            }
            this.buildSystemKeyboardKeys();
            this.updateSystemKeyboardPreview();
            if (fresh) {
                // Sem tecla destacada: o OK do controle só age depois que as setas andam.
                this.systemKeyboardKeyIndex = -1;
                this.systemKeyboardFocusId = null;
                this.getSystemKeyboardKeys().forEach(key => key.classList.remove('focused'));
            } else {
                // As teclas são recriadas: devolve o destaque para onde estava.
                this.restoreSystemKeyboardFocus();
            }
        },

        closeSystemKeyboard() {
            if (!this.systemKeyboard) return;

            const input = this.systemKeyboardInput;
            this.systemKeyboardOpen = false;
            this.systemKeyboard.classList.add('hidden');
            this.systemKeyboardInput = null;
            this.systemKeyboardKeyIndex = -1;
            this.systemKeyboardFocusId = null;
            if (input) input.blur();
        },

        writeSystemKeyboardValue(value) {
            const input = this.systemKeyboardInput;
            this.systemKeyboardValue = value;
            if (input) {
                input.value = value;
                input.dispatchEvent(new Event('input', { bubbles: true }));
            }
            this.updateSystemKeyboardPreview();
            this.updateSystemKeyboardSuggestions();
        },

        updateSystemKeyboardPreview() {
            const el = this.systemKeyboardValueEl;
            if (!el) return;

            const text = this.systemKeyboardValue || '';
            const input = this.systemKeyboardInput;
            el.textContent = text || placeholderFor(input);
            el.classList.toggle('system-keyboard-placeholder', !text);
        }
    });
})();

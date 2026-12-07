/**
 * Aquanet TV - Teclado virtual: teclas e digitação.
 * O foco/navegação pelas setas do controle fica em system-keyboard-focus.js.
 */
(function () {
    'use strict';

    const { digitKeyFromCode } = window.AquanetAppContext;
    const KEY_SELECTOR = '[data-system-key]';
    // Controles remotos costumam mandar só o keyCode, sem e.key.
    const REMOTE_KEYS = {
        4: 'Escape', 13: 'Enter', 23: 'Enter', 66: 'Enter',
        19: 'ArrowUp', 20: 'ArrowDown', 21: 'ArrowLeft', 22: 'ArrowRight',
        37: 'ArrowLeft', 38: 'ArrowUp', 39: 'ArrowRight', 40: 'ArrowDown',
        67: 'Backspace'
    };
    // Algumas TVs mandam as setas sem o prefixo "Arrow".
    const KEY_ALIASES = {
        Up: 'ArrowUp', Down: 'ArrowDown', Left: 'ArrowLeft', Right: 'ArrowRight'
    };

    Object.assign(window.RetroTVController.prototype, {
        buildSystemKeyboardKeys() {
            const rowsEl = this.systemKeyboardRows;
            if (!rowsEl) return;

            const layout = window.AquanetKeyboardLayout;
            const layer = this.getSystemKeyboardLayer();
            rowsEl.innerHTML = '';
            layout.layers[layer].forEach(chars => {
                const row = document.createElement('div');
                row.className = 'system-keyboard-row';
                Array.from(chars).forEach(ch => {
                    row.appendChild(this.createSystemKeyboardKey(ch, ch, 'char'));
                });
                rowsEl.appendChild(row);
            });

            const actions = document.createElement('div');
            actions.className = 'system-keyboard-row system-keyboard-row-actions';
            layout.actions.forEach(action => {
                let label = action.label;
                if (action.id === 'symbols' && layer === 'symbols') label = 'abc';
                if (action.id === 'shift' && layer === 'upper') label = 'aA';

                const btn = this.createSystemKeyboardKey(action.id, label, 'action');
                if (action.hint) btn.title = action.hint;
                // Mostra a camada ativa no próprio botão que a ligou.
                if ((action.id === 'shift' && layer === 'upper') ||
                    (action.id === 'symbols' && layer === 'symbols')) {
                    btn.classList.add('active');
                }
                actions.appendChild(btn);
            });
            rowsEl.appendChild(actions);

            this.buildSystemKeyboardSuggestions();
            this.updateSystemKeyboardSuggestions();
        },

        createSystemKeyboardKey(key, label, kind) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'system-keyboard-key' +
                (kind === 'action' ? ' system-keyboard-key-action system-keyboard-key-' + key : '');
            btn.textContent = label;
            btn.setAttribute('data-system-key', key);
            btn.addEventListener('click', () => this.pressSystemKeyboardKey(key));
            return btn;
        },

        getSystemKeyboardKeys() {
            if (!this.systemKeyboard) return [];
            // Sugestões escondidas ficam fora da navegação pelas setas.
            const keys = Array.from(this.systemKeyboard.querySelectorAll(KEY_SELECTOR))
                .filter(key => !key.closest('.hidden'));
            // "Concluir" fica no fim da navegação, depois da última linha de teclas.
            const isDone = key => key.getAttribute('data-system-key') === 'done';
            return keys.filter(key => !isDone(key)).concat(keys.filter(isDone));
        },

        pressSystemKeyboardKey(key) {
            if (key === 'shift' || key === 'symbols') return this.toggleSystemKeyboardLayer(key);
            if (key === 'done') return this.closeSystemKeyboard();

            // Guardado antes de digitar: esconder as sugestões mexe na seleção.
            const keepId = this.systemKeyboardFocusId || '';
            const value = this.systemKeyboardValue || '';
            if (key.indexOf('suggest:') === 0) this.writeSystemKeyboardValue(key.slice(8));
            else if (key === 'space') this.writeSystemKeyboardValue(value + ' ');
            else if (key === 'backspace') this.writeSystemKeyboardValue(value.slice(0, -1));
            else if (key === 'clear') this.writeSystemKeyboardValue('');
            else this.writeSystemKeyboardValue(value + key);

            // A seleção continua na tecla que o usuário acabou de apertar.
            if (keepId && keepId.indexOf('suggest:') !== 0) this.focusSystemKeyboardKeyById(keepId);
        },

        handleSystemKeyboardKeydown(event) {
            if (!this.systemKeyboardOpen) return;

            const rawKey = event.key || '';
            const code = event.keyCode || event.which || 0;
            const named = rawKey && rawKey !== 'Unidentified' ? rawKey : (REMOTE_KEYS[code] || '');
            const key = KEY_ALIASES[named] || named;
            let handled = true;

            if (key === 'Escape') this.closeSystemKeyboard();
            else if (key === 'Enter') this.activateSystemKeyboardKey();
            else if (key === 'Backspace') this.pressSystemKeyboardKey('backspace');
            else if (key === 'ArrowLeft') this.moveSystemKeyboardFocusDirection('left');
            else if (key === 'ArrowRight') this.moveSystemKeyboardFocusDirection('right');
            else if (key === 'ArrowUp') this.moveSystemKeyboardFocusDirection('up');
            else if (key === 'ArrowDown') this.moveSystemKeyboardFocusDirection('down');
            else if (key === ' ') this.pressSystemKeyboardKey('space');
            else if (key.length === 1 && !event.ctrlKey && !event.altKey && !event.metaKey) {
                this.pressSystemKeyboardKey(key);
            } else if (!key && digitKeyFromCode(code) !== null) {
                this.pressSystemKeyboardKey(digitKeyFromCode(code));
            } else {
                handled = false;
            }

            if (!handled) return;
            event.preventDefault();
            event.stopPropagation();
            if (event.stopImmediatePropagation) event.stopImmediatePropagation();
        }
    });
})();

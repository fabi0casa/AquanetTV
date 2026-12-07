/**
 * Aquanet TV - Teclado virtual: foco e navegação pelas setas do controle.
 * As setas andam pelas linhas reais (posição na tela), não por índice fixo:
 * assim o "Concluir" no cabeçalho também é alcançável.
 */
(function () {
    'use strict';

    const ROW_STEP = 10;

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

        // Agrupa as teclas visíveis em linhas pela posição vertical na tela.
        buildSystemKeyboardRows(keys) {
            const rows = [];
            keys.forEach((key, index) => {
                const rect = key.getBoundingClientRect();
                if (!rect.height) return;

                const centerY = rect.top + rect.height / 2;
                const centerX = rect.left + rect.width / 2;
                let row = rows.find(item => Math.abs(item.centerY - centerY) < rect.height / 2);
                if (!row) {
                    row = { centerY, items: [] };
                    rows.push(row);
                }
                row.items.push({ index, centerX });
            });

            rows.sort((a, b) => a.centerY - b.centerY);
            rows.forEach(row => row.items.sort((a, b) => a.centerX - b.centerX));
            return rows;
        },

        moveSystemKeyboardFocusDirection(direction) {
            const keys = this.getSystemKeyboardKeys();
            if (!keys.length) return;

            const rows = this.buildSystemKeyboardRows(keys);
            if (!rows.length || this.systemKeyboardKeyIndex < 0) {
                const step = { left: -1, right: 1, up: -ROW_STEP, down: ROW_STEP }[direction] || 1;
                this.moveSystemKeyboardFocus(step);
                return;
            }

            let rowIndex = rows.length - 1;
            let colIndex = 0;
            rows.forEach((row, r) => row.items.forEach((item, c) => {
                if (item.index === this.systemKeyboardKeyIndex) {
                    rowIndex = r;
                    colIndex = c;
                }
            }));

            if (direction === 'left' || direction === 'right') {
                const next = colIndex + (direction === 'left' ? -1 : 1);
                const row = rows[rowIndex];
                if (next < 0 || next >= row.items.length) return;
                this.focusSystemKeyboardKey(row.items[next].index);
                return;
            }

            const nextRow = rows[rowIndex + (direction === 'up' ? -1 : 1)];
            if (nextRow) {
                // Vai para a tecla mais próxima na horizontal da linha de destino.
                const centerX = rows[rowIndex].items[colIndex].centerX;
                let best = nextRow.items[0];
                nextRow.items.forEach(item => {
                    if (Math.abs(item.centerX - centerX) < Math.abs(best.centerX - centerX)) {
                        best = item;
                    }
                });
                this.focusSystemKeyboardKey(best.index);
                return;
            }

            // Sem linha vizinha: segue para o começo ou para o fim da lista.
            if (direction === 'down') this.focusSystemKeyboardKey(keys.length - 1);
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

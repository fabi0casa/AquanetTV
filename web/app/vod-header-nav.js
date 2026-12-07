/**
 * Aquanet TV - Controlador: navegação do cabeçalho e da paginação do VOD.
 * Abas FILMES/SÉRIES, pesquisa, fechar e botões de página também são
 * alcançáveis só com as setas e o OK do controle.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
        getVodHeaderItems() {
            return [
                document.querySelector('.vod-tab-btn[data-vod-tab="movie"]'),
                document.querySelector('.vod-tab-btn[data-vod-tab="series"]'),
                document.getElementById('vod-search'),
                document.getElementById('btn-close-vod')
            ].filter(Boolean);
        },

        focusVodHeader(index) {
            const items = this.getVodHeaderItems();
            if (!items.length) return;
            this.vodFocusArea = 'header';
            this.vodHeaderFocus = Math.max(0, Math.min(items.length - 1, index));
            this.updateVodFocus();
        },

        moveVodHeaderFocus(delta) {
            const items = this.getVodHeaderItems();
            if (!items.length) return;
            const current = typeof this.vodHeaderFocus === 'number' ? this.vodHeaderFocus : 0;
            this.focusVodHeader((current + delta + items.length) % items.length);
        },

        activateVodHeaderFocus() {
            const index = this.vodHeaderFocus || 0;
            if (index === 0 || index === 1) {
                const tab = index === 0 ? 'movie' : 'series';
                if (this.vodTab !== tab) this.setVodTab(tab);
                this.focusVodHeader(index);
                return;
            }
            if (index === 2) {
                const input = document.getElementById('vod-search-input');
                if (input) this.openSystemKeyboard(input);
                return;
            }
            this.closeVod();
        },

        enterVodBody() {
            const query = String(this.vodSearch || '').trim();
            const categories = this.getVodCategoryList();
            if (query || !categories.length) {
                this.vodFocusArea = 'grid';
                this.vodFocusIndex = 0;
            } else {
                this.vodFocusArea = 'categories';
                const cats = categories;
                const idx = cats.findIndex(c => String(c.category_id) === String(this.vodCategoryId));
                this.vodFocusIndex = idx >= 0 ? idx : 0;
            }
            this.updateVodFocus();
        },

        getVodPageButtons() {
            return {
                prev: document.querySelector('#vod-page-nav [data-vod-page="prev"]'),
                next: document.querySelector('#vod-page-nav [data-vod-page="next"]')
            };
        },

        focusVodPager(index) {
            const buttons = this.getVodPageButtons();
            let next = index;
            if (next === 0 && buttons.prev && buttons.prev.disabled) next = 1;
            if (next === 1 && buttons.next && buttons.next.disabled) next = 0;
            this.vodFocusArea = 'pager';
            this.vodPageFocus = next;
            this.updateVodFocus();
        },

        moveVodPagerFocus(delta) {
            const buttons = this.getVodPageButtons();
            const enabled = [buttons.prev, buttons.next].filter(btn => btn && !btn.disabled);
            if (!enabled.length) return;
            const order = [buttons.prev, buttons.next];
            const currentIndex = typeof this.vodPageFocus === 'number' ? this.vodPageFocus : 0;
            const currentPos = Math.max(0, enabled.indexOf(order[currentIndex]));
            const nextPos = (currentPos + delta + enabled.length) % enabled.length;
            this.focusVodPager(order.indexOf(enabled[nextPos]));
        },

        handleVodHeaderAction(action) {
            if (action === 'left') this.moveVodHeaderFocus(-1);
            else if (action === 'right') this.moveVodHeaderFocus(1);
            else if (action === 'down') this.enterVodBody();
            else if (action === 'ok' || action === 'play_pause') this.activateVodHeaderFocus();
        },

        handleVodPagerAction(action) {
            if (action === 'left') this.moveVodPagerFocus(-1);
            else if (action === 'right') this.moveVodPagerFocus(1);
            else if (action === 'up') {
                const items = this.getVodItems();
                const cols = this.getVodGridColumns();
                this.vodFocusArea = 'grid';
                this.vodFocusIndex = Math.max(0, items.length - Math.min(cols, items.length));
                this.updateVodFocus();
            } else if (action === 'ok' || action === 'play_pause') {
                const buttons = this.getVodPageButtons();
                const btn = this.vodPageFocus === 1 ? buttons.next : buttons.prev;
                if (btn && !btn.disabled) {
                    this.changeVodPage(btn.getAttribute('data-vod-page') === 'next' ? 1 : -1, { keepFocus: true });
                }
            }
        }
    });
})();

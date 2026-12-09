/**
 * Aquanet TV - Controlador: destaque de foco do catálogo VOD.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
        setVodFocusedElement(el) {
            const prev = this._vodFocusedEl;
            if (prev === el) return;
            if (prev && prev.classList) prev.classList.remove('focused');
            this._vodFocusedEl = el || null;
            if (el && el.classList) el.classList.add('focused');
        },

        updateVodFocus() {
            if (!this.isVodOpen) return;
            const area = this.vodFocusArea;
            let target = null;

            if (area === 'header') {
                target = this.getVodHeaderItems()[this.vodHeaderFocus || 0] || null;
            }

            if (this.vodView === 'episodes') {
                if (area === 'grid') {
                    target = document.querySelectorAll('[data-vod-episode]')[this.vodFocusIndex] || null;
                }
                this.setVodFocusedElement(target);
                if (target) target.scrollIntoView({ block: 'nearest' });
                return;
            }

            if (area === 'categories') {
                target = document.querySelectorAll('[data-vod-category]')[this.vodFocusIndex] || null;
            } else if (area === 'grid') {
                target = document.querySelectorAll('.vod-card')[this.vodFocusIndex] || null;
            } else if (area === 'pager') {
                const page = this.getVodPageButtons ? this.getVodPageButtons() : {};
                const pageIndex = typeof this.vodPageFocus === 'number' ? this.vodPageFocus : 0;
                target = pageIndex === 1 ? (page.next || null) : (page.prev || null);
            }

            // Só um item fica destacado por vez: trocar a classe do anterior é
            // bem mais barato que percorrer as 48 posições da grade.
            this.setVodFocusedElement(target);
            if (target) target.scrollIntoView({ block: 'nearest' });
        }
    });
})();

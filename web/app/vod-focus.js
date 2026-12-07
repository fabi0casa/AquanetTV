/**
 * Aquanet TV - Controlador: destaque de foco do catálogo VOD.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
        updateVodFocus() {
            if (!this.isVodOpen) return;
            const area = this.vodFocusArea;

            this.getVodHeaderItems().forEach((el, idx) => {
                el.classList.toggle('focused', area === 'header' && idx === (this.vodHeaderFocus || 0));
            });

            if (this.vodView === 'episodes') {
                const buttons = Array.from(document.querySelectorAll('[data-vod-episode]'));
                buttons.forEach((btn, idx) => btn.classList.toggle('focused', area === 'grid' && idx === this.vodFocusIndex));
                const target = buttons[this.vodFocusIndex];
                if (target && area === 'grid') target.scrollIntoView({ block: 'nearest' });
                return;
            }

            const cats = Array.from(document.querySelectorAll('[data-vod-category]'));
            cats.forEach((btn, idx) => btn.classList.toggle('focused', area === 'categories' && idx === this.vodFocusIndex));
            if (area === 'categories' && cats[this.vodFocusIndex]) {
                cats[this.vodFocusIndex].scrollIntoView({ block: 'nearest' });
            }

            const cards = Array.from(document.querySelectorAll('.vod-card'));
            cards.forEach((btn, idx) => btn.classList.toggle('focused', area === 'grid' && idx === this.vodFocusIndex));
            if (area === 'grid' && cards[this.vodFocusIndex]) {
                cards[this.vodFocusIndex].scrollIntoView({ block: 'nearest' });
            }

            const page = this.getVodPageButtons ? this.getVodPageButtons() : {};
            const pageIndex = typeof this.vodPageFocus === 'number' ? this.vodPageFocus : 0;
            if (page.prev) page.prev.classList.toggle('focused', area === 'pager' && pageIndex === 0);
            if (page.next) page.next.classList.toggle('focused', area === 'pager' && pageIndex === 1);
        }
    });
})();

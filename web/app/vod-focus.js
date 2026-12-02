/**
 * Aquanet TV - Controlador: vod-focus.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
            updateVodFocus() {
                if (!this.isVodOpen) return;
    
                if (this.vodView === 'episodes') {
                    const buttons = Array.from(document.querySelectorAll('[data-vod-episode]'));
                    buttons.forEach((btn, idx) => btn.classList.toggle('focused', this.vodFocusArea === 'grid' && idx === this.vodFocusIndex));
                    const target = buttons[this.vodFocusIndex];
                    if (target) target.scrollIntoView({ block: 'nearest' });
                    return;
                }
    
                const cats = Array.from(document.querySelectorAll('[data-vod-category]'));
                cats.forEach((btn, idx) => btn.classList.toggle('focused', this.vodFocusArea === 'categories' && idx === this.vodFocusIndex));
                if (this.vodFocusArea === 'categories' && cats[this.vodFocusIndex]) {
                    cats[this.vodFocusIndex].scrollIntoView({ block: 'nearest' });
                }
    
                const cards = Array.from(document.querySelectorAll('.vod-card'));
                cards.forEach((btn, idx) => btn.classList.toggle('focused', this.vodFocusArea === 'grid' && idx === this.vodFocusIndex));
                if (this.vodFocusArea === 'grid' && cards[this.vodFocusIndex]) {
                    cards[this.vodFocusIndex].scrollIntoView({ block: 'nearest' });
                }
            }
    });
})();

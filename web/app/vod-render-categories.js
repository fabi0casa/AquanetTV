/**
 * Aquanet TV - Controlador: coluna de categorias do catálogo VOD.
 */
(function () {
    'use strict';

    const { escapeHtml } = window.AquanetAppContext;

    Object.assign(window.RetroTVController.prototype, {
        renderVodCategories(catsEl, categories) {
            catsEl.innerHTML = categories.map((cat, idx) => {
                const id = String(cat.category_id);
                const active = id === String(this.vodCategoryId) ? ' active' : '';
                const focused = this.vodFocusArea === 'categories' && idx === this.vodFocusIndex ? ' focused' : '';
                const count = cat.continueCount !== undefined ? cat.continueCount : this.getVodCategoryCount(id);
                const countHtml = count === null ? '' : `<span class="vod-category-count">${count}</span>`;
                return `<button type="button" class="vod-category-btn${active}${focused}" data-vod-category="${escapeHtml(id)}"><span class="vod-category-label">${escapeHtml(window.stripEmoji(cat.category_name))}</span>${countHtml}</button>`;
            }).join('');
        }
    });
})();

/**
 * Aquanet TV - Controlador: vod-categories.
 */
(function () {
    'use strict';

    const { t } = window.AquanetI18n;

    Object.assign(window.RetroTVController.prototype, {
            async ensureVodCategoryLoaded() {
                const providerType = this.providerData ? this.providerData.providerType : null;
                if (providerType !== 'xtream' || !this.vodCatsLoaded) return;
    
                const tab = this.vodTab;
                const catId = String(this.vodCategoryId || '');
                if (!catId || catId === 'continue') return;
    
                const map = this.getVodCategoryMap();
                if (map[catId]) return;
    
                const key = `${tab}:${catId}`;
                if (this.vodLoadingCat === key) return;
    
                const cfg = this.providerData ? this.providerData.config : null;
                if (!cfg) return;
    
                const token = ++this.vodLoadToken;
                this.vodLoadingCat = key;
                this.vodItemsError = '';
                this.vodPage = 0;
                this.vodFocusIndex = 0;
                this.renderVod();
    
                try {
                    let items;
                    if (tab === 'movie') {
                        items = await window.XtreamCodesClient.getVodStreams(cfg.server, cfg.username, cfg.password, catId);
                    } else {
                        items = await window.XtreamCodesClient.getSeries(cfg.server, cfg.username, cfg.password, catId);
                    }
                    if (token !== this.vodLoadToken) return;
                    map[catId] = Array.isArray(items) ? items : [];
                } catch (e) {
                    if (token !== this.vodLoadToken) return;
                    this.vodItemsError = e.message || t('common.error');
                }
    
                this.vodLoadingCat = null;
                this.renderVod();
            },
    
            selectVodCategory(catId) {
                this.clearVodSearch(true);
                this.vodCategoryId = String(catId);
                this.vodView = 'list';
                this.vodFocusArea = 'grid';
                this.vodFocusIndex = 0;
                this.vodPage = 0;
                this.renderVod();
                this.ensureVodCategoryLoaded();
            },
    
            changeVodPage(delta, options) {
                const count = this.getVodPageCount();
                if (count <= 1) return;
                this.vodPage = Math.min(count - 1, Math.max(0, this.vodPage + delta));
                if (options && options.keepFocus) {
                    this.vodFocusArea = 'pager';
                    this.vodPageFocus = delta > 0 ? 0 : 1;
                } else {
                    this.vodFocusArea = 'grid';
                    this.vodFocusIndex = 0;
                }
                this.renderVod();
                if (this.vodFocusArea === 'pager') this.focusVodPager(this.vodPageFocus);
            }
    });
})();

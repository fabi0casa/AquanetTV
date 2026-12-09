/**
 * Aquanet TV - Controlador: navegação do catálogo VOD (abas, categorias, páginas).
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
        setVodTab(tab) {
            const nextTab = tab === 'series' ? 'series' : 'movie';
            if (nextTab !== this.vodTab) this.clearVodSearch(true);
            this.vodTab = nextTab;
            this.vodCategoryId = this.firstVodCategoryId(this.vodTab);
            this.vodView = 'list';
            this.vodFocusArea = 'categories';
            this.vodFocusIndex = 0;
            this.vodPage = 0;
            document.querySelectorAll('.vod-tab-btn').forEach(btn => {
                btn.classList.toggle('active', btn.getAttribute('data-vod-tab') === this.vodTab);
            });
            this.renderVod();
            this.ensureVodCategoryLoaded();
            this.loadVodCategoryCounts();
        },

        firstVodCategoryId(tab) {
            const cats = tab === 'series' ? (this.vod.seriesCats || []) : (this.vod.movieCats || []);
            const first = cats[0];
            return first ? String(first.category_id) : null;
        },

        getVodCategories() {
            return this.vodTab === 'movie' ? (this.vod.movieCats || []) : (this.vod.seriesCats || []);
        },

        getVodCategoryMap() {
            if (!this.vod.items) this.vod.items = { movie: {}, series: {} };
            if (!this.vod.items[this.vodTab]) this.vod.items[this.vodTab] = {};
            return this.vod.items[this.vodTab];
        },

        getVodAllItems() {
            const map = this.getVodCategoryMap();
            return map[String(this.vodCategoryId)] || [];
        },

        getVodCategoryCounts() {
            if (!this.vod.categoryCounts) this.vod.categoryCounts = { movie: null, series: null };
            return this.vod.categoryCounts;
        },

        getVodCategoryCount(catId) {
            const id = String(catId);
            const map = this.getVodCategoryMap();
            if (Array.isArray(map[id])) return map[id].length;
            const counts = this.getVodCategoryCounts()[this.vodTab];
            if (counts && Object.prototype.hasOwnProperty.call(counts, id)) return counts[id];
            return null;
        },

        async loadVodCategoryCounts() {
            const providerType = this.providerData ? this.providerData.providerType : null;
            if (providerType !== 'xtream' || !this.vodCatsLoaded) return;

            const tab = this.vodTab;
            const counts = this.getVodCategoryCounts();
            if (counts[tab] || this.vodCountsLoading === tab) return;

            const cfg = this.providerData ? this.providerData.config : null;
            if (!cfg) return;

            this.vodCountsLoading = tab;
            const vodRef = this.vod;

            try {
                // Uma única consulta sem filtro de categoria traz o catálogo
                // inteiro; guardamos apenas o total por categoria (não os itens)
                // para exibir o indicador sem pesar na memória.
                const items = tab === 'movie'
                    ? await window.XtreamCodesClient.getVodStreams(cfg.server, cfg.username, cfg.password)
                    : await window.XtreamCodesClient.getSeries(cfg.server, cfg.username, cfg.password);
                if (this.vod !== vodRef) return;
                const totals = {};
                (Array.isArray(items) ? items : []).forEach(item => {
                    const id = item && item.category_id !== undefined && item.category_id !== null
                        ? String(item.category_id)
                        : '';
                    if (!id) return;
                    totals[id] = (totals[id] || 0) + 1;
                });
                counts[tab] = totals;
            } catch (e) {
                // Se o provedor falhar, as categorias ficam apenas sem o número.
            }

            if (this.vodCountsLoading === tab) this.vodCountsLoading = null;
            if (this.vod === vodRef && this.vodTab === tab) this.renderVod();
        },

        getVodDisplayItems() {
            if (String(this.vodSearch || '').trim()) return this.vodSearchResults || [];
            return this.getVodAllItems();
        },

        getVodPageCount() {
            const total = this.getVodDisplayItems().length;
            return Math.max(1, Math.ceil(total / this.vodPageSize));
        },

        getVodItems() {
            const all = this.getVodDisplayItems();
            const start = this.vodPage * this.vodPageSize;
            return all.slice(start, start + this.vodPageSize);
        },

        getVodGridColumns() {
            // Chamado a cada seta no catálogo. getComputedStyle força recálculo
            // de layout; o número de colunas só muda com o tamanho da tela.
            const signature = `${window.innerWidth}x${window.innerHeight}:${this.vodView}`;
            if (this._vodGridCols && this._vodGridColsSignature === signature) {
                return this._vodGridCols;
            }

            let cols = 0;
            const grid = document.getElementById('vod-grid');
            if (grid) {
                const template = getComputedStyle(grid).gridTemplateColumns;
                cols = template && template !== 'none' ? template.split(' ').filter(Boolean).length : 0;
            }

            this._vodGridCols = cols > 0 ? cols : 6;
            this._vodGridColsSignature = signature;
            return this._vodGridCols;
        }
    });
})();

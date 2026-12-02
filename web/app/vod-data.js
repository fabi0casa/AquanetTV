/**
 * Aquanet TV - Controlador: vod-data.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
            async ensureVodSearchIndex() {
                const providerType = this.providerData ? this.providerData.providerType : null;
                if (providerType !== 'xtream') return;
    
                if (!this.vod.searchIndex) this.vod.searchIndex = { movie: null, series: null };
                const tab = this.vodTab;
                if (Array.isArray(this.vod.searchIndex[tab])) {
                    this.applyVodSearch();
                    return;
                }
                if (this.vodSearchLoading === tab) return;
    
                const cfg = this.providerData ? this.providerData.config : null;
                if (!cfg) return;
    
                this.vodSearchLoading = tab;
                this.vodSearchError = '';
                this.renderVod();
    
                try {
                    // Um único pedido por aba: o catálogo completo é guardado em
                    // memória e a pesquisa acontece localmente, sem sobrecarregar
                    // o provedor a cada tecla digitada.
                    const items = tab === 'movie'
                        ? await window.XtreamCodesClient.getVodStreams(cfg.server, cfg.username, cfg.password)
                        : await window.XtreamCodesClient.getSeries(cfg.server, cfg.username, cfg.password);
                    this.vod.searchIndex[tab] = Array.isArray(items) ? items : [];
                } catch (e) {
                    this.vodSearchError = e.message || 'Falha ao carregar o catálogo para a pesquisa.';
                }
    
                if (this.vodSearchLoading === tab) this.vodSearchLoading = null;
                if (this.vodTab === tab) this.applyVodSearch();
            },
    
            async loadVodCategories() {
                const cfg = this.providerData ? this.providerData.config : null;
                if (!cfg) return;
    
                const token = ++this.vodLoadToken;
                this.vodCatsLoading = true;
                this.vodCatsError = '';
                this.renderVod();
    
                try {
                    // Apenas as categorias (leve). Os itens de cada categoria são
                    // carregados sob demanda, evitando baixar milhares de filmes.
                    const [movieCats, seriesCats] = await Promise.all([
                        window.XtreamCodesClient.getVodCategories(cfg.server, cfg.username, cfg.password),
                        window.XtreamCodesClient.getSeriesCategories(cfg.server, cfg.username, cfg.password)
                    ]);
                    if (token !== this.vodLoadToken) return;
                    this.vod.movieCats = movieCats;
                    this.vod.seriesCats = seriesCats;
                    this.vod.items = { movie: {}, series: {} };
                    this.vodCatsLoaded = true;
                    this.vodCategoryId = this.firstVodCategoryId(this.vodTab);
                    this.vodPage = 0;
                    this.vodFocusIndex = 0;
                } catch (e) {
                    if (token !== this.vodLoadToken) return;
                    this.vodCatsError = e.message || 'Falha ao carregar as categorias do provedor.';
                }
    
                this.vodCatsLoading = false;
                this.renderVod();
                if (this.vodCatsLoaded) this.ensureVodCategoryLoaded();
                if (this.vodCatsLoaded) this.loadVodCategoryCounts();
            }
    });
})();

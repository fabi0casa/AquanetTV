/**
 * Aquanet TV - Controlador: tela do catálogo VOD (categorias + grade).
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
        renderVod() {
            const status = document.getElementById('vod-status');
            const grid = document.getElementById('vod-grid');
            const catsEl = document.getElementById('vod-categories');
            const navEl = document.getElementById('vod-page-nav');
            if (!status || !grid || !catsEl) return;

            document.querySelectorAll('.vod-tab-btn').forEach(btn => {
                btn.classList.toggle('active', btn.getAttribute('data-vod-tab') === this.vodTab);
            });

            if (this.vodView === 'episodes') {
                if (navEl) navEl.innerHTML = '';
                this.renderVodEpisodes(status, grid);
                return;
            }

            grid.classList.remove('vod-episodes-mode');

            const providerType = this.providerData ? this.providerData.providerType : null;

            if (providerType !== 'xtream') {
                catsEl.innerHTML = '';
                grid.innerHTML = '';
                if (navEl) navEl.innerHTML = '';
                status.innerText = 'O provedor atual não informa catálogo de filmes e séries. Use uma conta Xtream Codes para ver o catálogo VOD.';
                return;
            }

            if (this.vodCatsLoading) {
                catsEl.innerHTML = '';
                grid.innerHTML = '';
                if (navEl) navEl.innerHTML = '';
                status.innerText = 'Carregando categorias do provedor...';
                return;
            }

            if (this.vodCatsError) {
                catsEl.innerHTML = '';
                grid.innerHTML = '';
                if (navEl) navEl.innerHTML = '';
                status.innerText = `Erro ao carregar categorias: ${this.vodCatsError}`;
                return;
            }

            if (!this.vodCatsLoaded) {
                catsEl.innerHTML = '';
                grid.innerHTML = '';
                if (navEl) navEl.innerHTML = '';
                status.innerText = 'Abra o catálogo novamente para carregar as categorias.';
                return;
            }

            const categories = this.getVodCategories();
            if (!categories.length) {
                catsEl.innerHTML = '';
                grid.innerHTML = '';
                if (navEl) navEl.innerHTML = '';
                status.innerText = 'O provedor não retornou categorias de filmes/séries.';
                return;
            }

            const categoryList = this.getVodCategoryList();
            if (!this.vodCategoryId || !categoryList.some(c => String(c.category_id) === String(this.vodCategoryId))) {
                this.vodCategoryId = this.firstVodCategoryId(this.vodTab);
            }

            this.renderVodCategories(catsEl, categoryList);
            this.renderVodGrid(status, grid, navEl, categoryList);
        }
    });
})();

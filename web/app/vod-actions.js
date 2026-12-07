/**
 * Aquanet TV - Controlador: comandos com o catálogo VOD aberto.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
        handleVodAction(action) {
            if (this.vodPlayerActive) {
                if (this.handleVodNextAction(action)) return;
                this.showVodPlayerControls();
                if (action === 'back' || action === 'blue') {
                    this.closeVodPlayer();
                    return;
                }
                if (action === 'ok' || action === 'play_pause') {
                    this.toggleVodPlayback();
                    return;
                }
                if (action === 'left') {
                    this.seekVod(-10);
                    return;
                }
                if (action === 'right') {
                    this.seekVod(10);
                    return;
                }
                return;
            }

            if (this.vodView === 'episodes') {
                this.handleVodEpisodesAction(action);
                return;
            }

            if (action === 'back' || action === 'blue') {
                this.closeVod();
                return;
            }
            if (action === 'red') {
                this.setVodTab(this.vodTab === 'movie' ? 'series' : 'movie');
                this.focusVodHeader(this.vodTab === 'movie' ? 0 : 1);
                return;
            }

            if (action === 'ch_up' || action === 'pageup') {
                this.changeVodPage(1, { keepFocus: this.vodFocusArea === 'pager' });
                return;
            }
            if (action === 'ch_down' || action === 'pagedown') {
                this.changeVodPage(-1, { keepFocus: this.vodFocusArea === 'pager' });
                return;
            }

            if (this.vodFocusArea === 'header') {
                this.handleVodHeaderAction(action);
                return;
            }
            if (this.vodFocusArea === 'pager') {
                this.handleVodPagerAction(action);
                return;
            }

            const items = this.isVodContinueCategory() ? this.getVodContinueEntries() : this.getVodItems();
            const cols = this.getVodGridColumns();
            const pageCount = this.getVodPageCount();

            if (action === 'up') {
                if (this.vodFocusArea === 'categories') {
                    if (this.vodFocusIndex <= 0) {
                        this.focusVodHeader(this.vodTab === 'series' ? 1 : 0);
                    } else {
                        this.vodFocusIndex -= 1;
                        this.updateVodFocus();
                    }
                } else if (this.vodFocusIndex - cols >= 0) {
                    this.vodFocusIndex -= cols;
                    this.updateVodFocus();
                } else {
                    this.focusVodHeader(this.vodTab === 'series' ? 1 : 0);
                }
                return;
            }
            if (action === 'down') {
                if (this.vodFocusArea === 'categories') {
                    this.vodFocusIndex = Math.min(this.getVodCategoryList().length - 1, this.vodFocusIndex + 1);
                    this.updateVodFocus();
                } else if (this.vodFocusIndex + cols < items.length) {
                    this.vodFocusIndex += cols;
                    this.updateVodFocus();
                } else if (pageCount > 1) {
                    this.focusVodPager(0);
                }
                return;
            }
            if (action === 'left') {
                if (this.vodFocusArea === 'grid' && this.vodFocusIndex % cols === 0) {
                    this.vodFocusArea = 'categories';
                    const cats = this.getVodCategoryList();
                    const idx = cats.findIndex(c => String(c.category_id) === String(this.vodCategoryId));
                    this.vodFocusIndex = idx >= 0 ? idx : 0;
                } else if (this.vodFocusArea === 'grid') {
                    this.vodFocusIndex -= 1;
                }
                this.updateVodFocus();
                return;
            }
            if (action === 'right') {
                if (this.vodFocusArea === 'categories') {
                    this.vodFocusArea = 'grid';
                    this.vodFocusIndex = 0;
                } else if (this.vodFocusIndex % cols < cols - 1 && this.vodFocusIndex + 1 < items.length) {
                    this.vodFocusIndex += 1;
                }
                this.updateVodFocus();
                return;
            }
            if (action === 'ok' || action === 'play_pause') {
                if (this.vodFocusArea === 'categories') {
                    const cats = this.getVodCategoryList();
                    const cat = cats[this.vodFocusIndex];
                    if (cat) this.selectVodCategory(cat.category_id);
                } else {
                    this.openVodItem(this.vodTab, this.vodFocusIndex);
                }
            }
        },

        handleVodEpisodesAction(action) {
            if (action === 'back' || action === 'blue' || action === 'red') {
                this.vodView = 'list';
                this.vodFocusArea = 'grid';
                this.renderVod();
                return;
            }
            if (this.vodFocusArea === 'header') {
                this.handleVodHeaderAction(action);
                return;
            }
            if (action === 'up') {
                if (this.vodFocusIndex <= 0) {
                    this.focusVodHeader(this.vodTab === 'series' ? 1 : 0);
                } else {
                    this.vodFocusIndex -= 1;
                    this.updateVodFocus();
                }
                return;
            }
            if (action === 'down') {
                this.vodFocusIndex = Math.min(this.vodEpisodes.length - 1, this.vodFocusIndex + 1);
                this.updateVodFocus();
                return;
            }
            if (action === 'ok' || action === 'play_pause') {
                this.openVodItem('episode', this.vodFocusIndex);
            }
        }
    });
})();

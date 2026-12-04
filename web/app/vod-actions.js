/**
 * Aquanet TV - Controlador: vod-actions.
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
                    if (action === 'back' || action === 'blue' || action === 'red') {
                        this.vodView = 'list';
                        this.vodFocusArea = 'grid';
                        this.renderVod();
                        return;
                    }
                    if (action === 'up') {
                        this.vodFocusIndex = Math.max(0, this.vodFocusIndex - 1);
                        this.updateVodFocus();
                        return;
                    }
                    if (action === 'down') {
                        this.vodFocusIndex = Math.min(this.vodEpisodes.length - 1, this.vodFocusIndex + 1);
                        this.updateVodFocus();
                        return;
                    }
                    if (action === 'ok' || action === 'play_pause') {
                        this.openVodItem('episode', this.vodFocusIndex);
                        return;
                    }
                    return;
                }
    
                if (action === 'back' || action === 'blue') {
                    this.closeVod();
                    return;
                }
                if (action === 'red') {
                    this.setVodTab(this.vodTab === 'movie' ? 'series' : 'movie');
                    return;
                }
    
                if (action === 'ch_up' || action === 'pageup') {
                    this.changeVodPage(1);
                    return;
                }
                if (action === 'ch_down' || action === 'pagedown') {
                    this.changeVodPage(-1);
                    return;
                }
    
                const items = this.isVodContinueCategory() ? this.getVodContinueEntries() : this.getVodItems();
                const cols = this.getVodGridColumns();
    
                if (action === 'up') {
                    if (this.vodFocusArea === 'categories') {
                        this.vodFocusIndex = Math.max(0, this.vodFocusIndex - 1);
                    } else if (this.vodFocusIndex - cols >= 0) {
                        this.vodFocusIndex -= cols;
                    }
                    this.updateVodFocus();
                    return;
                }
                if (action === 'down') {
                    if (this.vodFocusArea === 'categories') {
                        this.vodFocusIndex = Math.min(this.getVodCategoryList().length - 1, this.vodFocusIndex + 1);
                    } else if (this.vodFocusIndex + cols < items.length) {
                        this.vodFocusIndex += cols;
                    }
                    this.updateVodFocus();
                    return;
                }
                if (action === 'left') {
                    if (this.vodFocusArea === 'grid') {
                        if (this.vodFocusIndex % cols > 0) {
                            this.vodFocusIndex -= 1;
                        } else {
                            this.vodFocusArea = 'categories';
                            const cats = this.getVodCategoryList();
                            const idx = cats.findIndex(c => String(c.category_id) === String(this.vodCategoryId));
                            this.vodFocusIndex = idx >= 0 ? idx : 0;
                        }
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
            }
    });
})();

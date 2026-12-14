/**
 * Aquanet TV - Controlador: guide-core.
 */
(function () {
    'use strict';

    const { GUIDE_WINDOW_SIZE } = window.AquanetAppContext;
    const { t } = window.AquanetI18n;

    Object.assign(window.RetroTVController.prototype, {
            openGuide() {
                if (!this.isPowerOn) return;
                this.hideBanner();
                this.closeMiniGuide();
                this.closePlaylistModal();
    
                this.guideList = this.getVisibleChannels();
                const current = this.channels[this.currentChannelIndex];
                const idx = this.guideList.indexOf(current);
                if (idx !== -1) this.guideSelectedIndex = idx;
                if (this.guideSelectedIndex >= this.guideList.length) this.guideSelectedIndex = 0;
                this.guideSelectedSlotIndex = 0;
                this.guidePlaylistFocus = -1;
    
                this.updatePlaylistFilterLabel();
                this.epgGuide.classList.remove('hidden');
                this.isGuideOpen = true;
                this.setActiveScreen('guide');
                this.buildEPGGrid();
                this.updateEPGSelection();
    
                if (this.pipFeed) {
                    this.pipFeed.resize();
                    this.pipFeed.setChannelType(current ? current.type : 'static');
                }
                // webOS não copia vídeo para o canvas: usa o próprio player.
                this.attachGuidePreview();
            },
    
            closeGuide() {
                if (!this.isGuideOpen) return;
                if (this.isPlaylistModalOpen) this.closePlaylistModal();
                this.epgGuide.classList.add('hidden');
                this.isGuideOpen = false;
                this.guidePlaylistFocus = -1;
                this.detachGuidePreview();
                if (this.pipFeed) this.pipFeed.stop();
                this.setActiveScreen('tv');
                const ch = this.channels[this.currentChannelIndex];
                this.bannerChannelKey = ch ? ch.key : null;
                if (ch) this.updateBannerForChannel(ch);
                this.showBanner(3500);
            },
    
            toggleGuide() {
                if (this.isGuideOpen) this.closeGuide();
                else this.openGuide();
            },
    
            buildEPGGrid() {
                const rowsContainer = document.getElementById('epg-rows-list');
                if (!rowsContainer) return;
    
                this.guideList = this.getVisibleChannels();
                this.renderTimelineHeader();
    
                rowsContainer.innerHTML = '';
    
                if (!this.guideList.length) {
                    rowsContainer.innerHTML = '<div class="epg-empty-state">' + t('guide.empty') + '</div>';
                    return;
                }
    
                if (this.guideSelectedIndex < 0) this.guideSelectedIndex = 0;
                if (this.guideSelectedIndex >= this.guideList.length) this.guideSelectedIndex = this.guideList.length - 1;
    
                this.guideWindowStart = this.computeWindowStart(this.guideSelectedIndex, this.guideList.length, GUIDE_WINDOW_SIZE);
                const end = Math.min(this.guideList.length, this.guideWindowStart + GUIDE_WINDOW_SIZE);
    
                const fragment = document.createDocumentFragment();
                for (let i = this.guideWindowStart; i < end; i++) {
                    const row = this.createEPGRow(this.guideList[i], i);
                    if (row) fragment.appendChild(row);
                }
                rowsContainer.appendChild(fragment);
    
                this.prefetchVisibleEpg();
            },
    
            prefetchVisibleEpg() {
                if (!this.providerData || this.providerData.providerType !== 'xtream') return;
                if (!this.guideList.length) return;
                if (window.XtreamCodesClient && window.XtreamCodesClient.isEpgThrottled && window.XtreamCodesClient.isEpgThrottled()) return;
    
                const start = this.guideWindowStart || 0;
                const end = Math.min(this.guideList.length, start + GUIDE_WINDOW_SIZE);
                const pending = [];
    
                for (let i = start; i < end; i++) {
                    const ch = this.guideList[i];
                    if (!ch) continue;
                    if (ch.epg && ch.epg.hasEpg) continue;
                    if (this.epgFetched.has(ch.key)) continue;
                    pending.push(ch);
                }
    
                // Lote pequeno e espaçado: provedores Xtream costumam limitar a
                // quantidade de consultas de EPG por minuto (HTTP 429).
                const batch = pending.slice(0, 3);
                if (!batch.length) return;
                let remaining = batch.length;
    
                batch.forEach((ch, i) => {
                    setTimeout(async () => {
                        if (!this.isGuideOpen) {
                            remaining--;
                            return;
                        }
                        await this.maybeFetchEpg(ch, true);
                        remaining--;
                        if (remaining === 0 && this.isGuideOpen) {
                            this.buildEPGGrid();
                            this.updateEPGSelection();
                        }
                    }, 400 + i * 700);
                });
            },
    
            computeWindowStart(selected, total, size) {
                let start = Math.max(0, selected - Math.floor(size / 2));
                if (start + size > total) start = Math.max(0, total - size);
                return start;
            }
    });
})();

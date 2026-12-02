/**
 * Aquanet TV - Controlador: mini-guide-nav.
 */
(function () {
    'use strict';

    const { MINI_WINDOW_SIZE } = window.AquanetAppContext;

    Object.assign(window.RetroTVController.prototype, {
            miniGuideMoveVertical(delta) {
                const visible = this.getVisibleChannels();
                if (!visible.length) return;
                this.miniGuideSelectedIndex = (this.miniGuideSelectedIndex + delta + visible.length) % visible.length;
                if (this.miniGuideSelectedIndex < this.miniWindowStart ||
                    this.miniGuideSelectedIndex >= this.miniWindowStart + MINI_WINDOW_SIZE) {
                    this.buildMiniGuide();
                } else {
                    this.updateMiniGuideHighlight();
                }
            },
    
            miniGuideSelectCurrent() {
                const visible = this.getVisibleChannels();
                const ch = visible[this.miniGuideSelectedIndex];
                if (!ch) return;
                const allIdx = this.channels.indexOf(ch);
                if (allIdx !== -1) this.tuneChannelByIndex(allIdx, true);
                this.closeMiniGuide();
            },
    
            toggleMiniGuide() {
                if (this.isMiniGuideOpen) this.closeMiniGuide();
                else this.openMiniGuide();
            },
    
            openMiniGuide() {
                this.closeGuide();
                const visible = this.getVisibleChannels();
                const idx = visible.indexOf(this.channels[this.currentChannelIndex]);
                this.miniGuideSelectedIndex = idx === -1 ? 0 : idx;
                this.buildMiniGuide();
                if (this.miniGuide) this.miniGuide.classList.remove('hidden');
                this.isMiniGuideOpen = true;
                this.setActiveScreen('mini-guide');
            },
    
            closeMiniGuide() {
                if (!this.isMiniGuideOpen) return;
                if (this.miniGuide) this.miniGuide.classList.add('hidden');
                this.isMiniGuideOpen = false;
                this.setActiveScreen('tv');
            }
    });
})();

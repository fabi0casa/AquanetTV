/**
 * Aquanet TV - Controlador: mini-guide.
 */
(function () {
    'use strict';

    const { MINI_WINDOW_SIZE, CHANNEL_LOGO_ATTR, escapeHtml } = window.AquanetAppContext;
    const { t } = window.AquanetI18n;

    Object.assign(window.RetroTVController.prototype, {
            buildMiniGuide() {
                const list = document.getElementById('mini-guide-items');
                if (!list) return;
    
                const visible = this.getVisibleChannels();
                list.innerHTML = '';
    
                if (!visible.length) {
                    list.innerHTML = '<div class="mini-guide-empty">' + escapeHtml(t('miniGuide.empty')) + '</div>';
                    return;
                }
    
                if (this.miniGuideSelectedIndex < 0) this.miniGuideSelectedIndex = 0;
                if (this.miniGuideSelectedIndex >= visible.length) this.miniGuideSelectedIndex = visible.length - 1;
    
                this.miniWindowStart = this.computeWindowStart(this.miniGuideSelectedIndex, visible.length, MINI_WINDOW_SIZE);
                const end = Math.min(visible.length, this.miniWindowStart + MINI_WINDOW_SIZE);
    
                for (let i = this.miniWindowStart; i < end; i++) {
                    const ch = visible[i];
                    const item = document.createElement('div');
                    item.className = 'mini-guide-item';
                    item.id = `mini-guide-item-${i}`;
    
                    const favorite = ch.number !== 0 && this.store.isFavorite(ch.key);
                    const logoHtml = ch.logo
                        ? `<div class="mini-guide-logo-slot"><img src="${escapeHtml(ch.logo)}" alt="" class="mini-guide-logo" data-logo-fallback="1"></div>`
                        : `<div class="mini-guide-logo-slot"><img src="${CHANNEL_LOGO_ATTR}" alt="" class="mini-guide-logo-fallback"></div>`;
    
                    item.innerHTML = `
                        <div class="mini-guide-ch-left">
                            <span class="mini-guide-num">${escapeHtml(ch.id)}</span>
                            ${logoHtml}
                            <span class="mini-guide-title" title="${escapeHtml(ch.name)}">${escapeHtml(ch.name)}</span>
                            ${favorite ? '<svg class="mini-guide-fav"><use href="#icon-star"></use></svg>' : ''}
                        </div>
                        <div class="mini-guide-prog" title="${escapeHtml(ch.title || '')}">
                            <span class="mini-guide-prog-text">${escapeHtml(ch.title || '')}</span>
                            <span class="mini-guide-status-badge">${escapeHtml(t('miniGuide.onAir'))}</span>
                        </div>
                    `;
    
                    item.addEventListener('click', () => {
                        this.miniGuideSelectedIndex = i;
                        this.miniGuideSelectCurrent();
                    });
                    item.addEventListener('mouseenter', () => {
                        this.miniGuideSelectedIndex = i;
                        this.updateMiniGuideHighlight();
                    });
    
                    list.appendChild(item);
                }
    
                this.updateMiniGuideHighlight();
            },
    
            updateMiniGuideHighlight() {
                document.querySelectorAll('.mini-guide-item').forEach(el => {
                    el.classList.remove('selected', 'focused', 'now-playing', 'active');
                });
    
                const visible = this.getVisibleChannels();
                const playingIndex = visible.indexOf(this.channels[this.currentChannelIndex]);
                if (playingIndex !== -1) {
                    const playingItem = document.getElementById(`mini-guide-item-${playingIndex}`);
                    if (playingItem) playingItem.classList.add('now-playing');
                }
    
                const selectedItem = document.getElementById(`mini-guide-item-${this.miniGuideSelectedIndex}`);
                if (selectedItem) {
                    selectedItem.classList.add('selected');
                    selectedItem.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
                }
            }
    });
})();

/**
 * Aquanet TV - Controlador: guide-row.
 */
(function () {
    'use strict';

    const { CHANNEL_LOGO_ATTR, escapeHtml } = window.AquanetAppContext;
    const { t } = window.AquanetI18n;

    Object.assign(window.RetroTVController.prototype, {
            createEPGRow(ch, chIdx) {
                const row = document.createElement('div');
                row.className = 'epg-row';
                row.id = `epg-row-${chIdx}`;
    
                const chCell = document.createElement('div');
                chCell.className = 'epg-channel-cell';
                const logoHtml = ch.logo
                    ? `<div class="epg-cell-logo-slot"><img src="${escapeHtml(ch.logo)}" alt="" class="epg-cell-logo" data-logo-fallback="1"></div>`
                    : `<div class="epg-cell-logo-slot"><img src="${CHANNEL_LOGO_ATTR}" alt="" class="epg-cell-logo-fallback"></div>`;
                const favorite = ch.number !== 0 && this.store.isFavorite(ch.key);
                chCell.innerHTML = `
                    <span class="cell-ch-num">${escapeHtml(ch.id)}</span>
                    ${logoHtml}
                    <span class="cell-ch-name" title="${escapeHtml(ch.name)}">${escapeHtml(ch.name)}</span>
                    ${favorite ? '<svg class="epg-fav-star"><use href="#icon-star"></use></svg>' : ''}
                `;
                chCell.addEventListener('click', () => {
                    const visible = this.getVisibleChannels();
                    const target = visible[chIdx];
                    const allIdx = this.channels.indexOf(target);
                    this.guideSelectedIndex = chIdx;
                    this.guideSelectedSlotIndex = 0;
                    if (allIdx !== -1) this.tuneChannelByIndex(allIdx, true);
                    this.closeGuide();
                });
                row.appendChild(chCell);
    
                const progTrack = document.createElement('div');
                progTrack.className = 'epg-programs-track';
    
                const hasRealEpg = Boolean(ch.epg && ch.epg.hasEpg && ch.schedule && ch.schedule.length > 0);
    
                if (!hasRealEpg) {
                    const noInfoBlock = document.createElement('div');
                    noInfoBlock.className = 'epg-program-block epg-no-info';
                    noInfoBlock.id = `epg-block-${chIdx}-0`;
                    noInfoBlock.innerHTML = '<span class="epg-no-info-text">' + escapeHtml(t('guide.noInfo')) + '</span>';
                    noInfoBlock.addEventListener('click', () => {
                        this.guideSelectedIndex = chIdx;
                        this.guideSelectedSlotIndex = 0;
                        this.updateEPGSelection();
                    });
                    progTrack.appendChild(noInfoBlock);
                } else {
                    const windowStartMs = this.guideWindowStartMs;
                    const windowEndMs = this.guideWindowEndMs;
    
                    let visiblePrograms = ch.schedule.filter(p => {
                        const pStart = new Date(p.start).getTime();
                        const pStop = new Date(p.stop).getTime();
                        return pStop > windowStartMs && pStart < windowEndMs;
                    });
                    if (!visiblePrograms.length) visiblePrograms = ch.schedule.slice(0, 4);
    
                    const totalDurMs = windowEndMs - windowStartMs;
    
                    visiblePrograms.forEach((item, slotIdx) => {
                        const block = document.createElement('div');
                        block.className = 'epg-program-block';
                        block.id = `epg-block-${chIdx}-${slotIdx}`;
    
                        const reminderSet = this.store.isReminderSet({
                            channelKey: ch.key,
                            start: item.start,
                            title: item.title
                        });
                        if (reminderSet) block.classList.add('reminder-set');
    
                        const pStartMs = new Date(item.start).getTime();
                        const pStopMs = new Date(item.stop).getTime();
                        const effectiveStart = Math.max(windowStartMs, pStartMs);
                        const effectiveStop = Math.min(windowEndMs, pStopMs);
                        const dur = Math.max(10 * 60 * 1000, effectiveStop - effectiveStart);
                        const pct = Math.max(8, (dur / totalDurMs) * 100);
    
                        block.style.flex = `${pct} 0 auto`;
                        block.style.minWidth = '70px';
    
                        const timeStr = item.timeBadge || item.time || '';
                        const timeTag = timeStr && timeStr !== '--:--' ? `<span class="epg-block-time">${escapeHtml(timeStr)}</span>` : '';
                        const star = reminderSet ? '<svg class="epg-reminder-star"><use href="#icon-star"></use></svg>' : '';
    
                        block.innerHTML = `
                            ${star}
                            ${timeTag}
                            <span class="epg-block-title" title="${escapeHtml(item.title)}">${escapeHtml(item.title)}</span>
                        `;
    
                        block.addEventListener('click', () => {
                            const alreadySelected = this.guideSelectedIndex === chIdx && this.guideSelectedSlotIndex === slotIdx;
                            this.guideSelectedIndex = chIdx;
                            this.guideSelectedSlotIndex = slotIdx;
                            this.updateEPGSelection();
                            if (alreadySelected) {
                                const allIdx = this.channels.indexOf(ch);
                                if (allIdx !== -1) this.tuneChannelByIndex(allIdx, true);
                                this.closeGuide();
                            }
                        });
    
                        progTrack.appendChild(block);
                    });
                }
    
                row.appendChild(progTrack);
                if (chIdx === this.guideSelectedIndex) row.classList.add('selected');
                if (chIdx === this.getVisibleIndex(this.channels[this.currentChannelIndex])) row.classList.add('now-playing');
                return row;
            }
    });
})();

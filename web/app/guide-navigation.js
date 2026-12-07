/**
 * Aquanet TV - Controlador: guide-navigation.
 */
(function () {
    'use strict';

    const { t } = window.AquanetI18n;

    Object.assign(window.RetroTVController.prototype, {
            updateEPGSelection() {
                document.querySelectorAll('.epg-row.selected').forEach(el => el.classList.remove('selected'));
                document.querySelectorAll('.epg-program-block.selected').forEach(el => el.classList.remove('selected'));
                document.querySelectorAll('.epg-row.now-playing').forEach(el => el.classList.remove('now-playing'));
    
                if (!this.guideList.length) return;
                if (this.guideSelectedIndex < 0) this.guideSelectedIndex = 0;
                if (this.guideSelectedIndex >= this.guideList.length) this.guideSelectedIndex = this.guideList.length - 1;
    
                this.ensureGuideWindow();
    
                const current = this.channels[this.currentChannelIndex];
                const nowPlayingIndex = this.guideList.indexOf(current);
                const playingRow = nowPlayingIndex !== -1 ? document.getElementById(`epg-row-${nowPlayingIndex}`) : null;
                if (playingRow) playingRow.classList.add('now-playing');
    
                const row = document.getElementById(`epg-row-${this.guideSelectedIndex}`);
                const block = document.getElementById(`epg-block-${this.guideSelectedIndex}-${this.guideSelectedSlotIndex}`) ||
                    document.getElementById(`epg-block-${this.guideSelectedIndex}-0`);
    
                if (row) {
                    row.classList.add('selected');
                    row.scrollIntoView({ block: 'nearest' });
                }
                if (block) block.classList.add('selected');
    
                const ch = this.guideList[this.guideSelectedIndex];
                if (!ch) return;
    
                if (!ch.epg || !ch.epg.hasEpg) this.maybeFetchEpg(ch);
    
                const headlineEl = document.getElementById('epg-headline-text');
                const synopsisEl = document.getElementById('epg-synopsis-text');
                const timeslotEl = document.getElementById('epg-timeslot');
                const ratingEl = document.getElementById('epg-rating');
    
                const hasRealEpg = Boolean(ch.epg && ch.epg.hasEpg && ch.schedule && ch.schedule.length > 0);
                let currentSlot = null;
    
                if (hasRealEpg) {
                    const blocks = row ? row.querySelectorAll('.epg-program-block') : [];
                    const visiblePrograms = ch.schedule.filter(p => {
                        const pStop = new Date(p.stop).getTime();
                        const pStart = new Date(p.start).getTime();
                        return pStop > this.guideWindowStartMs && pStart < this.guideWindowEndMs;
                    });
                    const list = visiblePrograms.length ? visiblePrograms : ch.schedule;
                    currentSlot = list[this.guideSelectedSlotIndex] || list[0] || null;
                }
    
                if (headlineEl) headlineEl.innerText = `${ch.id} - ${(ch.name || '').toUpperCase()}`;
                if (currentSlot) {
                    if (synopsisEl) synopsisEl.innerText = currentSlot.description || t('channel.liveChannelDesc', { name: ch.name });
                    if (timeslotEl) timeslotEl.innerText = currentSlot.timeSlot || '--:-- - --:--';
                    if (ratingEl) ratingEl.innerText = currentSlot.rating || t('common.free');
                } else {
                    if (synopsisEl) synopsisEl.innerText = t('common.noProgramInfo');
                    if (timeslotEl) timeslotEl.innerText = ch.timeSlot || '--:-- - --:--';
                    if (ratingEl) ratingEl.innerText = t('common.free');
                }
    
                const playingCh = this.channels[this.currentChannelIndex] || ch;
                if (this.isGuideOpen && this.pipFeed) {
                    this.pipFeed.setChannelType(playingCh.type);
                    if (playingCh.type === 'iptv' && this.customVideo) {
                        this.pipFeed.setVideoSource(this.customVideo);
                    } else {
                        this.pipFeed.setVideoSource(null);
                    }
                }
            },
    
            getSelectedProgram() {
                const ch = this.guideList[this.guideSelectedIndex];
                if (!ch || !ch.epg || !ch.epg.hasEpg || !ch.schedule || !ch.schedule.length) return null;
    
                const visiblePrograms = ch.schedule.filter(p => {
                    const pStop = new Date(p.stop).getTime();
                    const pStart = new Date(p.start).getTime();
                    return pStop > this.guideWindowStartMs && pStart < this.guideWindowEndMs;
                });
                const list = visiblePrograms.length ? visiblePrograms : ch.schedule;
                const program = list[this.guideSelectedSlotIndex] || list[0] || null;
                if (!program) return null;
                return { channel: ch, program };
            },
    
            guideMoveVertical(delta) {
                if (!this.guideList.length) return;
                this.guideSelectedIndex = (this.guideSelectedIndex + delta + this.guideList.length) % this.guideList.length;
                this.guideSelectedSlotIndex = 0;
                this.ensureGuideWindow();
                this.updateEPGSelection();
            },
    
            guideMoveHorizontal(delta) {
                const ch = this.guideList[this.guideSelectedIndex];
                if (!ch) return;
                const row = document.getElementById(`epg-row-${this.guideSelectedIndex}`);
                const blocks = row ? row.querySelectorAll('.epg-program-block') : [];
                const maxSlot = Math.max(0, blocks.length - 1);
                this.guideSelectedSlotIndex = Math.max(0, Math.min(maxSlot, this.guideSelectedSlotIndex + delta));
                this.updateEPGSelection();
            },
    
            guideSelectCurrent() {
                const ch = this.guideList[this.guideSelectedIndex];
                if (!ch) return;
                const idx = this.channels.indexOf(ch);
                if (idx !== -1) this.tuneChannelByIndex(idx, true);
                this.closeGuide();
            }
    });
})();

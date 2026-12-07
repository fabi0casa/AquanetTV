/**
 * Aquanet TV - Controlador: channel-nav.
 */
(function () {
    'use strict';

    const { padChannel } = window.AquanetAppContext;
    const { t } = window.AquanetI18n;

    Object.assign(window.RetroTVController.prototype, {
            tuneByNumber(num) {
                const parsed = Number(num);
                if (!Number.isFinite(parsed)) return;
    
                let targetIndex = this.channels.findIndex(ch => ch.number === parsed || parseInt(ch.id, 10) === parsed);
                if (targetIndex !== -1) {
                    this.tuneChannelByIndex(targetIndex, true);
                    return;
                }
    
                if (parsed === 0) {
                    const staticIdx = this.channels.findIndex(ch => ch.type === 'static' || ch.number === 0);
                    if (staticIdx !== -1) {
                        this.tuneChannelByIndex(staticIdx, true);
                        return;
                    }
                }
    
                const nonExistent = {
                    id: padChannel(parsed),
                    number: parsed,
                    key: `temp:${parsed}`,
                    code: t('common.noSignal'),
                    name: t('channel.numbered', { number: padChannel(parsed) }),
                    title: t('static.title'),
                    timeSlot: window.formatTimeSlot ? window.formatTimeSlot(null, null) : '--:--',
                    language: t('static.language'),
                    rating: t('common.free'),
                    category: t('static.category'),
                    categoryId: 'static',
                    description: t('static.outOfCoverage'),
                    schedule: [],
                    epg: { hasEpg: false },
                    type: 'static'
                };
                this.channels.push(nonExistent);
                this.tuneChannelByIndex(this.channels.length - 1, true);
            },
    
            getVisibleIndex(channel) {
                return this.getVisibleChannels().indexOf(channel);
            },
    
            channelUp() {
                const visible = this.getVisibleChannels();
                if (!visible.length) return;
                const current = this.channels[this.currentChannelIndex];
                let idx = visible.indexOf(current);
                idx = idx === -1 ? 0 : (idx + 1) % visible.length;
                const target = visible[idx];
                const allIdx = this.channels.indexOf(target);
                if (allIdx !== -1) this.tuneChannelByIndex(allIdx, true);
            },
    
            channelDown() {
                const visible = this.getVisibleChannels();
                if (!visible.length) return;
                const current = this.channels[this.currentChannelIndex];
                let idx = visible.indexOf(current);
                idx = idx === -1 ? 0 : (idx - 1 + visible.length) % visible.length;
                const target = visible[idx];
                const allIdx = this.channels.indexOf(target);
                if (allIdx !== -1) this.tuneChannelByIndex(allIdx, true);
            },
    
            showLoadingSpinner() {
                if (this.channelLoadingSpinner && this.isPowerOn) {
                    this.channelLoadingSpinner.classList.remove('hidden');
                }
            },
    
            hideLoadingSpinner() {
                if (this.channelLoadingSpinner) {
                    this.channelLoadingSpinner.classList.add('hidden');
                }
            }
    });
})();

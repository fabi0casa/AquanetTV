/**
 * Aquanet TV - Controlador: guide-fetch.
 */
(function () {
    'use strict';

    const { GUIDE_WINDOW_SIZE } = window.AquanetAppContext;
    const { t } = window.AquanetI18n;

    Object.assign(window.RetroTVController.prototype, {
            async maybeFetchEpg(ch, silent) {
                if (!this.providerData || this.providerData.providerType !== 'xtream') return;
                if (!ch || !ch.slug || ch.epg && ch.epg.hasEpg) return;
                if (this.epgFetched.has(ch.key)) return;
                this.epgFetched.add(ch.key);
    
                const cfg = this.providerData.config;
                if (!cfg) return;
    
                try {
                    const programs = await window.XtreamCodesClient.getShortEpg(cfg.server, cfg.username, cfg.password, ch.slug);
                    if (!programs || !programs.length) return;
                    ch.schedule = programs.map(p => ({
                        time: window.formatTime12(p.start),
                        timeBadge: window.formatTimeBadge(p.start),
                        timeSlot: window.formatTimeSlot(p.start, p.stop),
                        title: window.stripEmoji(p.title || t('common.liveProgram')),
                        description: window.stripEmoji(p.description || ''),
                        rating: t('common.free'),
                        current: Date.now() >= new Date(p.start).getTime() && Date.now() < new Date(p.stop).getTime(),
                        start: p.start,
                        stop: p.stop
                    }));
                    ch.epg = { hasEpg: true };
                    const currentProg = ch.schedule.find(p => p.current) || ch.schedule[0];
                    if (currentProg) {
                        ch.title = currentProg.title;
                        ch.timeSlot = currentProg.timeSlot;
                    }
                    if (!silent && this.isGuideOpen) {
                        this.buildEPGGrid();
                        this.updateEPGSelection();
                    }
                } catch (e) {
                    console.warn('[EPG] Falha ao carregar programação:', e);
                }
            },
    
            ensureGuideWindow() {
                if (this.guideSelectedIndex < this.guideWindowStart ||
                    this.guideSelectedIndex >= this.guideWindowStart + GUIDE_WINDOW_SIZE) {
                    this.buildEPGGrid();
                    return true;
                }
                return false;
            }
    });
})();

/**
 * Aquanet TV - Controlador: banner.
 */
(function () {
    'use strict';

    const { padChannel, escapeHtml } = window.AquanetAppContext;
    const { t } = window.AquanetI18n;

    Object.assign(window.RetroTVController.prototype, {
            showBanner(duration) {
                if (!this.isPowerOn || !this.channelBanner) return;
                this.channelBanner.classList.remove('hidden');
                this.isBannerVisible = true;
                if (this.bannerTimeout) clearTimeout(this.bannerTimeout);
                if (duration > 0) {
                    this.bannerTimeout = setTimeout(() => this.hideBanner(), duration);
                }
            },
    
            hideBanner() {
                if (!this.channelBanner) return;
                this.channelBanner.classList.add('hidden');
                this.isBannerVisible = false;
                this.bannerChannelKey = this.channels[this.currentChannelIndex] ? this.channels[this.currentChannelIndex].key : null;
                const ch = this.channels[this.currentChannelIndex];
                if (ch) this.updateBannerForChannel(ch);
                if (this.bannerTimeout) {
                    clearTimeout(this.bannerTimeout);
                    this.bannerTimeout = null;
                }
            },
    
            toggleBanner() {
                if (this.isBannerVisible) {
                    this.hideBanner();
                } else {
                    const ch = this.channels[this.currentChannelIndex];
                    this.bannerChannelKey = ch ? ch.key : null;
                    if (ch) this.updateBannerForChannel(ch);
                    this.showBanner(5000);
                }
            },
    
            updateBannerForChannel(channel) {
                if (!channel) {
                    const fallback = this.channels[this.currentChannelIndex];
                    if (!fallback) return;
                    channel = fallback;
                }
    
                // O banner muda a cada zap: manter as referências evita sete
                // getElementById + um querySelector por troca de canal.
                if (!this._bannerEls) {
                    this._bannerEls = {
                        num: document.getElementById('banner-ch-num'),
                        code: document.getElementById('banner-ch-code'),
                        title: document.getElementById('banner-prog-title'),
                        lang: document.getElementById('banner-lang'),
                        timeslot: document.getElementById('banner-timeslot'),
                        rating: document.getElementById('banner-rating'),
                        favTag: document.getElementById('banner-favorites-tag'),
                        logoOrb: document.querySelector('.banner-channel-badge .logo-orb')
                    };
                }
                const els = this._bannerEls;

                if (els.num) els.num.innerText = channel.id || padChannel(channel.number || 0);
                if (els.code) els.code.innerText = channel.name || channel.code || '';
                if (els.title) els.title.innerText = channel.title || '';
                if (els.lang) els.lang.innerText = channel.language || t('banner.audioLanguage');
                if (els.timeslot) els.timeslot.innerText = channel.timeSlot || '';
                if (els.rating) els.rating.innerText = channel.rating || t('common.free');

                const logoKey = channel.logo || '';
                if (els.logoOrb && this._bannerLogoKey !== logoKey) {
                    this._bannerLogoKey = logoKey;
                    const fallbackLogo = '<img src="icons/tv.png" alt="">';
                    if (channel.logo) {
                        els.logoOrb.innerHTML = `<img src="${escapeHtml(channel.logo)}" alt="" data-logo-fallback="1">`;
                        const logoImg = els.logoOrb.querySelector('img');
                        if (logoImg) {
                            logoImg.onerror = () => { els.logoOrb.innerHTML = fallbackLogo; };
                        }
                    } else {
                        els.logoOrb.innerHTML = fallbackLogo;
                    }
                }

                if (els.favTag) {
                    const playlistName = this.getPlaylistName();
                    const favorite = channel.number !== 0 && this.store.isFavorite(channel.key);
                    const viewingOther = channel !== this.channels[this.currentChannelIndex];
                    let text = t('banner.playlist', { name: playlistName }) + (favorite ? t('banner.favoriteSuffix') : '');
                    if (viewingOther) text += t('banner.pressOkToWatch');
                    if (this._bannerFavText !== text) {
                        this._bannerFavText = text;
                        els.favTag.innerHTML = `<span>${escapeHtml(text)}</span>`;
                    }
                }
            },
    
            bannerBrowse(delta) {
                if (!this.isPowerOn) return;
                const visible = this.getVisibleChannels();
                if (!visible.length) return;
    
                let idx = visible.findIndex(ch => ch.key === this.bannerChannelKey);
                if (idx === -1) {
                    const current = this.channels[this.currentChannelIndex];
                    idx = visible.indexOf(current);
                }
                idx = (idx + delta + visible.length) % visible.length;
                const ch = visible[idx];
                this.bannerChannelKey = ch.key;
                this.updateBannerForChannel(ch);
                this.showBanner(5000);
            },
    
            confirmBannerTune() {
                const visible = this.getVisibleChannels();
                const ch = visible.find(item => item.key === this.bannerChannelKey);
                if (!ch) {
                    this.hideBanner();
                    return;
                }
                const idx = this.channels.indexOf(ch);
                if (idx !== -1) this.tuneChannelByIndex(idx, true);
            }
    });
})();

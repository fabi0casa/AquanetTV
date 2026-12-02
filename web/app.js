/**
 * Aquanet TV - Controlador principal
 * TV Box / IPTV player no estilo Frutiger Aero (sem áudio, sem emojis).
 */
(function () {
    'use strict';

    const GUIDE_WINDOW_SIZE = 16;
    const MINI_WINDOW_SIZE = 60;

    const REMOTE_ACTIONS = [
        { id: 'up', label: 'D-Pad Cima', hint: 'Navegar para cima / volume +' },
        { id: 'down', label: 'D-Pad Baixo', hint: 'Navegar para baixo / volume -' },
        { id: 'left', label: 'D-Pad Esquerda', hint: 'Navegar para a esquerda' },
        { id: 'right', label: 'D-Pad Direita', hint: 'Navegar para a direita' },
        { id: 'ok', label: 'OK / Enter', hint: 'Confirmar e abrir' },
        { id: 'back', label: 'Voltar / Exit', hint: 'Voltar uma tela' },
        { id: 'ch_up', label: 'Canal +', hint: 'Próximo canal' },
        { id: 'ch_down', label: 'Canal -', hint: 'Canal anterior' },
        { id: 'vol_up', label: 'Volume +', hint: 'Aumentar volume' },
        { id: 'vol_down', label: 'Volume -', hint: 'Diminuir volume' },
        { id: 'mute', label: 'Mudo', hint: 'Silenciar / restaurar áudio' },
        { id: 'info', label: 'INFO', hint: 'Mostrar faixa do canal' },
        { id: 'guide', label: 'GUIDE / EPG', hint: 'Abrir guia de programação' },
        { id: 'play_pause', label: 'Play / Pause', hint: 'Pausar ou retomar' },
        { id: 'red', label: 'Botão Vermelho', hint: 'TV: Filmes e Séries' },
        { id: 'green', label: 'Botão Verde', hint: 'Alternar playlist (TV e Guia)' },
        { id: 'yellow', label: 'Botão Amarelo', hint: 'TV: favoritar • Guia: agendar' },
        { id: 'blue', label: 'Botão Azul', hint: 'TV: mini guia • Guia: configurações' },
        { id: 'settings', label: 'Configurações', hint: 'Abrir central de ajustes' }
    ];

    // Ícones alternativos do DORFic (web/icons/dorfic). Só entram em cena
    // quando a classe theme-dorfic está no <html>; o resto continua em icons/.
    const DORFIC_ICONS = {
        'aquanet-nosignal-1.png': true,
        'aquanet-nosignal-2.png': true,
        'volume-max.png': true,
        'volume-med.png': true,
        'volume-min.png': true,
        'volume-zero.png': true
    };

    function isDorficTheme() {
        return !!(typeof document !== 'undefined' && document.documentElement &&
            document.documentElement.classList.contains('theme-dorfic'));
    }

    function themeIcon(name) {
        return (isDorficTheme() && DORFIC_ICONS[name]) ? 'dorfic/' + name : name;
    }

    function asset(name) {
        const key = themeIcon(name);
        if (window.__AQUANET_ICONS && window.__AQUANET_ICONS[key]) {
            return window.__AQUANET_ICONS[key];
        }
        return 'icons/' + key;
    }

    // Miniaturas dos controles (embutidas no bundle como controles/<arquivo>).
    function profileImage(file) {
        if (!file) return '';
        const key = 'controles/' + file;
        if (window.__AQUANET_ICONS && window.__AQUANET_ICONS[key]) {
            return window.__AQUANET_ICONS[key];
        }
        return key;
    }

    // Placeholder padrão para canais sem logo (tv.png é embutido no bundle).
    const CHANNEL_LOGO_FALLBACK = 'icons/tv.png';
    const CHANNEL_LOGO_ATTR = CHANNEL_LOGO_FALLBACK;

    function padChannel(num) {
        return String(num).padStart(3, '0');
    }

    function escapeHtml(value) {
        return String(value === undefined || value === null ? '' : value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function formatUnixDate(value) {
        const n = Number(value);
        if (!Number.isFinite(n) || n <= 0) return 'Ilimitado';
        const d = new Date(n * 1000);
        return d.toLocaleDateString('pt-BR');
    }

    function formatDateFull(value) {
        const d = new Date(value);
        if (isNaN(d.getTime())) return '--/--';
        const days = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
        return `${days[d.getDay()]} ${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    }

    class RetroTVController {
        constructor() {
            this.store = window.AquanetStore;

            // Elementos principais
            this.tvCanvas = document.getElementById('tv-canvas');
            this.pipCanvas = document.getElementById('pip-canvas');
            this.customVideo = document.getElementById('custom-video');
            this.crtLayer = document.getElementById('crt-layer');
            this.vhsLayer = document.getElementById('vhs-layer');
            this.retro60Layer = document.getElementById('retro60-layer');
            this.channelBanner = document.getElementById('channel-banner');
            this.epgGuide = document.getElementById('epg-guide');
            this.miniGuide = document.getElementById('mini-guide');
            this.osdDial = document.getElementById('osd-channel-entry');
            this.osdDialDigits = document.getElementById('osd-input-digits');
            this.osdVolumeBox = document.getElementById('osd-volume-box');
            this.volBarFill = document.getElementById('vol-bar-fill');
            this.volText = document.getElementById('vol-text');
            this.volIcon = document.getElementById('vol-icon');
            this.channelLoadingSpinner = document.getElementById('channel-loading-spinner');
            this.modalLogin = document.getElementById('modal-login');
            this.modalPlaylist = document.getElementById('modal-playlist');
            this.modalVod = document.getElementById('modal-vod');
            this.modalSettings = document.getElementById('modal-settings');
            this.reminderPopup = document.getElementById('reminder-popup');
            this.vodPlayerScreen = document.getElementById('vod-player-screen');
            this.vodVideo = document.getElementById('vod-video');
            this.vodPlayerTitle = document.getElementById('vod-player-title');

            // Estado de canais
            this.channels = [];
            this.providerData = null;
            this.currentChannelIndex = 0;
            this.prevChannelIndex = 0;
            this._visibleChannelsCache = null;
            this._visibleChannelsPlaylist = null;
            this._channelIndexByKey = null;

            // Playlists
            this.playlists = [];
            this.playlistId = 'all';

            // Banner
            this.isBannerVisible = false;
            this.bannerTimeout = null;
            this.bannerChannelKey = null;

            // Dial
            this.dialDigits = '';
            this.dialTimeout = null;

            // Guia
            this.isGuideOpen = false;
            this.guideList = [];
            this.guideSelectedIndex = 0;
            this.guideSelectedSlotIndex = 0;
            this.guideWindowStart = 0;
            this.guideWindowStartMs = 0;
            this.guideWindowEndMs = 0;
            this.epgFetched = new Set();

            // Mini guia
            this.isMiniGuideOpen = false;
            this.miniGuideSelectedIndex = 0;
            this.miniWindowStart = 0;

            // Mídia
            this.currentMediaMode = 'canvas';
            this.hls = null;
            this.bridgeManifestUrl = null;
            this.channelLoadTimeout = null;
            this.currentTuneToken = 0;
            this.isChannelInNoSignalState = false;
            this.mediaOSDTimeout = null;

            // VOD
            this.isVodOpen = false;
            this.vodTab = 'movie';
            this.vodCatsLoaded = false;
            this.vodCatsLoading = false;
            this.vodCatsError = '';
            this.vod = { movieCats: [], seriesCats: [], items: { movie: {}, series: {} }, searchIndex: { movie: null, series: null }, categoryCounts: { movie: null, series: null } };
            this.vodCategoryId = null;
            this.vodItemsLoading = false;
            this.vodItemsError = '';
            this.vodLoadingCat = null;
            this.vodLoadToken = 0;
            this.vodCountsLoading = null;
            this.vodView = 'list';
            this.vodSeries = null;
            this.vodEpisodes = [];
            this.vodEpisodesLoading = false;
            this.vodFocusArea = 'categories';
            this.vodFocusIndex = 0;
            this.vodPage = 0;
            this.vodPageSize = 48;
            this.vodSearch = '';
            this.vodSearchResults = [];
            this.vodSearchLoading = null;
            this.vodSearchError = '';
            this.vodSearchTimer = null;
            this.vodPlaying = false;
            this.vodReturnIndex = 0;
            this.vodHls = null;
            this.vodPlayerActive = false;
            this.activeScreen = 'tv';
            this.liveSuspended = false;

            // Configurações
            this.isSettingsOpen = false;
            this.settingsTab = 'account';
            this.settingsFocusIndex = 0;
            this.remoteTestMode = false;
            this.remapAction = null;
            this.isQuickActionsOpen = false;
            this.quickActionsIndex = 0;
            this.detectState = null;
            this.detectAwaitKey = null;

            // Lembretes
            this.isReminderOpen = false;
            this.activeReminder = null;
            this.reminderFocusIndex = 0;
            this.reminderLoop = null;

            // Playlist modal
            this.isPlaylistModalOpen = false;
            this.modalSelectedPlaylist = 'all';

            // Login
            this.activeLoginTab = 'xtream';
            this.loginFocusIndex = 0;

            // Power
            this.isPowerOn = true;

            // Feed generators
            this.tvFeed = new window.TVFeedGenerator(this.tvCanvas);
            this.pipFeed = new window.TVFeedGenerator(this.pipCanvas);

            // Configurações persistidas
            const settings = this.store.getSettings();
            this.volume = Number.isFinite(settings.volume) ? settings.volume : 0.7;
            this.isMuted = Boolean(settings.muted);
            this.isCRTActive = Boolean(settings.crt);
            this.screenEffects = Array.isArray(settings.screenEffects)
                ? settings.screenEffects.slice()
                : (settings.screenEffect && settings.screenEffect !== 'none' ? [settings.screenEffect] : (this.isCRTActive ? ['crt'] : []));
            this.screenEffect = this.screenEffects[0] || 'none';
            this.videoFilter = settings.filter || 'none';
            this.themeId = settings.theme === 'dorfic' ? 'dorfic' : 'aquanet';
            this.playlistId = settings.activePlaylistId || 'all';
            this.savedChannelKey = settings.lastChannelKey || null;
            this.initialChannelKey = settings.lastChannelKey || null;
            this.providerReady = false;

            // Perfis do controle remoto: template ativo + overrides do usuário
            this.remoteProfileState = this.store.getRemoteProfile();
            this.remoteProfile = (window.AquanetRemoteProfiles && window.AquanetRemoteProfiles.getProfile(this.remoteProfileState.activeId)) || null;
            if (!this.remoteProfile && window.AquanetRemoteProfiles) {
                this.remoteProfileState.activeId = window.AquanetRemoteProfiles.FALLBACK_ID;
                this.remoteProfile = window.AquanetRemoteProfiles.resolveProfile(this.remoteProfileState.activeId);
            }
            this.remoteMap = this.getProfileOverrides(this.remoteProfileState.activeId);

            // Canal estático inicial (a TV liga no "SEM SINAL" até conectar um provedor)
            this.loadStaticChannel();

            this.applyTheme();
            this.applyVolumeToMedia();
            this.init();
        }

        /* =================================================================
         * INICIALIZAÇÃO
         * ================================================================= */

        async init() {
            this.applyScreenEffect();
            this.applyVideoFilter();
            this.buildEPGGrid();
            this.buildMiniGuide();

            const initialIndex = this.channels.length > 1 ? 1 : 0;
            this.tuneChannelByIndex(initialIndex, false);

            this.bindKeyboard();
            this.bindOSDInteractions();
            this.bindPlaylistModal();
            this.bindVodModal();
            this.bindChannelLogoFallback();
            this.bindSettingsModal();
            this.bindReminderPopup();
            this.bindLoginModal();
            this.bindTouchControls();
            this.bindRealRemoteListener();
            this.applyProfileToUI();

            this.updateClock();
            setInterval(() => this.updateClock(), 1000);

            this.startReminderLoop();

            this.showBanner(6000);

            this.notifyNativeReady();

            await this.initGenericIPTV();
        }

        notifyNativeReady() {
            try {
                if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
                    window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'APP_READY' }));
                }
            } catch (e) {}
        }

        requestExit() {
            try {
                if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
                    window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'EXIT_APP' }));
                }
            } catch (e) {}
        }

        loadStaticChannel() {
            this.channels = [this.normalizeStaticChannel()];
            window.CHANNELS_DATA = this.channels;
            this.invalidateChannelCache();
            this.rebuildPlaylists();
        }

        normalizeStaticChannel() {
            const base = window.CHANNEL_000_STATIC || {
                id: '000',
                number: 0,
                code: '000',
                name: 'SEM SINAL',
                title: 'Sinal do Satélite Interrompido',
                schedule: [],
                type: 'static'
            };
            const ch = Object.assign({}, base);
            ch.key = 'static:000';
            ch.categoryId = 'static';
            ch.category = 'Sem Sinal';
            ch.type = 'static';
            ch.epg = { hasEpg: false };
            return ch;
        }

        setProviderData(data) {
            this.providerData = data;
            const staticCh = this.normalizeStaticChannel();
            const channels = (data.channels || []).slice(0, 12000).map((ch, idx) => {
                if (!ch.key) ch.key = `ch:${ch.number || idx + 1}`;
                return ch;
            });
            this.channels = [staticCh, ...channels];
            window.CHANNELS_DATA = this.channels;
            this.invalidateChannelCache();
            this.rebuildPlaylists();
        }

        rebuildPlaylists() {
            const cats = (this.providerData && Array.isArray(this.providerData.categories))
                ? this.providerData.categories
                : this.deriveCategories();

            const favorites = this.store.getFavorites();
            const favoriteCount = this.channels.filter(ch => ch.number !== 0 && favorites.indexOf(ch.key) !== -1).length;

            this.playlists = [
                { id: 'all', name: 'Todos os Canais', count: Math.max(0, this.channels.length - 1) },
                { id: 'favorites', name: 'Favoritos', count: favoriteCount }
            ];

            cats.forEach(cat => {
                if (!cat || !cat.id) return;
                this.playlists.push({ id: String(cat.id), name: cat.name || 'Categoria', count: cat.count || 0 });
            });

            if (!this.playlists.some(p => p.id === this.playlistId)) {
                this.playlistId = 'all';
                this.store.saveSettings({ activePlaylistId: 'all' });
            }

            this.renderPlaylistChips();
            this.updatePlaylistFilterLabel();
        }

        deriveCategories() {
            const map = new Map();
            this.channels.forEach(ch => {
                if (!ch || ch.number === 0) return;
                const id = ch.categoryId || `group:${ch.category || 'Geral'}`;
                if (!map.has(id)) map.set(id, { id, name: ch.category || 'Geral', count: 0 });
                map.get(id).count += 1;
            });
            const compareNames = window.compareChannelGroupNames
                || ((a, b) => String(a).localeCompare(String(b), 'pt-BR'));
            return Array.from(map.values()).sort((a, b) => compareNames(a.name, b.name));
        }

        invalidateChannelCache() {
            this._visibleChannelsCache = null;
            this._visibleChannelsPlaylist = null;
            this._channelIndexByKey = null;
        }

        getChannelIndex(channel) {
            if (!channel) return -1;
            if (!this._channelIndexByKey) {
                this._channelIndexByKey = new Map();
                this.channels.forEach((ch, idx) => {
                    if (ch && ch.key) this._channelIndexByKey.set(ch.key, idx);
                });
            }
            const idx = this._channelIndexByKey.get(channel.key);
            return idx === undefined ? this.channels.indexOf(channel) : idx;
        }

        getVisibleChannels() {
            if (this._visibleChannelsCache && this._visibleChannelsPlaylist === this.playlistId) {
                return this._visibleChannelsCache;
            }

            let visible;
            if (this.playlistId === 'favorites') {
                const favorites = this.store.getFavorites();
                visible = this.channels.filter(ch => ch.number !== 0 && favorites.indexOf(ch.key) !== -1);
            } else if (this.playlistId === 'all') {
                visible = this.channels;
            } else {
                visible = this.channels.filter(ch => ch.categoryId === this.playlistId);
            }

            this._visibleChannelsCache = visible;
            this._visibleChannelsPlaylist = this.playlistId;
            return visible;
        }

        getPlaylistName(id) {
            const playlist = this.playlists.find(p => p.id === (id === undefined ? this.playlistId : id));
            return playlist ? playlist.name : 'Todos os Canais';
        }

        updatePlaylistFilterLabel() {
            const el = document.getElementById('epg-channels-filter');
            if (el) el.innerText = `Playlist: ${this.getPlaylistName()}`;
        }

        renderPlaylistChips() {
            const bar = document.getElementById('epg-playlist-bar');
            if (!bar) return;
            bar.innerHTML = this.playlists.map(p => {
                const active = p.id === this.playlistId ? ' active' : '';
                const count = p.id === 'favorites' ? ` (${p.count})` : ` (${p.count})`;
                return `<button type="button" class="epg-playlist-chip${active}" data-playlist="${escapeHtml(p.id)}">${escapeHtml(String(p.name).toUpperCase())}${count}</button>`;
            }).join('');
        }

        /* =================================================================
         * PERSISTÊNCIA / CRT / VOLUME
         * ================================================================= */

        applyStoredSettings() {
            const settings = this.store.getSettings();
            this.volume = Number.isFinite(settings.volume) ? settings.volume : 0.7;
            this.isMuted = Boolean(settings.muted);
            this.isCRTActive = Boolean(settings.crt);
            this.screenEffects = Array.isArray(settings.screenEffects)
                ? settings.screenEffects.slice()
                : (settings.screenEffect && settings.screenEffect !== 'none' ? [settings.screenEffect] : (this.isCRTActive ? ['crt'] : []));
            this.screenEffect = this.screenEffects[0] || 'none';
            this.videoFilter = settings.filter || 'none';
        }

        applyScreenEffect() {
            const effects = ['crt', 'ratio43', 'vhs', 'retro60'];
            const active = id => this.screenEffects.includes(id);
            const app = document.getElementById('tv-app');
            if (app) {
                effects.forEach(id => app.classList.toggle('effect-' + id, active(id)));
            }
            if (this.crtLayer) this.crtLayer.classList.toggle('disabled', !active('crt'));
            if (this.vhsLayer) this.vhsLayer.classList.toggle('disabled', !active('vhs'));
            if (this.retro60Layer) this.retro60Layer.classList.toggle('disabled', !active('retro60'));
            document.querySelectorAll('#settings-effect-grid [data-screen-effect]').forEach(btn => {
                const id = btn.getAttribute('data-screen-effect');
                btn.classList.toggle('active', id === 'none' ? this.screenEffects.length === 0 : active(id));
            });
        }

        applyCRTState() {
            this.applyScreenEffect();
        }

        toggleScreenEffect(id) {
            if (!id) return;
            if (id === 'none') {
                this.screenEffects = [];
            } else if (this.screenEffects.includes(id)) {
                this.screenEffects = this.screenEffects.filter(effect => effect !== id);
            } else {
                this.screenEffects = this.screenEffects.concat(id);
            }
            this.screenEffect = this.screenEffects[0] || 'none';
            this.isCRTActive = this.screenEffects.includes('crt');
            this.applyScreenEffect();
            this.store.saveSettings({
                screenEffects: this.screenEffects,
                screenEffect: this.screenEffect,
                crt: this.isCRTActive
            });
        }

        setScreenEffect(id) {
            this.toggleScreenEffect(id);
        }

        toggleCRT() {
            this.toggleScreenEffect('crt');
        }

        applyVideoFilter() {
            const app = document.getElementById('tv-app');
            if (app) {
                ['vivid', 'cinema', 'warm', 'cool', 'night', 'soft', 'mono'].forEach(id => {
                    app.classList.toggle('video-filter-' + id, id === this.videoFilter);
                });
            }
            document.querySelectorAll('#settings-filter-grid [data-video-filter]').forEach(btn => {
                btn.classList.toggle('active', btn.getAttribute('data-video-filter') === this.videoFilter);
            });
        }

        setVideoFilter(id) {
            this.videoFilter = id || 'none';
            this.applyVideoFilter();
            this.store.saveSettings({ filter: this.videoFilter });
        }

        /* -----------------------------------------------------------------
         * TEMAS (aba Temas das configurações)
         * O style.css ("Aquanet Padrão") continua sendo a base estrutural;
         * o style-dorfic.css reescreve a aparência quando a classe
         * theme-dorfic está no <html>. Novos temas seguem o mesmo caminho.
         * ----------------------------------------------------------------- */

        applyTheme() {
            const theme = this.themeId === 'dorfic' ? 'dorfic' : 'aquanet';
            this.themeId = theme;
            const root = document.documentElement;
            if (!root) return;
            root.classList.toggle('theme-dorfic', theme === 'dorfic');
            root.setAttribute('data-theme', theme);
            this.applyThemeIcons();
            document.querySelectorAll('#theme-grid [data-theme-choice]').forEach(card => {
                const active = card.getAttribute('data-theme-choice') === theme;
                card.classList.toggle('active', active);
                card.setAttribute('aria-pressed', active ? 'true' : 'false');
            });
        }

        // Troca os ícones que vivem no HTML (logo do guia, favicon e volume)
        // e avisa os geradores de tela para recarregarem o "Sem Sinal".
        applyThemeIcons() {
            const logo = asset('aquanet-nosignal-1.png');
            const favicon = document.querySelector('link[rel="shortcut icon"]');
            if (favicon && favicon.getAttribute('href') !== logo) {
                favicon.setAttribute('href', logo);
            }
            document.querySelectorAll('.epg-logo-img').forEach(img => {
                if (img.getAttribute('src') !== logo) img.setAttribute('src', logo);
            });
            this.showVolumeIcon();
            [this.tvFeed, this.pipFeed].forEach(feed => {
                if (feed && typeof feed.applyThemeAssets === 'function') feed.applyThemeAssets();
            });
        }

        setTheme(id) {
            const next = id === 'dorfic' ? 'dorfic' : 'aquanet';
            if (next === this.themeId) return;
            this.themeId = next;
            this.applyTheme();
            this.store.saveSettings({ theme: this.themeId });
            this.focusSettingsIndex();
        }

        applyVolumeToMedia() {
            if (this.customVideo) {
                this.customVideo.volume = this.volume;
                this.customVideo.muted = this.isMuted;
            }
            this.showVolumeIcon();
        }

        showVolumeIcon() {
            if (!this.volIcon) return;
            const pct = Math.round(this.volume * 100);
            let name = 'volume-max.png';
            if (this.isMuted || pct === 0) name = 'volume-zero.png';
            else if (pct <= 33) name = 'volume-min.png';
            else if (pct <= 66) name = 'volume-med.png';
            this.volIcon.src = asset(name);
        }

        adjustVolume(delta) {
            if (!this.isPowerOn) return;
            this.isMuted = false;
            this.volume = Math.max(0, Math.min(1, this.volume + delta));
            this.applyVolumeToMedia();
            this.store.saveSettings({ volume: this.volume, muted: this.isMuted });
            this.showVolumeOSD();
        }

        volumeUp() {
            this.adjustVolume(0.05);
        }

        volumeDown() {
            this.adjustVolume(-0.05);
        }

        toggleMute() {
            if (!this.isPowerOn) return;
            this.isMuted = !this.isMuted;
            this.applyVolumeToMedia();
            this.store.saveSettings({ muted: this.isMuted });
            this.showVolumeOSD();
        }

        showVolumeOSD() {
            if (!this.osdVolumeBox) return;
            const pct = Math.round(this.volume * 100);
            if (this.volBarFill) this.volBarFill.style.height = (this.isMuted || pct === 0) ? '0%' : `${pct}%`;
            if (this.volText) {
                this.volText.innerText = (this.isMuted || pct === 0) ? 'MUTE' : `VOL ${pct}%`;
                this.volText.classList.toggle('muted', this.isMuted || pct === 0);
            }
            this.showVolumeIcon();

            this.osdVolumeBox.classList.remove('hidden');
            if (this.volumeTimeout) clearTimeout(this.volumeTimeout);
            this.volumeTimeout = setTimeout(() => {
                this.osdVolumeBox.classList.add('hidden');
            }, 2200);
        }

        saveLastChannel() {
            if (!this.providerReady) return;
            const ch = this.channels[this.currentChannelIndex];
            if (!ch || ch.number === 0) return;
            this.store.saveSettings({
                lastChannelKey: ch.key,
                lastChannelName: ch.name
            });
        }

        /* =================================================================
         * SINTONIA / PLAYER
         * ================================================================= */

        tuneChannelByIndex(index, play = true) {
            if (!this.isPowerOn) return;
            if (!this.channels.length) return;

            if (index < 0) index = this.channels.length - 1;
            if (index >= this.channels.length) index = 0;

            this.prevChannelIndex = this.currentChannelIndex;
            this.currentChannelIndex = index;
            this.bannerChannelKey = this.channels[index] ? this.channels[index].key : null;

            const ch = this.channels[index];
            if (!ch) return;

            this.currentTuneToken = (this.currentTuneToken || 0) + 1;
            if (this.channelLoadTimeout) {
                clearTimeout(this.channelLoadTimeout);
                this.channelLoadTimeout = null;
            }
            this.isChannelInNoSignalState = false;

            if (ch.type === 'static' || ch.number === 0) {
                this.hideLoadingSpinner();
                this.stopVideoElement();
                this.currentMediaMode = 'canvas';
                this.tvCanvas.style.display = 'block';
                this.tvFeed.setChannelType('static');
                if (this.isGuideOpen && this.pipFeed) {
                    this.pipFeed.setChannelType('static');
                    this.pipFeed.setVideoSource(null);
                }
            } else if (ch.streamUrl || ch.liveUrl) {
                this.currentMediaMode = 'tv';
                this.tvCanvas.style.display = 'none';
                // Não desenha vídeo em canvas escondido: economiza CPU no TV Box.
                this.tvFeed.stop();
                this.playIPTVChannel(ch);
                if (this.isGuideOpen && this.pipFeed) {
                    this.pipFeed.setChannelType('iptv');
                    this.pipFeed.setVideoSource(this.customVideo);
                }
            } else {
                this.hideLoadingSpinner();
                this.displayNoSignalContent();
            }

            this.saveLastChannel();
            this.updateBannerForChannel(ch);

            if (!this.isGuideOpen) {
                this.showBanner(4500);
            }

            if (this.isMiniGuideOpen) {
                const idx = this.getVisibleChannels().indexOf(ch);
                if (idx !== -1) this.miniGuideSelectedIndex = idx;
                this.updateMiniGuideHighlight();
            }

            if (this.isGuideOpen) {
                const visible = this.getVisibleChannels();
                const idx = visible.indexOf(ch);
                if (idx !== -1) {
                    this.guideSelectedIndex = idx;
                    this.guideSelectedSlotIndex = 0;
                }
                this.updateEPGSelection();
            }
        }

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
                code: 'SEM SINAL',
                name: `CANAL ${padChannel(parsed)}`,
                title: 'Sinal do Satélite Interrompido',
                timeSlot: window.formatTimeSlot ? window.formatTimeSlot(null, null) : '--:--',
                language: 'Português',
                rating: 'LIVRE',
                category: 'Sem Sinal',
                categoryId: 'static',
                description: 'Canal sem sinal de transmissão ou fora da área de cobertura.',
                schedule: [],
                epg: { hasEpg: false },
                type: 'static'
            };
            this.channels.push(nonExistent);
            this.tuneChannelByIndex(this.channels.length - 1, true);
        }

        getVisibleIndex(channel) {
            return this.getVisibleChannels().indexOf(channel);
        }

        channelUp() {
            const visible = this.getVisibleChannels();
            if (!visible.length) return;
            const current = this.channels[this.currentChannelIndex];
            let idx = visible.indexOf(current);
            idx = idx === -1 ? 0 : (idx + 1) % visible.length;
            const target = visible[idx];
            const allIdx = this.channels.indexOf(target);
            if (allIdx !== -1) this.tuneChannelByIndex(allIdx, true);
        }

        channelDown() {
            const visible = this.getVisibleChannels();
            if (!visible.length) return;
            const current = this.channels[this.currentChannelIndex];
            let idx = visible.indexOf(current);
            idx = idx === -1 ? 0 : (idx - 1 + visible.length) % visible.length;
            const target = visible[idx];
            const allIdx = this.channels.indexOf(target);
            if (allIdx !== -1) this.tuneChannelByIndex(allIdx, true);
        }

        showLoadingSpinner() {
            if (this.channelLoadingSpinner && this.isPowerOn) {
                this.channelLoadingSpinner.classList.remove('hidden');
            }
        }

        hideLoadingSpinner() {
            if (this.channelLoadingSpinner) {
                this.channelLoadingSpinner.classList.add('hidden');
            }
        }

        stopHls() {
            if (this.hls) {
                try { this.hls.destroy(); } catch (e) {}
                this.hls = null;
            }
            this.revokeBridgeManifest();
        }

        /**
         * Provedores Xtream costumam redirecionar o .m3u8 para um IP com token
         * (ex.: http://IP/auth/<token>) e alguns navegadores trocam esse redirect
         * para https, quebrando num certificado inválido. No APK, buscar a
         * playlist pela ponte nativa evita o bloqueio; os segmentos são
         * reescritos com URL absoluta para o player carregar direto.
         */
        rewriteManifestUris(text, base) {
            const absolute = (uri) => {
                try { return new URL(uri, base).href; } catch (e) { return uri; }
            };
            return String(text).split(/\r?\n/).map(line => {
                const trimmed = line.trim();
                if (!trimmed) return line;
                if (trimmed.startsWith('#')) {
                    return line.replace(/URI="([^"]+)"/g, (match, uri) => `URI="${absolute(uri)}"`);
                }
                return absolute(trimmed);
            }).join('\n');
        }

        async resolvePlayerSource(streamUrl) {
            const bridge = window.AquanetHttp;
            if (!bridge || typeof bridge.isNativeAvailable !== 'function' || !bridge.isNativeAvailable()) return streamUrl;
            if (!/\.m3u8(\?|$)/i.test(streamUrl)) return streamUrl;

            const criarManifestBlob = (text, base) => {
                const manifest = this.rewriteManifestUris(text, base);
                this.revokeBridgeManifest();
                this.bridgeManifestUrl = URL.createObjectURL(new Blob([manifest], { type: 'application/vnd.apple.mpegurl' }));
                return this.bridgeManifestUrl;
            };

            try {
                const res = await bridge.request(streamUrl, { timeout: 12000 });
                const body = res && typeof res.text === 'string' ? res.text : '';
                if (res && res.ok && /^#EXTM3U/i.test(body.trim())) {
                    return criarManifestBlob(body, res.url || streamUrl);
                }
            } catch (e) {
                console.warn('[Player] Ponte nativa não leu a playlist HLS:', e && e.message);
            }

            // Fallback para WebViews que conseguem buscar o manifest direto,
            // mesmo quando a ponte nativa falha por causa do certificado do
            // servidor de stream.
            try {
                const res = await fetch(streamUrl, { redirect: 'follow' });
                const body = await res.text();
                if (res.ok && /^#EXTM3U/i.test(body.trim())) {
                    return criarManifestBlob(body, res.url || streamUrl);
                }
            } catch (e) {
                console.warn('[Player] Fallback direto não leu a playlist HLS:', e && e.message);
            }

            return streamUrl;
        }

        revokeBridgeManifest() {
            if (!this.bridgeManifestUrl) return;
            try { URL.revokeObjectURL(this.bridgeManifestUrl); } catch (e) {}
            this.bridgeManifestUrl = null;
        }

        /**
         * Alguns provedores redirecionam o .m3u8 para um IP literal em HTTPS com
         * certificado autoassinado. Navegadores/WebViews que não aceitam esse
         * certificado falham no manifest. Como o mesmo servidor costuma atender
         * em HTTP, essa é a URL de nova tentativa (uma única vez).
         */
        httpFallbackUrl(url) {
            if (!url || !/^https:\/\//i.test(url)) return null;
            try {
                const parsed = new URL(url);
                const host = parsed.hostname.replace(/^\[|\]$/g, '');
                const ehIp = /^\d{1,3}(\.\d{1,3}){3}$/.test(host) || host.includes(':');
                if (!ehIp) return null;
                parsed.protocol = 'http:';
                return parsed.toString();
            } catch (e) {
                return null;
            }
        }

        stopVideoElement() {
            this.stopHls();
            if (!this.customVideo) return;
            this.customVideo.onplaying = null;
            this.customVideo.onerror = null;
            this.customVideo.onwaiting = null;
            this.customVideo.onended = null;
            try {
                this.customVideo.pause();
                this.customVideo.removeAttribute('src');
                this.customVideo.load();
            } catch (e) {}
            this.customVideo.style.display = 'none';
        }

        displayNoSignalContent() {
            if (!this.isPowerOn) return;
            if (this.channelLoadTimeout) {
                clearTimeout(this.channelLoadTimeout);
                this.channelLoadTimeout = null;
            }
            this.hideLoadingSpinner();
            this.stopVideoElement();
            this.currentMediaMode = 'canvas';
            this.tvCanvas.style.display = 'block';
            this.tvFeed.setChannelType('static');
            if (this.isGuideOpen && this.pipFeed) {
                this.pipFeed.setChannelType('static');
                this.pipFeed.setVideoSource(null);
            }
            this.isChannelInNoSignalState = true;
        }

        playIPTVChannel(ch) {
            if (!this.customVideo) return;
            const streamUrl = ch.liveUrl || ch.streamUrl;
            if (!streamUrl) {
                this.displayNoSignalContent();
                return;
            }

            const token = this.currentTuneToken;
            this.showLoadingSpinner();
            this.stopHls();

            this.customVideo.volume = this.volume;
            this.customVideo.muted = this.isMuted;

            if (this.channelLoadTimeout) clearTimeout(this.channelLoadTimeout);
            this.channelLoadTimeout = setTimeout(() => {
                if (this.currentTuneToken !== token) return;
                this.displayNoSignalContent();
            }, 45000);

            const onPlaying = () => {
                if (this.currentTuneToken !== token) return;
                if (this.channelLoadTimeout) {
                    clearTimeout(this.channelLoadTimeout);
                    this.channelLoadTimeout = null;
                }
                this.hideLoadingSpinner();
                this.isChannelInNoSignalState = false;
                this.tvCanvas.style.display = 'none';
                this.customVideo.style.display = 'block';
                if (this.isGuideOpen && this.pipFeed) {
                    this.pipFeed.setChannelType('iptv');
                    this.pipFeed.setVideoSource(this.customVideo);
                }
            };

            this.customVideo.onplaying = onPlaying;
            this.customVideo.onwaiting = () => {
                if (this.currentTuneToken === token && !this.isChannelInNoSignalState) {
                    this.showLoadingSpinner();
                }
            };
            this.customVideo.onerror = () => {
                if (this.currentTuneToken !== token) return;
                this.displayNoSignalContent();
            };

            const startPlayback = (sourceUrl, permitirFallback = true) => {
                if (this.currentTuneToken !== token) return;

                if (window.Hls && window.Hls.isSupported()) {
                    this.hls = new window.Hls({
                        enableWorker: true,
                        lowLatencyMode: true,
                        backBufferLength: 60,
                        manifestLoadingTimeOut: 9000,
                        levelLoadingTimeOut: 9000,
                        fragLoadingTimeOut: 12000
                    });
                    this.hls.loadSource(sourceUrl);
                    this.hls.attachMedia(this.customVideo);
                    this.hls.on(window.Hls.Events.MANIFEST_PARSED, () => {
                        if (this.currentTuneToken !== token) return;
                        this.customVideo.play().catch(() => {});
                    });
                    this.hls.on(window.Hls.Events.ERROR, (event, data) => {
                        if (this.currentTuneToken !== token) return;
                        if (!data || !data.fatal) return;
                        console.warn('[Player] Falha no HLS:', data.type, data.details);

                        // Fallback para APK/IPK e navegadores que não aceitam o
                        // certificado autoassinado do servidor de stream.
                        if (permitirFallback && data.details === window.Hls.ErrorDetails.MANIFEST_LOAD_ERROR) {
                            const retryUrl = this.httpFallbackUrl(data.url || '');
                            if (retryUrl) {
                                let origem = 'servidor do provedor';
                                try { origem = new URL(retryUrl).origin; } catch (e) {}
                                console.warn('[Player] Nova tentativa em HTTP:', origem);
                                this.stopHls();
                                startPlayback(retryUrl, false);
                                return;
                            }
                        }

                        if (data.type === window.Hls.ErrorTypes.MEDIA_ERROR) {
                            try { this.hls.recoverMediaError(); } catch (e) { this.displayNoSignalContent(); }
                        } else {
                            this.displayNoSignalContent();
                        }
                    });
                } else {
                    // Player nativo (LG webOS, Safari): não há hls.js, então o
                    // próprio navegador carrega a playlist. Se o servidor só
                    // responder em HTTP e o navegador recusar o certificado,
                    // refaz a reprodução em HTTP uma única vez.
                    const iniciarNativo = (url, podeFallback) => {
                        if (this.currentTuneToken !== token) return;
                        this.customVideo.onerror = () => {
                            if (this.currentTuneToken !== token) return;
                            if (podeFallback) {
                                const retryUrl = this.httpFallbackUrl(url);
                                if (retryUrl) {
                                    let origem = 'servidor do provedor';
                                    try { origem = new URL(retryUrl).origin; } catch (e) {}
                                    console.warn('[Player] Nova tentativa em HTTP (player nativo):', origem);
                                    try {
                                        this.customVideo.pause();
                                        this.customVideo.removeAttribute('src');
                                        this.customVideo.load();
                                    } catch (e) {}
                                    iniciarNativo(retryUrl, false);
                                    return;
                                }
                            }
                            this.displayNoSignalContent();
                        };
                        this.customVideo.src = url;
                        this.customVideo.play().catch(() => {});
                    };
                    iniciarNativo(sourceUrl, permitirFallback);
                }
            };

            this.resolvePlayerSource(streamUrl)
                .then(startPlayback)
                .catch(() => startPlayback(streamUrl));
        }

        setActiveScreen(name) {
            this.activeScreen = name || 'tv';
            document.body.setAttribute('data-screen', this.activeScreen);
        }

        suspendLivePlayback() {
            if (this.liveSuspended) return;
            this.liveSuspended = true;
            this.currentTuneToken = (this.currentTuneToken || 0) + 1;
            if (this.channelLoadTimeout) {
                clearTimeout(this.channelLoadTimeout);
                this.channelLoadTimeout = null;
            }
            this.stopVideoElement();
            if (this.tvFeed) {
                if (typeof this.tvFeed.stop === 'function') this.tvFeed.stop();
                else this.tvFeed.setActive(false);
            }
            if (this.pipFeed) {
                if (typeof this.pipFeed.stop === 'function') this.pipFeed.stop();
                else this.pipFeed.setActive(false);
            }
            this.hideLoadingSpinner();
            this.hideBanner();
            if (this.tvCanvas) this.tvCanvas.style.display = 'none';
        }

        resumeLivePlayback() {
            if (!this.liveSuspended) return;
            this.liveSuspended = false;
            this.setActiveScreen('tv');
            this.tuneChannelByIndex(this.currentChannelIndex, true);
        }

        stopVodHls() {
            if (this.vodHls) {
                try { this.vodHls.destroy(); } catch (e) {}
                this.vodHls = null;
            }
        }

        stopVodVideo() {
            this.stopVodHls();
            if (!this.vodVideo) return;
            this.vodVideo.onplaying = null;
            this.vodVideo.onerror = null;
            this.vodVideo.onended = null;
            try {
                this.vodVideo.pause();
                this.vodVideo.removeAttribute('src');
                this.vodVideo.load();
            } catch (e) {}
        }

        openVodPlayer(url, title) {
            if (!this.vodVideo || !url) return;
            this.vodPlaying = true;
            this.vodReturnIndex = this.currentChannelIndex;
            this.currentMediaMode = 'vod';
            this.vodPlayerActive = true;
            this.setActiveScreen('vod');
            if (this.vodPlayerScreen) this.vodPlayerScreen.classList.add('active');
            if (this.vodPlayerTitle) this.vodPlayerTitle.innerText = title || 'Reproduzindo';
            this.vodVideo.volume = this.volume;
            this.vodVideo.muted = this.isMuted;
            this.vodVideo.style.display = 'block';
            this.stopVodHls();

            this.vodVideo.onplaying = () => {
                this.updateVodPlayerControls();
            };
            this.vodVideo.onerror = () => {
                const status = document.getElementById('vod-status');
                if (status) status.innerText = 'Não foi possível reproduzir este título.';
                this.closeVodPlayer();
            };
            this.vodVideo.onended = () => {
                this.closeVodPlayer();
            };

            if (url.indexOf('.m3u8') !== -1 && window.Hls && window.Hls.isSupported()) {
                this.vodHls = new window.Hls({ enableWorker: true });
                this.vodHls.loadSource(url);
                this.vodHls.attachMedia(this.vodVideo);
                this.vodHls.on(window.Hls.Events.MANIFEST_PARSED, () => {
                    this.vodVideo.play().catch(() => {});
                });
                this.vodHls.on(window.Hls.Events.ERROR, (event, data) => {
                    if (data && data.fatal) {
                        const status = document.getElementById('vod-status');
                        if (status) status.innerText = 'Não foi possível reproduzir este título.';
                        this.closeVodPlayer();
                    }
                });
            } else {
                this.vodVideo.src = url;
                this.vodVideo.play().catch(() => {});
            }

            this.updateVodPlayerControls();
        }

        closeVodPlayer() {
            this.stopVodVideo();
            this.vodPlaying = false;
            this.vodPlayerActive = false;
            if (this.vodPlayerScreen) this.vodPlayerScreen.classList.remove('active');
            this.setActiveScreen('vod');
            this.updateVodFocus();
        }

        toggleVodPlayback() {
            if (!this.vodVideo) return;
            if (this.vodVideo.paused) {
                this.vodVideo.play().catch(() => {});
            } else {
                this.vodVideo.pause();
            }
            this.updateVodPlayerControls();
        }

        seekVod(delta) {
            if (!this.vodVideo) return;
            try {
                this.vodVideo.currentTime = Math.max(0, this.vodVideo.currentTime + delta);
            } catch (e) {}
        }

        updateVodPlayerControls() {
            const icon = document.getElementById('vod-player-play-icon');
            const label = document.getElementById('vod-player-play-label');
            const paused = !this.vodVideo || this.vodVideo.paused;
            if (icon) {
                const use = icon.querySelector('use');
                if (use) use.setAttribute('href', paused ? '#icon-play' : '#icon-pause');
            }
            if (label) label.innerText = paused ? 'Reproduzir' : 'Pausar';
        }

        togglePlayback() {
            if (this.vodPlayerActive) {
                this.toggleVodPlayback();
                return;
            }
            this.toggleBanner();
        }

        /* =================================================================
         * BANNER OSD
         * ================================================================= */

        showBanner(duration) {
            if (!this.isPowerOn || !this.channelBanner) return;
            this.channelBanner.classList.remove('hidden');
            this.isBannerVisible = true;
            if (this.bannerTimeout) clearTimeout(this.bannerTimeout);
            if (duration > 0) {
                this.bannerTimeout = setTimeout(() => this.hideBanner(), duration);
            }
        }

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
        }

        toggleBanner() {
            if (this.isBannerVisible) {
                this.hideBanner();
            } else {
                const ch = this.channels[this.currentChannelIndex];
                this.bannerChannelKey = ch ? ch.key : null;
                if (ch) this.updateBannerForChannel(ch);
                this.showBanner(5000);
            }
        }

        updateBannerForChannel(channel) {
            if (!channel) {
                const fallback = this.channels[this.currentChannelIndex];
                if (!fallback) return;
                channel = fallback;
            }

            const elNum = document.getElementById('banner-ch-num');
            const elCode = document.getElementById('banner-ch-code');
            const elTitle = document.getElementById('banner-prog-title');
            const elLang = document.getElementById('banner-lang');
            const elTimeslot = document.getElementById('banner-timeslot');
            const elRating = document.getElementById('banner-rating');
            const elFavTag = document.getElementById('banner-favorites-tag');

            if (elNum) elNum.innerText = channel.id || padChannel(channel.number || 0);
            if (elCode) elCode.innerText = channel.name || channel.code || '';
            if (elTitle) elTitle.innerText = channel.title || '';
            if (elLang) elLang.innerText = channel.language || 'Português';
            if (elTimeslot) elTimeslot.innerText = channel.timeSlot || '';
            if (elRating) elRating.innerText = channel.rating || 'LIVRE';

            const logoOrb = document.querySelector('.banner-channel-badge .logo-orb');
            if (logoOrb) {
                const fallbackLogo = '<img src="icons/tv.png" alt="">';
                if (channel.logo) {
                    logoOrb.innerHTML = `<img src="${escapeHtml(channel.logo)}" alt="" data-logo-fallback="1">`;
                    const logoImg = logoOrb.querySelector('img');
                    if (logoImg) {
                        logoImg.onerror = () => { logoOrb.innerHTML = fallbackLogo; };
                    }
                } else {
                    logoOrb.innerHTML = fallbackLogo;
                }
            }

            if (elFavTag) {
                const playlistName = this.getPlaylistName();
                const favorite = channel.number !== 0 && this.store.isFavorite(channel.key);
                const viewingOther = channel !== this.channels[this.currentChannelIndex];
                let text = `Playlist: ${playlistName}${favorite ? ' • Favorito' : ''}`;
                if (viewingOther) text += ' • Pressione OK para assistir';
                elFavTag.innerHTML = `<span>${escapeHtml(text)}</span>`;
            }
        }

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
        }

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

        /* =================================================================
         * GUIA EPG (com virtualização)
         * ================================================================= */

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
        }

        closeGuide() {
            if (!this.isGuideOpen) return;
            if (this.isPlaylistModalOpen) this.closePlaylistModal();
            this.epgGuide.classList.add('hidden');
            this.isGuideOpen = false;
            if (this.pipFeed) this.pipFeed.stop();
            this.setActiveScreen('tv');
            const ch = this.channels[this.currentChannelIndex];
            this.bannerChannelKey = ch ? ch.key : null;
            if (ch) this.updateBannerForChannel(ch);
            this.showBanner(3500);
        }

        toggleGuide() {
            if (this.isGuideOpen) this.closeGuide();
            else this.openGuide();
        }

        buildEPGGrid() {
            const rowsContainer = document.getElementById('epg-rows-list');
            if (!rowsContainer) return;

            this.guideList = this.getVisibleChannels();
            this.renderTimelineHeader();

            rowsContainer.innerHTML = '';

            if (!this.guideList.length) {
                rowsContainer.innerHTML = '<div class="epg-empty-state">Nenhum canal nesta playlist.</div>';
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
        }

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
        }

        computeWindowStart(selected, total, size) {
            let start = Math.max(0, selected - Math.floor(size / 2));
            if (start + size > total) start = Math.max(0, total - size);
            return start;
        }

        renderTimelineHeader() {
            const now = new Date();
            const baseMin = now.getMinutes() < 30 ? 0 : 30;
            const windowStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), baseMin, 0, 0);
            this.guideWindowStartMs = windowStart.getTime();
            this.guideWindowEndMs = this.guideWindowStartMs + 3 * 60 * 60 * 1000;

            const dateHeader = document.getElementById('epg-date-label');
            if (dateHeader) {
                const days = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
                dateHeader.innerText = `${days[now.getDay()]} ${String(now.getDate()).padStart(2, '0')}/${String(now.getMonth() + 1).padStart(2, '0')}`;
            }

            const headerContainer = document.getElementById('epg-timeline-header-track');
            if (!headerContainer) return;
            headerContainer.innerHTML = '';
            for (let i = 0; i < 6; i++) {
                const slotTime = new Date(this.guideWindowStartMs + i * 30 * 60 * 1000);
                const slotDiv = document.createElement('div');
                slotDiv.className = 'epg-time-slot-header';
                slotDiv.id = `epg-time-slot-${i}`;
                slotDiv.innerText = window.formatTime12 ? window.formatTime12(slotTime) : '';
                headerContainer.appendChild(slotDiv);
            }
        }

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
                noInfoBlock.innerHTML = '<span class="epg-no-info-text">sem informações de programação...</span>';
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
                    title: window.stripEmoji(p.title || 'Programa ao Vivo'),
                    description: window.stripEmoji(p.description || ''),
                    rating: 'LIVRE',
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
        }

        ensureGuideWindow() {
            if (this.guideSelectedIndex < this.guideWindowStart ||
                this.guideSelectedIndex >= this.guideWindowStart + GUIDE_WINDOW_SIZE) {
                this.buildEPGGrid();
                return true;
            }
            return false;
        }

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
                if (synopsisEl) synopsisEl.innerText = currentSlot.description || `Transmissão ao vivo do canal ${ch.name}.`;
                if (timeslotEl) timeslotEl.innerText = currentSlot.timeSlot || '--:-- - --:--';
                if (ratingEl) ratingEl.innerText = currentSlot.rating || 'LIVRE';
            } else {
                if (synopsisEl) synopsisEl.innerText = 'Sem informações de programação disponíveis para este canal no momento.';
                if (timeslotEl) timeslotEl.innerText = ch.timeSlot || '--:-- - --:--';
                if (ratingEl) ratingEl.innerText = 'LIVRE';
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
        }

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
        }

        guideMoveVertical(delta) {
            if (!this.guideList.length) return;
            this.guideSelectedIndex = (this.guideSelectedIndex + delta + this.guideList.length) % this.guideList.length;
            this.guideSelectedSlotIndex = 0;
            this.ensureGuideWindow();
            this.updateEPGSelection();
        }

        guideMoveHorizontal(delta) {
            const ch = this.guideList[this.guideSelectedIndex];
            if (!ch) return;
            const row = document.getElementById(`epg-row-${this.guideSelectedIndex}`);
            const blocks = row ? row.querySelectorAll('.epg-program-block') : [];
            const maxSlot = Math.max(0, blocks.length - 1);
            this.guideSelectedSlotIndex = Math.max(0, Math.min(maxSlot, this.guideSelectedSlotIndex + delta));
            this.updateEPGSelection();
        }

        guideSelectCurrent() {
            const ch = this.guideList[this.guideSelectedIndex];
            if (!ch) return;
            const idx = this.channels.indexOf(ch);
            if (idx !== -1) this.tuneChannelByIndex(idx, true);
            this.closeGuide();
        }

        /* =================================================================
         * MINI GUIA (com virtualização)
         * ================================================================= */

        buildMiniGuide() {
            const list = document.getElementById('mini-guide-items');
            if (!list) return;

            const visible = this.getVisibleChannels();
            list.innerHTML = '';

            if (!visible.length) {
                list.innerHTML = '<div class="mini-guide-empty">Nenhum canal nesta playlist.</div>';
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
                        <span class="mini-guide-status-badge">NO AR</span>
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
        }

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
        }

        miniGuideSelectCurrent() {
            const visible = this.getVisibleChannels();
            const ch = visible[this.miniGuideSelectedIndex];
            if (!ch) return;
            const allIdx = this.channels.indexOf(ch);
            if (allIdx !== -1) this.tuneChannelByIndex(allIdx, true);
            this.closeMiniGuide();
        }

        toggleMiniGuide() {
            if (this.isMiniGuideOpen) this.closeMiniGuide();
            else this.openMiniGuide();
        }

        openMiniGuide() {
            this.closeGuide();
            const visible = this.getVisibleChannels();
            const idx = visible.indexOf(this.channels[this.currentChannelIndex]);
            this.miniGuideSelectedIndex = idx === -1 ? 0 : idx;
            this.buildMiniGuide();
            if (this.miniGuide) this.miniGuide.classList.remove('hidden');
            this.isMiniGuideOpen = true;
            this.setActiveScreen('mini-guide');
        }

        closeMiniGuide() {
            if (!this.isMiniGuideOpen) return;
            if (this.miniGuide) this.miniGuide.classList.add('hidden');
            this.isMiniGuideOpen = false;
            this.setActiveScreen('tv');
        }

        /* =================================================================
         * DISCAGEM NUMÉRICA
         * ================================================================= */

        dialDigit(digit) {
            if (!this.isPowerOn) return;
            if (this.dialDigits.length >= 4) this.dialDigits = '';
            this.dialDigits += String(digit);

            if (this.osdDialDigits) this.osdDialDigits.innerText = this.dialDigits;
            if (this.osdDial) this.osdDial.classList.remove('hidden');

            if (this.dialTimeout) clearTimeout(this.dialTimeout);
            this.dialTimeout = setTimeout(() => this.confirmDial(), 1800);
        }

        confirmDial() {
            if (this.dialTimeout) clearTimeout(this.dialTimeout);
            this.dialTimeout = null;

            if (this.dialDigits.length > 0) {
                const num = parseInt(this.dialDigits, 10);
                this.dialDigits = '';
                this.tuneByNumber(num);
            }
            if (this.osdDial) this.osdDial.classList.add('hidden');
        }

        /* =================================================================
         * FAVORITOS E PLAYLISTS
         * ================================================================= */

        toggleFavoriteCurrent() {
            const ch = this.channels[this.currentChannelIndex];
            if (!ch || ch.number === 0 || ch.type === 'static') return;

            this.store.toggleFavorite(ch.key);
            this.invalidateChannelCache();
            this.rebuildPlaylists();

            if (this.isGuideOpen) {
                this.buildEPGGrid();
                this.updateEPGSelection();
            }
            if (this.isMiniGuideOpen) this.buildMiniGuide();

            this.updateBannerForChannel(ch);
        }

        setPlaylist(id, options) {
            const opts = options || {};
            if (!this.playlists.some(p => p.id === id)) return;

            this.playlistId = id;
            this.invalidateChannelCache();
            this.store.saveSettings({ activePlaylistId: id });
            this.updatePlaylistFilterLabel();
            this.renderPlaylistChips();

            const visible = this.getVisibleChannels();
            let target = null;

            if (visible.length) {
                if (id === 'all' && visible.length > 1) {
                    target = visible[1];
                } else {
                    target = visible[0];
                }
            }

            if (!opts.keepCurrent && target) {
                const idx = this.channels.indexOf(target);
                if (idx !== -1) this.tuneChannelByIndex(idx, true);
            }

            if (this.isGuideOpen) {
                this.guideSelectedIndex = 0;
                this.guideSelectedSlotIndex = 0;
                this.buildEPGGrid();
                this.updateEPGSelection();
            }
            if (this.isMiniGuideOpen) this.buildMiniGuide();
        }

        openPlaylistModal() {
            if (!this.isPowerOn || !this.modalPlaylist) return;
            this.closeSettings();
            this.isPlaylistModalOpen = true;
            this.modalSelectedPlaylist = this.playlistId;
            this.renderPlaylistOptions();
            this.modalPlaylist.classList.add('active');
            this.setActiveScreen('playlist');
        }

        closePlaylistModal() {
            if (!this.modalPlaylist) return;
            this.isPlaylistModalOpen = false;
            this.modalPlaylist.classList.remove('active');
            this.setActiveScreen(this.isGuideOpen ? 'guide' : 'tv');
        }

        renderPlaylistOptions() {
            const list = document.getElementById('playlist-options-list');
            if (!list) return;

            list.innerHTML = this.playlists.map(p => {
                const isCurrent = p.id === this.playlistId;
                return `
                    <div class="playlist-card${isCurrent ? ' is-current' : ''}" data-playlist-card="${escapeHtml(p.id)}" tabindex="0">
                        <div class="playlist-flag-bubble">
                            <span class="playlist-flag-icon">${p.id === 'all' ? 'ALL' : (p.id === 'favorites' ? 'FAV' : escapeHtml(String(p.name).slice(0, 3).toUpperCase()))}</span>
                        </div>
                        <div class="playlist-card-content">
                            <div class="playlist-card-title-row">
                                <span class="playlist-title">${escapeHtml(p.name)}</span>
                                <div class="playlist-card-badges">
                                    ${isCurrent ? '<span class="playlist-current-tag">NO AR</span>' : ''}
                                    <span class="playlist-action-badge">${p.count} CANAIS</span>
                                </div>
                            </div>
                            <span class="playlist-desc">${p.id === 'all' ? 'Todos os canais do provedor' : (p.id === 'favorites' ? 'Canais marcados com o botão Amarelo' : 'Categoria fornecida pelo provedor')}</span>
                        </div>
                    </div>
                `;
            }).join('');

            list.querySelectorAll('[data-playlist-card]').forEach(card => {
                card.addEventListener('click', () => {
                    this.modalSelectedPlaylist = card.getAttribute('data-playlist-card');
                    this.updatePlaylistModalUI();
                });
                card.addEventListener('dblclick', () => {
                    this.modalSelectedPlaylist = card.getAttribute('data-playlist-card');
                    this.confirmPlaylistSelection();
                });
            });

            this.updatePlaylistModalUI();
        }

        updatePlaylistModalUI() {
            document.querySelectorAll('[data-playlist-card]').forEach(card => {
                const id = card.getAttribute('data-playlist-card');
                card.classList.toggle('focused', id === this.modalSelectedPlaylist);
            });

            const btn = document.getElementById('btn-confirm-playlist');
            if (btn) {
                const name = this.getPlaylistName(this.modalSelectedPlaylist);
                btn.innerText = this.modalSelectedPlaylist === this.playlistId
                    ? `Permanecer em ${name}`
                    : `Aplicar ${name}`;
            }

            const focused = document.querySelector('[data-playlist-card].focused');
            if (focused) focused.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        }

        movePlaylistModalSelection(delta) {
            const ids = this.playlists.map(p => p.id);
            let idx = ids.indexOf(this.modalSelectedPlaylist);
            if (idx === -1) idx = 0;
            idx = (idx + delta + ids.length) % ids.length;
            this.modalSelectedPlaylist = ids[idx];
            this.updatePlaylistModalUI();
        }

        confirmPlaylistSelection() {
            this.closePlaylistModal();
            this.setPlaylist(this.modalSelectedPlaylist);
        }

        /* =================================================================
         * LEMBRETES DE PROGRAMAÇÃO
         * ================================================================= */

        startReminderLoop() {
            this.store.pruneReminders(Date.now());
            if (this.reminderLoop) clearInterval(this.reminderLoop);
            this.reminderLoop = setInterval(() => this.checkReminders(), 10000);
            this.checkReminders();
        }

        checkReminders() {
            if (this.isReminderOpen) return;
            const now = Date.now();
            const reminders = this.store.getReminders();
            let updated = false;

            for (const reminder of reminders) {
                const start = new Date(reminder.start).getTime();
                if (!Number.isFinite(start)) continue;
                if (reminder.notified) continue;
                if (now >= start && now <= start + 5 * 60 * 1000) {
                    reminder.notified = true;
                    updated = true;
                    this.store.saveReminders(reminders);
                    this.showReminderPopup(reminder);
                    break;
                }
            }

            if (updated) this.renderRemindersList();
        }

        toggleReminderForSelected() {
            const selected = this.getSelectedProgram();
            if (!selected) return;

            const { channel, program } = selected;
            const startMs = new Date(program.start).getTime();
            if (!Number.isFinite(startMs) || startMs < Date.now() - 60 * 1000) return;

            const reminder = {
                channelKey: channel.key,
                channelName: channel.name,
                channelNumber: channel.id,
                title: program.title,
                start: program.start,
                stop: program.stop
            };

            this.store.toggleReminder(reminder);
            this.buildEPGGrid();
            this.updateEPGSelection();
            this.renderRemindersList();
        }

        showReminderPopup(reminder) {
            if (!this.reminderPopup) return;
            this.activeReminder = reminder;
            this.isReminderOpen = true;
            this.reminderFocusIndex = 0;

            const title = document.getElementById('reminder-title');
            const channel = document.getElementById('reminder-channel');
            const time = document.getElementById('reminder-time');

            if (title) title.innerText = reminder.title || 'Programa';
            if (channel) channel.innerText = `${reminder.channelNumber || ''} ${reminder.channelName || ''}`.trim();
            if (time) time.innerText = formatDateFull(reminder.start);

            this.reminderPopup.classList.remove('hidden');
            this.reminderFocusIndex = 0;
            this.applyReminderFocus();
        }

        applyReminderFocus() {
            const watch = document.getElementById('reminder-watch');
            const dismiss = document.getElementById('reminder-dismiss');
            if (watch) watch.classList.toggle('remote-focused', this.reminderFocusIndex === 0);
            if (dismiss) dismiss.classList.toggle('remote-focused', this.reminderFocusIndex === 1);
            const el = this.reminderFocusIndex === 0 ? watch : dismiss;
            if (el && el.focus) el.focus();
        }

        moveReminderFocus(delta) {
            this.reminderFocusIndex = this.reminderFocusIndex === 0 ? 1 : 0;
            this.applyReminderFocus();
        }

        activateReminderFocus() {
            if (this.reminderFocusIndex === 0) this.watchReminder();
            else this.hideReminderPopup();
        }

        hideReminderPopup() {
            if (!this.reminderPopup) return;
            this.reminderPopup.classList.add('hidden');
            this.isReminderOpen = false;
            this.activeReminder = null;
        }

        watchReminder() {
            const reminder = this.activeReminder;
            this.hideReminderPopup();
            if (!reminder) return;
            this.tuneChannelByKey(reminder.channelKey, true);
        }

        tuneChannelByKey(key, play) {
            if (!key) return;
            let ch = this.channels.find(item => item.key === key);
            if (!ch) {
                ch = this.channels.find(item => item.number !== 0 && item.key && item.key.indexOf(key) !== -1);
            }
            if (!ch) return;
            const idx = this.channels.indexOf(ch);
            if (idx !== -1) this.tuneChannelByIndex(idx, play !== false);
        }

        /* =================================================================
         * VOD - FILMES E SÉRIES
         * ================================================================= */

        bindChannelLogoFallback() {
            if (this.logoFallbackBound) return;
            this.logoFallbackBound = true;
            document.addEventListener('error', (e) => {
                const img = e.target;
                if (!img || img.tagName !== 'IMG' || !img.hasAttribute('data-logo-fallback')) return;
                img.removeAttribute('data-logo-fallback');
                img.src = CHANNEL_LOGO_ATTR;
            }, true);
        }

        bindVodModal() {
            if (!this.modalVod) return;

            const closeBtn = document.getElementById('btn-close-vod');
            if (closeBtn) closeBtn.addEventListener('click', () => this.closeVod());

            const closePlayerBtn = document.getElementById('btn-close-vod-player');
            if (closePlayerBtn) closePlayerBtn.addEventListener('click', () => this.closeVodPlayer());

            document.querySelectorAll('[data-vod-player]').forEach(btn => {
                btn.addEventListener('click', () => {
                    const action = btn.getAttribute('data-vod-player');
                    if (action === 'play') this.toggleVodPlayback();
                    else if (action === 'rewind') this.seekVod(-10);
                    else if (action === 'forward') this.seekVod(10);
                    else if (action === 'back') this.closeVodPlayer();
                });
            });

            document.querySelectorAll('.vod-tab-btn').forEach(btn => {
                btn.addEventListener('click', () => this.setVodTab(btn.getAttribute('data-vod-tab')));
            });

            const searchInput = document.getElementById('vod-search-input');
            if (searchInput) {
                searchInput.addEventListener('input', () => {
                    const wrap = document.getElementById('vod-search');
                    if (wrap) wrap.classList.toggle('has-query', Boolean(searchInput.value.trim()));
                    this.vodSearch = searchInput.value;
                    this.vodSearchError = '';
                    this.vodPage = 0;
                    this.vodFocusIndex = 0;
                    clearTimeout(this.vodSearchTimer);
                    this.vodSearchTimer = setTimeout(() => {
                        this.applyVodSearch();
                        this.ensureVodSearchIndex();
                    }, 200);
                });
                searchInput.addEventListener('keydown', (e) => {
                    if (e.key === 'Escape') {
                        e.preventDefault();
                        this.clearVodSearch();
                        searchInput.blur();
                    }
                });
            }

            const searchClear = document.getElementById('vod-search-clear');
            if (searchClear) {
                searchClear.addEventListener('click', () => {
                    this.clearVodSearch();
                    if (searchInput) searchInput.focus();
                });
            }

            const grid = document.getElementById('vod-grid');
            if (grid) {
                grid.addEventListener('error', (e) => {
                    const img = e.target;
                    if (img && img.tagName === 'IMG' && img.classList.contains('vod-poster')) {
                        const fallback = document.createElement('div');
                        fallback.className = 'vod-poster-fallback';
                        fallback.innerText = 'SEM POSTER';
                        if (img.parentNode) img.parentNode.replaceChild(fallback, img);
                    }
                }, true);

                grid.addEventListener('click', (e) => {
                    const card = e.target.closest('[data-vod-movie]');
                    if (card) {
                        this.openVodItem('movie', Number(card.getAttribute('data-vod-movie')));
                        return;
                    }
                    const series = e.target.closest('[data-vod-series]');
                    if (series) {
                        this.openVodItem('series', Number(series.getAttribute('data-vod-series')));
                        return;
                    }
                    const episode = e.target.closest('[data-vod-episode]');
                    if (episode) {
                        this.openVodItem('episode', Number(episode.getAttribute('data-vod-episode')));
                    }
                });
            }

            const cats = document.getElementById('vod-categories');
            if (cats) {
                cats.addEventListener('click', (e) => {
                    const btn = e.target.closest('[data-vod-category]');
                    if (!btn) return;
                    this.selectVodCategory(btn.getAttribute('data-vod-category'));
                });
            }

            const pageNav = document.getElementById('vod-page-nav');
            if (pageNav) {
                pageNav.addEventListener('click', (e) => {
                    const btn = e.target.closest('[data-vod-page]');
                    if (!btn || btn.disabled) return;
                    this.changeVodPage(btn.getAttribute('data-vod-page') === 'next' ? 1 : -1);
                });
            }
        }

        openVod() {
            if (!this.isPowerOn || !this.modalVod) return;
            this.closeGuide();
            this.closeMiniGuide();
            this.closeSettings();
            this.hideBanner();
            this.suspendLivePlayback();

            this.isVodOpen = true;
            this.vodView = 'list';
            this.vodFocusArea = 'categories';
            this.vodFocusIndex = 0;
            this.vodPage = 0;
            this.clearVodSearch(true);
            this.modalVod.classList.add('active');
            this.setActiveScreen('vod');
            this.setVodTab(this.vodTab);

            const providerType = this.providerData ? this.providerData.providerType : null;
            if (providerType === 'xtream' && !this.vodCatsLoaded && !this.vodCatsLoading) {
                this.loadVodCategories();
            }
        }

        closeVod(options) {
            if (!this.modalVod) return;
            this.closeVodPlayer();
            this.modalVod.classList.remove('active');
            this.isVodOpen = false;
            this.vodView = 'list';
            this.vodSeries = null;
            this.vodEpisodes = [];
            if (!(options && options.keepLiveSuspended)) {
                this.resumeLivePlayback();
            }
        }

        setVodTab(tab) {
            const nextTab = tab === 'series' ? 'series' : 'movie';
            if (nextTab !== this.vodTab) this.clearVodSearch(true);
            this.vodTab = nextTab;
            this.vodCategoryId = this.firstVodCategoryId(this.vodTab);
            this.vodView = 'list';
            this.vodFocusArea = 'categories';
            this.vodFocusIndex = 0;
            this.vodPage = 0;
            document.querySelectorAll('.vod-tab-btn').forEach(btn => {
                btn.classList.toggle('active', btn.getAttribute('data-vod-tab') === this.vodTab);
            });
            this.renderVod();
            this.ensureVodCategoryLoaded();
            this.loadVodCategoryCounts();
        }

        firstVodCategoryId(tab) {
            const cats = tab === 'series' ? (this.vod.seriesCats || []) : (this.vod.movieCats || []);
            const first = cats[0];
            return first ? String(first.category_id) : null;
        }

        getVodCategories() {
            return this.vodTab === 'movie' ? (this.vod.movieCats || []) : (this.vod.seriesCats || []);
        }

        getVodCategoryMap() {
            if (!this.vod.items) this.vod.items = { movie: {}, series: {} };
            if (!this.vod.items[this.vodTab]) this.vod.items[this.vodTab] = {};
            return this.vod.items[this.vodTab];
        }

        getVodAllItems() {
            const map = this.getVodCategoryMap();
            return map[String(this.vodCategoryId)] || [];
        }

        getVodCategoryCounts() {
            if (!this.vod.categoryCounts) this.vod.categoryCounts = { movie: null, series: null };
            return this.vod.categoryCounts;
        }

        getVodCategoryCount(catId) {
            const id = String(catId);
            const map = this.getVodCategoryMap();
            if (Array.isArray(map[id])) return map[id].length;
            const counts = this.getVodCategoryCounts()[this.vodTab];
            if (counts && Object.prototype.hasOwnProperty.call(counts, id)) return counts[id];
            return null;
        }

        async loadVodCategoryCounts() {
            const providerType = this.providerData ? this.providerData.providerType : null;
            if (providerType !== 'xtream' || !this.vodCatsLoaded) return;

            const tab = this.vodTab;
            const counts = this.getVodCategoryCounts();
            if (counts[tab] || this.vodCountsLoading === tab) return;

            const cfg = this.providerData ? this.providerData.config : null;
            if (!cfg) return;

            this.vodCountsLoading = tab;
            const vodRef = this.vod;

            try {
                // Uma única consulta sem filtro de categoria traz o catálogo
                // inteiro; guardamos apenas o total por categoria (não os itens)
                // para exibir o indicador sem pesar na memória.
                const items = tab === 'movie'
                    ? await window.XtreamCodesClient.getVodStreams(cfg.server, cfg.username, cfg.password)
                    : await window.XtreamCodesClient.getSeries(cfg.server, cfg.username, cfg.password);
                if (this.vod !== vodRef) return;
                const totals = {};
                (Array.isArray(items) ? items : []).forEach(item => {
                    const id = item && item.category_id !== undefined && item.category_id !== null
                        ? String(item.category_id)
                        : '';
                    if (!id) return;
                    totals[id] = (totals[id] || 0) + 1;
                });
                counts[tab] = totals;
            } catch (e) {
                // Se o provedor falhar, as categorias ficam apenas sem o número.
            }

            if (this.vodCountsLoading === tab) this.vodCountsLoading = null;
            if (this.vod === vodRef && this.vodTab === tab) this.renderVod();
        }

        getVodDisplayItems() {
            if (String(this.vodSearch || '').trim()) return this.vodSearchResults || [];
            return this.getVodAllItems();
        }

        getVodPageCount() {
            const total = this.getVodDisplayItems().length;
            return Math.max(1, Math.ceil(total / this.vodPageSize));
        }

        getVodItems() {
            const all = this.getVodDisplayItems();
            const start = this.vodPage * this.vodPageSize;
            return all.slice(start, start + this.vodPageSize);
        }

        getVodGridColumns() {
            const grid = document.getElementById('vod-grid');
            if (grid) {
                const template = getComputedStyle(grid).gridTemplateColumns;
                const cols = template && template !== 'none' ? template.split(' ').filter(Boolean).length : 0;
                if (cols > 0) return cols;
            }
            return 6;
        }

        normalizeSearchText(value) {
            return String(value === undefined || value === null ? '' : value)
                .toLowerCase()
                .normalize('NFD')
                .replace(/[\u0300-\u036f]/g, '');
        }

        getVodSearchIndexItems() {
            if (!this.vod.searchIndex) this.vod.searchIndex = { movie: null, series: null };
            const bucket = this.vod.searchIndex[this.vodTab];
            return Array.isArray(bucket) ? bucket : [];
        }

        applyVodSearch() {
            const query = this.normalizeSearchText(this.vodSearch).trim();
            if (!query) {
                this.vodSearchResults = [];
                this.vodPage = 0;
                this.renderVod();
                return;
            }
            this.vodSearchResults = this.getVodSearchIndexItems().filter(item => {
                if (!item) return false;
                return this.normalizeSearchText(item.name || item.title || '').includes(query);
            });
            this.vodPage = 0;
            this.vodFocusIndex = 0;
            this.vodFocusArea = 'grid';
            this.renderVod();
        }

        clearVodSearch(silent) {
            const hadSearch = Boolean(String(this.vodSearch || '').trim());
            this.vodSearch = '';
            this.vodSearchResults = [];
            this.vodSearchError = '';
            this.vodPage = 0;
            const input = document.getElementById('vod-search-input');
            if (input) input.value = '';
            const wrap = document.getElementById('vod-search');
            if (wrap) wrap.classList.remove('has-query');
            if (!silent && hadSearch) this.renderVod();
        }

        async ensureVodSearchIndex() {
            const providerType = this.providerData ? this.providerData.providerType : null;
            if (providerType !== 'xtream') return;

            if (!this.vod.searchIndex) this.vod.searchIndex = { movie: null, series: null };
            const tab = this.vodTab;
            if (Array.isArray(this.vod.searchIndex[tab])) {
                this.applyVodSearch();
                return;
            }
            if (this.vodSearchLoading === tab) return;

            const cfg = this.providerData ? this.providerData.config : null;
            if (!cfg) return;

            this.vodSearchLoading = tab;
            this.vodSearchError = '';
            this.renderVod();

            try {
                // Um único pedido por aba: o catálogo completo é guardado em
                // memória e a pesquisa acontece localmente, sem sobrecarregar
                // o provedor a cada tecla digitada.
                const items = tab === 'movie'
                    ? await window.XtreamCodesClient.getVodStreams(cfg.server, cfg.username, cfg.password)
                    : await window.XtreamCodesClient.getSeries(cfg.server, cfg.username, cfg.password);
                this.vod.searchIndex[tab] = Array.isArray(items) ? items : [];
            } catch (e) {
                this.vodSearchError = e.message || 'Falha ao carregar o catálogo para a pesquisa.';
            }

            if (this.vodSearchLoading === tab) this.vodSearchLoading = null;
            if (this.vodTab === tab) this.applyVodSearch();
        }

        async loadVodCategories() {
            const cfg = this.providerData ? this.providerData.config : null;
            if (!cfg) return;

            const token = ++this.vodLoadToken;
            this.vodCatsLoading = true;
            this.vodCatsError = '';
            this.renderVod();

            try {
                // Apenas as categorias (leve). Os itens de cada categoria são
                // carregados sob demanda, evitando baixar milhares de filmes.
                const [movieCats, seriesCats] = await Promise.all([
                    window.XtreamCodesClient.getVodCategories(cfg.server, cfg.username, cfg.password),
                    window.XtreamCodesClient.getSeriesCategories(cfg.server, cfg.username, cfg.password)
                ]);
                if (token !== this.vodLoadToken) return;
                this.vod.movieCats = movieCats;
                this.vod.seriesCats = seriesCats;
                this.vod.items = { movie: {}, series: {} };
                this.vodCatsLoaded = true;
                this.vodCategoryId = this.firstVodCategoryId(this.vodTab);
                this.vodPage = 0;
                this.vodFocusIndex = 0;
            } catch (e) {
                if (token !== this.vodLoadToken) return;
                this.vodCatsError = e.message || 'Falha ao carregar as categorias do provedor.';
            }

            this.vodCatsLoading = false;
            this.renderVod();
            if (this.vodCatsLoaded) this.ensureVodCategoryLoaded();
            if (this.vodCatsLoaded) this.loadVodCategoryCounts();
        }

        async ensureVodCategoryLoaded() {
            const providerType = this.providerData ? this.providerData.providerType : null;
            if (providerType !== 'xtream' || !this.vodCatsLoaded) return;

            const tab = this.vodTab;
            const catId = String(this.vodCategoryId || '');
            if (!catId) return;

            const map = this.getVodCategoryMap();
            if (map[catId]) return;

            const key = `${tab}:${catId}`;
            if (this.vodLoadingCat === key) return;

            const cfg = this.providerData ? this.providerData.config : null;
            if (!cfg) return;

            const token = ++this.vodLoadToken;
            this.vodLoadingCat = key;
            this.vodItemsError = '';
            this.vodPage = 0;
            this.vodFocusIndex = 0;
            this.renderVod();

            try {
                let items;
                if (tab === 'movie') {
                    items = await window.XtreamCodesClient.getVodStreams(cfg.server, cfg.username, cfg.password, catId);
                } else {
                    items = await window.XtreamCodesClient.getSeries(cfg.server, cfg.username, cfg.password, catId);
                }
                if (token !== this.vodLoadToken) return;
                map[catId] = Array.isArray(items) ? items : [];
            } catch (e) {
                if (token !== this.vodLoadToken) return;
                this.vodItemsError = e.message || 'Falha ao carregar os itens desta categoria.';
            }

            this.vodLoadingCat = null;
            this.renderVod();
        }

        selectVodCategory(catId) {
            this.clearVodSearch(true);
            this.vodCategoryId = String(catId);
            this.vodView = 'list';
            this.vodFocusArea = 'grid';
            this.vodFocusIndex = 0;
            this.vodPage = 0;
            this.renderVod();
            this.ensureVodCategoryLoaded();
        }

        changeVodPage(delta) {
            const count = this.getVodPageCount();
            if (count <= 1) return;
            this.vodPage = Math.min(count - 1, Math.max(0, this.vodPage + delta));
            this.vodFocusArea = 'grid';
            this.vodFocusIndex = 0;
            this.renderVod();
        }

        renderVod() {
            const status = document.getElementById('vod-status');
            const grid = document.getElementById('vod-grid');
            const catsEl = document.getElementById('vod-categories');
            const navEl = document.getElementById('vod-page-nav');
            if (!status || !grid || !catsEl) return;

            document.querySelectorAll('.vod-tab-btn').forEach(btn => {
                btn.classList.toggle('active', btn.getAttribute('data-vod-tab') === this.vodTab);
            });

            if (this.vodView === 'episodes') {
                if (navEl) navEl.innerHTML = '';
                this.renderVodEpisodes(status, grid);
                return;
            }

            const providerType = this.providerData ? this.providerData.providerType : null;

            if (providerType !== 'xtream') {
                catsEl.innerHTML = '';
                grid.innerHTML = '';
                if (navEl) navEl.innerHTML = '';
                status.innerText = 'O provedor atual não informa catálogo de filmes e séries. Use uma conta Xtream Codes para ver o catálogo VOD.';
                return;
            }

            if (this.vodCatsLoading) {
                catsEl.innerHTML = '';
                grid.innerHTML = '';
                if (navEl) navEl.innerHTML = '';
                status.innerText = 'Carregando categorias do provedor...';
                return;
            }

            if (this.vodCatsError) {
                catsEl.innerHTML = '';
                grid.innerHTML = '';
                if (navEl) navEl.innerHTML = '';
                status.innerText = `Erro ao carregar categorias: ${this.vodCatsError}`;
                return;
            }

            if (!this.vodCatsLoaded) {
                catsEl.innerHTML = '';
                grid.innerHTML = '';
                if (navEl) navEl.innerHTML = '';
                status.innerText = 'Abra o catálogo novamente para carregar as categorias.';
                return;
            }

            const categories = this.getVodCategories();
            if (!categories.length) {
                catsEl.innerHTML = '';
                grid.innerHTML = '';
                if (navEl) navEl.innerHTML = '';
                status.innerText = 'O provedor não retornou categorias de filmes/séries.';
                return;
            }

            if (!this.vodCategoryId || !categories.some(c => String(c.category_id) === String(this.vodCategoryId))) {
                this.vodCategoryId = this.firstVodCategoryId(this.vodTab);
            }

            catsEl.innerHTML = categories.map((cat, idx) => {
                const id = String(cat.category_id);
                const active = id === String(this.vodCategoryId) ? ' active' : '';
                const focused = this.vodFocusArea === 'categories' && idx === this.vodFocusIndex ? ' focused' : '';
                const count = this.getVodCategoryCount(id);
                const countHtml = count === null ? '' : `<span class="vod-category-count">${count}</span>`;
                return `<button type="button" class="vod-category-btn${active}${focused}" data-vod-category="${escapeHtml(id)}"><span class="vod-category-label">${escapeHtml(window.stripEmoji(cat.category_name))}</span>${countHtml}</button>`;
            }).join('');

            const isMovie = this.vodTab === 'movie';
            const all = this.getVodAllItems();
            const loadingCurrent = this.vodLoadingCat === `${this.vodTab}:${String(this.vodCategoryId)}`;

            const query = String(this.vodSearch || '').trim();
            if (query) {
                this.renderVodSearchResults(status, grid, navEl, isMovie);
                return;
            }

            if (loadingCurrent) {
                grid.innerHTML = '';
                if (navEl) navEl.innerHTML = '';
                status.innerText = 'Carregando itens desta categoria...';
                return;
            }

            if (this.vodItemsError) {
                grid.innerHTML = '';
                if (navEl) navEl.innerHTML = '';
                status.innerText = `Erro ao carregar categoria: ${this.vodItemsError}`;
                return;
            }

            if (!all.length) {
                grid.innerHTML = '';
                if (navEl) navEl.innerHTML = '';
                status.innerText = isMovie ? 'Nenhum filme nesta categoria.' : 'Nenhuma série nesta categoria.';
                return;
            }

            const pageCount = this.getVodPageCount();
            if (this.vodPage >= pageCount) this.vodPage = pageCount - 1;
            if (this.vodPage < 0) this.vodPage = 0;

            const items = this.getVodItems();
            if (this.vodFocusArea === 'grid' && this.vodFocusIndex >= items.length) {
                this.vodFocusIndex = Math.max(0, items.length - 1);
            }
            if (this.vodFocusArea === 'categories' && this.vodFocusIndex >= categories.length) {
                this.vodFocusIndex = Math.max(0, categories.length - 1);
            }
            status.innerText = `${all.length} ${isMovie ? 'filmes' : 'séries'} • Página ${this.vodPage + 1} de ${pageCount}` +
                (pageCount > 1 ? ' • use CH+ / CH- para trocar de página' : '');

                        grid.innerHTML = items.map((item, idx) => this.buildVodCardHtml(item, idx, isMovie)).join('');

            if (navEl) {
                if (pageCount > 1) {
                    navEl.innerHTML = `
                        <button type="button" class="vod-page-btn" data-vod-page="prev" ${this.vodPage === 0 ? 'disabled' : ''}>◀ Anterior</button>
                        <span class="vod-page-label">Página ${this.vodPage + 1} / ${pageCount}</span>
                        <button type="button" class="vod-page-btn" data-vod-page="next" ${this.vodPage === pageCount - 1 ? 'disabled' : ''}>Próxima ▶</button>
                    `;
                } else {
                    navEl.innerHTML = '';
                }
            }

            this.updateVodFocus();
        }

        buildVodCardHtml(item, idx, isMovie) {
            const focused = this.vodFocusArea === 'grid' && idx === this.vodFocusIndex ? ' focused' : '';
            const title = window.stripEmoji(item.name || item.title || 'Sem título');
            const poster = isMovie ? (item.stream_icon || '') : (item.cover || '');
            const posterHtml = poster
                ? `<img src="${escapeHtml(poster)}" alt="" class="vod-poster" loading="lazy" decoding="async">`
                : '<div class="vod-poster-fallback">SEM POSTER</div>';
            const meta = isMovie
                ? (item.rating && Number(item.rating) > 0 ? `Nota ${item.rating}` : '')
                : (item.releaseDate ? String(item.releaseDate).slice(0, 4) : '');
            return `
                    <button type="button" class="vod-card${focused}" ${isMovie ? `data-vod-movie="${idx}"` : `data-vod-series="${idx}"`}>
                        ${posterHtml}
                        <div class="vod-card-title">${escapeHtml(title)}</div>
                        ${meta ? `<div class="vod-card-meta">${escapeHtml(meta)}</div>` : ''}
                    </button>
                `;
        }

        renderVodSearchResults(status, grid, navEl, isMovie) {
            const query = String(this.vodSearch || '').trim();

            if (this.vodSearchLoading === this.vodTab) {
                grid.innerHTML = '';
                if (navEl) navEl.innerHTML = '';
                status.innerText = 'Carregando catálogo do provedor para a pesquisa...';
                return;
            }

            if (this.vodSearchError) {
                grid.innerHTML = '';
                if (navEl) navEl.innerHTML = '';
                status.innerText = `Erro na pesquisa: ${this.vodSearchError}`;
                return;
            }

            if (!Array.isArray(this.getVodSearchIndexItems()) || !this.getVodSearchIndexItems().length) {
                grid.innerHTML = '';
                if (navEl) navEl.innerHTML = '';
                status.innerText = 'Carregando catálogo do provedor para a pesquisa...';
                return;
            }

            const results = this.vodSearchResults || [];
            if (!results.length) {
                grid.innerHTML = '';
                if (navEl) navEl.innerHTML = '';
                status.innerText = `Nenhum ${isMovie ? 'filme' : 'série'} encontrado para "${query}".`;
                return;
            }

            const pageCount = this.getVodPageCount();
            if (this.vodPage >= pageCount) this.vodPage = pageCount - 1;
            if (this.vodPage < 0) this.vodPage = 0;

            const items = this.getVodItems();
            if (this.vodFocusArea === 'grid' && this.vodFocusIndex >= items.length) {
                this.vodFocusIndex = Math.max(0, items.length - 1);
            }

            const foundLabel = results.length === 1
                ? (isMovie ? 'filme encontrado' : 'série encontrada')
                : (isMovie ? 'filmes encontrados' : 'séries encontradas');
            status.innerText = `${results.length} ${foundLabel} • Página ${this.vodPage + 1} de ${pageCount}` +
                (pageCount > 1 ? ' • use CH+ / CH- para trocar de página' : '');

            grid.innerHTML = items.map((item, idx) => this.buildVodCardHtml(item, idx, isMovie)).join('');

            if (navEl) {
                if (pageCount > 1) {
                    navEl.innerHTML = `
                        <button type="button" class="vod-page-btn" data-vod-page="prev" ${this.vodPage === 0 ? 'disabled' : ''}>◀ Anterior</button>
                        <span class="vod-page-label">Página ${this.vodPage + 1} / ${pageCount}</span>
                        <button type="button" class="vod-page-btn" data-vod-page="next" ${this.vodPage === pageCount - 1 ? 'disabled' : ''}>Próxima ▶</button>
                    `;
                } else {
                    navEl.innerHTML = '';
                }
            }

            this.updateVodFocus();
        }

        renderVodEpisodes(status, grid) {
            const catsEl = document.getElementById('vod-categories');
            if (catsEl) {
                catsEl.innerHTML = '<button type="button" class="vod-category-btn active" data-vod-series-back="1">Voltar às séries</button>';
                const back = catsEl.querySelector('[data-vod-series-back]');
                if (back) {
                    back.addEventListener('click', () => {
                        this.vodView = 'list';
                        this.renderVod();
                    });
                }
            }

            const series = this.vodSeries;
            status.innerText = series ? `${window.stripEmoji(series.name || 'Série')} - selecione um episódio` : 'Série';

            if (this.vodEpisodesLoading) {
                grid.innerHTML = '';
                status.innerText = 'Carregando episódios...';
                return;
            }

            if (!this.vodEpisodes.length) {
                grid.innerHTML = '';
                status.innerText = 'Nenhum episódio disponível para esta série.';
                return;
            }

            grid.innerHTML = this.vodEpisodes.map((ep, idx) => {
                const focused = this.vodFocusArea === 'grid' && idx === this.vodFocusIndex ? ' focused' : '';
                return `
                    <button type="button" class="vod-episode-btn${focused}" data-vod-episode="${idx}">
                        <span class="vod-episode-num">T${ep.season}E${ep.number}</span>
                        <span>${escapeHtml(window.stripEmoji(ep.title || 'Episódio'))}</span>
                    </button>
                `;
            }).join('');

            this.updateVodFocus();
        }

        updateVodFocus() {
            if (!this.isVodOpen) return;

            if (this.vodView === 'episodes') {
                const buttons = Array.from(document.querySelectorAll('[data-vod-episode]'));
                buttons.forEach((btn, idx) => btn.classList.toggle('focused', this.vodFocusArea === 'grid' && idx === this.vodFocusIndex));
                const target = buttons[this.vodFocusIndex];
                if (target) target.scrollIntoView({ block: 'nearest' });
                return;
            }

            const cats = Array.from(document.querySelectorAll('[data-vod-category]'));
            cats.forEach((btn, idx) => btn.classList.toggle('focused', this.vodFocusArea === 'categories' && idx === this.vodFocusIndex));
            if (this.vodFocusArea === 'categories' && cats[this.vodFocusIndex]) {
                cats[this.vodFocusIndex].scrollIntoView({ block: 'nearest' });
            }

            const cards = Array.from(document.querySelectorAll('.vod-card'));
            cards.forEach((btn, idx) => btn.classList.toggle('focused', this.vodFocusArea === 'grid' && idx === this.vodFocusIndex));
            if (this.vodFocusArea === 'grid' && cards[this.vodFocusIndex]) {
                cards[this.vodFocusIndex].scrollIntoView({ block: 'nearest' });
            }
        }

        handleVodAction(action) {
            if (this.vodPlayerActive) {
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

            const items = this.getVodItems();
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
                    this.vodFocusIndex = Math.min(this.getVodCategories().length - 1, this.vodFocusIndex + 1);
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
                        const cats = this.getVodCategories();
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
                    const cats = this.getVodCategories();
                    const cat = cats[this.vodFocusIndex];
                    if (cat) this.selectVodCategory(cat.category_id);
                } else {
                    this.openVodItem(this.vodTab, this.vodFocusIndex);
                }
            }
        }

        openVodItem(type, index) {
            if (type === 'movie') {
                const movie = this.getVodItems()[index];
                if (!movie) return;
                const cfg = this.providerData ? this.providerData.config : null;
                if (!cfg) return;
                const url = window.XtreamCodesClient.buildVodUrl(
                    cfg.server, cfg.username, cfg.password,
                    movie.stream_id, movie.container_extension || 'mp4'
                );
                this.openVodPlayer(url, window.stripEmoji(movie.name || 'Filme'));
                this.store.saveVodResume(`movie:${movie.stream_id}`, 0);
                return;
            }

            if (type === 'series') {
                const series = this.getVodItems()[index];
                if (!series) return;
                this.openSeries(series);
                return;
            }

            if (type === 'episode') {
                const ep = this.vodEpisodes[index];
                if (!ep) return;
                const cfg = this.providerData ? this.providerData.config : null;
                if (!cfg) return;
                const url = window.XtreamCodesClient.buildSeriesUrl(
                    cfg.server, cfg.username, cfg.password,
                    ep.id, ep.container || 'mp4'
                );
                const title = `${this.vodSeries ? this.vodSeries.name : 'Série'} - T${ep.season}E${ep.number}`;
                this.openVodPlayer(url, title);
            }
        }

        async openSeries(series) {
            this.vodSeries = series;
            this.vodView = 'episodes';
            this.vodEpisodes = [];
            this.vodEpisodesLoading = true;
            this.vodFocusArea = 'grid';
            this.vodFocusIndex = 0;
            this.renderVod();

            const cfg = this.providerData ? this.providerData.config : null;
            if (!cfg) return;

            try {
                const info = await window.XtreamCodesClient.getSeriesInfo(cfg.server, cfg.username, cfg.password, series.series_id);
                const episodes = [];
                if (info && Array.isArray(info.seasons) && info.seasons.length) {
                    info.seasons.forEach(season => {
                        (season.episodes || []).forEach(ep => {
                            episodes.push({
                                id: ep.id,
                                title: ep.title || `Episódio ${ep.episode_num || ''}`,
                                number: ep.episode_num || episodes.length + 1,
                                season: season.season_number || 1,
                                container: ep.container_extension || 'mp4'
                            });
                        });
                    });
                } else if (info && info.episodes && typeof info.episodes === 'object') {
                    Object.keys(info.episodes).forEach(key => {
                        (info.episodes[key] || []).forEach(ep => {
                            episodes.push({
                                id: ep.id,
                                title: ep.title || `Episódio ${ep.episode_num || ''}`,
                                number: ep.episode_num || episodes.length + 1,
                                season: Number(ep.season) || Number(key) || 1,
                                container: ep.container_extension || 'mp4'
                            });
                        });
                    });
                }
                this.vodEpisodes = episodes;
            } catch (e) {
                console.warn('[VOD] Falha ao carregar episódios:', e);
            }

            this.vodEpisodesLoading = false;
            this.renderVod();
        }

        /* =================================================================
         * CONFIGURAÇÕES
         * ================================================================= */

        bindSettingsModal() {
            if (!this.modalSettings) return;

            const closeBtn = document.getElementById('btn-close-settings');
            if (closeBtn) closeBtn.addEventListener('click', () => this.closeSettings());

            document.querySelectorAll('.settings-tab-btn').forEach(btn => {
                btn.addEventListener('click', () => this.setSettingsTab(btn.getAttribute('data-settings-tab')));
            });

            const addAccount = document.getElementById('btn-settings-add-account');
            if (addAccount) {
                addAccount.addEventListener('click', () => {
                    this.closeSettings();
                    this.openLoginModal();
                });
            }

            const logout = document.getElementById('btn-settings-logout');
            if (logout) logout.addEventListener('click', () => this.handleLogout());

            document.querySelectorAll('#settings-filter-grid [data-video-filter]').forEach(btn => {
                btn.addEventListener('click', () => this.setVideoFilter(btn.getAttribute('data-video-filter')));
            });

            document.querySelectorAll('#settings-effect-grid [data-screen-effect]').forEach(btn => {
                btn.addEventListener('click', () => this.toggleScreenEffect(btn.getAttribute('data-screen-effect')));
            });

            document.querySelectorAll('#theme-grid [data-theme-choice]').forEach(card => {
                card.addEventListener('click', () => this.setTheme(card.getAttribute('data-theme-choice')));
            });

            const test = document.getElementById('btn-remote-test');
            if (test) test.addEventListener('click', () => this.startRemoteTest());

            const reset = document.getElementById('btn-remote-reset');
            if (reset) reset.addEventListener('click', () => this.resetRemoteMap());

            const detect = document.getElementById('btn-remote-detect');
            if (detect) detect.addEventListener('click', () => this.startRemoteDetection());

            const detectCancel = document.getElementById('btn-remote-detect-cancel');
            if (detectCancel) detectCancel.addEventListener('click', () => this.cancelRemoteDetection());

            const detectYes = document.getElementById('btn-remote-detect-yes');
            if (detectYes) detectYes.addEventListener('click', () => this.answerDetect('yes'));

            const detectNo = document.getElementById('btn-remote-detect-no');
            if (detectNo) detectNo.addEventListener('click', () => this.answerDetect('no'));

            const detectSkip = document.getElementById('btn-remote-detect-skip');
            if (detectSkip) detectSkip.addEventListener('click', () => this.answerDetect('unknown'));

            const detectApply = document.getElementById('btn-remote-detect-apply');
            if (detectApply) detectApply.addEventListener('click', () => this.applyDetectedProfile());

            const detectKeep = document.getElementById('btn-remote-detect-keep');
            if (detectKeep) detectKeep.addEventListener('click', () => this.cancelRemoteDetection());

            const clear = document.getElementById('btn-clear-reminders');
            if (clear) {
                clear.addEventListener('click', () => {
                    this.store.saveReminders([]);
                    this.renderRemindersList();
                    if (this.isGuideOpen) {
                        this.buildEPGGrid();
                        this.updateEPGSelection();
                    }
                });
            }
        }

        openSettings(tab) {
            if (!this.modalSettings) return;
            this.closeGuide();
            this.closeMiniGuide();
            this.closeVod({ keepLiveSuspended: true });
            this.hideBanner();
            this.isSettingsOpen = true;
            this.setActiveScreen('settings');
            this.modalSettings.classList.add('active');
            this.renderSettingsAccount();
            this.renderRemoteProfiles();
            this.renderRemoteList();
            this.renderRemindersList();
            this.applyVideoFilter();
            this.applyScreenEffect();
            this.applyTheme();
            this.setSettingsTab(tab || this.settingsTab || 'account');
        }

        closeSettings() {
            if (!this.modalSettings) return;
            this.modalSettings.classList.remove('active');
            this.isSettingsOpen = false;
            this.remoteTestMode = false;
            this.remapAction = null;
            this.detectAwaitKey = null;
            this.toggleQuickActions(false);
            this.setActiveScreen('tv');
            this.resumeLivePlayback();
        }

        setSettingsTab(tab) {
            this.settingsTab = tab || 'account';
            this.settingsFocusIndex = 0;
            document.querySelectorAll('.settings-tab-btn').forEach(btn => {
                btn.classList.toggle('active', btn.getAttribute('data-settings-tab') === this.settingsTab);
            });
            document.querySelectorAll('.settings-panel').forEach(panel => {
                panel.classList.toggle('active', panel.id === `settings-panel-${this.settingsTab}`);
            });
            this.focusSettingsIndex();
        }

        getSettingsFocusables() {
            const panel = document.getElementById(`settings-panel-${this.settingsTab}`);
            if (!panel) return [];
            return Array.from(panel.querySelectorAll('button, input, [tabindex="0"]'))
                .filter(el => !el.disabled && el.offsetParent !== null);
        }

        focusSettingsIndex() {
            const list = this.getSettingsFocusables();
            if (!list.length) return;
            if (this.settingsFocusIndex < 0) this.settingsFocusIndex = 0;
            if (this.settingsFocusIndex >= list.length) this.settingsFocusIndex = list.length - 1;
            const el = list[this.settingsFocusIndex];
            if (el && typeof el.focus === 'function') el.focus();
            list.forEach((item, idx) => item.classList.toggle('remote-focused', idx === this.settingsFocusIndex));
        }

        moveSettingsFocus(delta) {
            const list = this.getSettingsFocusables();
            if (!list.length) return;
            this.settingsFocusIndex = (this.settingsFocusIndex + delta + list.length) % list.length;
            this.focusSettingsIndex();
        }

        activateSettingsFocus() {
            const list = this.getSettingsFocusables();
            const el = list[this.settingsFocusIndex];
            if (el && typeof el.click === 'function') {
                el.click();
            }
        }

        moveSettingsTab(delta) {
            const order = ['account', 'playback', 'themes', 'remote', 'reminders'];
            let idx = order.indexOf(this.settingsTab);
            if (idx === -1) idx = 0;
            idx = (idx + delta + order.length) % order.length;
            this.setSettingsTab(order[idx]);
        }

        renderSettingsAccount() {
            const el = document.getElementById('settings-account-info');
            this.renderSettingsAccounts();
            if (!el) return;

            const cfg = this.providerData ? this.providerData.config : window.GenericIPTVManager.getSavedConfig();
            if (!cfg) {
                el.innerText = 'Nenhuma conta conectada agora. Escolha uma conta salva abaixo ou adicione uma nova.';
                return;
            }

            const typeNames = { xtream: 'Xtream Codes', ezhome: 'EzhomeTech', fasto: 'FastoCloud', m3u: 'Lista M3U' };
            const lines = [];
            lines.push(`Provedor: ${typeNames[cfg.type] || cfg.type}`);

            if (cfg.server) lines.push(`Servidor: ${cfg.server}`);
            if (cfg.username) lines.push(`Usuário: ${cfg.username}`);
            if (cfg.m3uUrl) lines.push(`Lista M3U: ${cfg.m3uUrl}`);

            const meta = this.providerData ? this.providerData.meta : null;
            if (meta && meta.userInfo) {
                lines.push(`Situação da conta: ${meta.userInfo.status || 'Ativa'}`);
                if (meta.userInfo.exp_date) lines.push(`Válida até: ${formatUnixDate(meta.userInfo.exp_date)}`);
                if (meta.userInfo.max_connections) lines.push(`Conexões permitidas: ${meta.userInfo.max_connections}`);
            }

            const total = Math.max(0, this.channels.length - 1);
            lines.push(`Canais ao vivo: ${total}`);
            if (this.providerData && this.providerData.categories) {
                lines.push(`Categorias: ${this.providerData.categories.length}`);
            }
            if (this.vodCatsLoaded) {
                lines.push(`Categorias VOD: ${this.vod.movieCats.length} de filmes | ${this.vod.seriesCats.length} de séries`);
            }

            el.innerText = lines.join('\n');
        }

        renderRemoteList() {
            const container = document.getElementById('settings-remote-list');
            if (!container) return;

            container.innerHTML = REMOTE_ACTIONS.map(action => {
                const available = this.isActionAvailable(action.id);
                const hint = available
                    ? (action.hint || '')
                    : `${action.hint || ''} • seu controle não tem esta tecla`;
                return `
                <div class="remote-map-row${available ? '' : ' unavailable'}">
                    <div class="remote-map-label">
                        <span class="remote-map-action">${escapeHtml(action.label)}</span>
                        <span class="remote-map-hint">${escapeHtml(hint)}</span>
                    </div>
                    <span class="remote-map-key">${escapeHtml(this.getBindingLabel(action.id))}</span>
                    <div class="remote-map-buttons">
                        <button type="button" data-remap="${action.id}">Remapear</button>
                        <button type="button" data-remap-reset="${action.id}">Padrão</button>
                    </div>
                </div>
            `;
            }).join('');

            container.querySelectorAll('[data-remap]').forEach(btn => {
                btn.addEventListener('click', () => {
                    this.remapAction = btn.getAttribute('data-remap');
                    this.remoteTestMode = false;
                    const status = document.getElementById('remote-test-status');
                    const label = this.getActionLabel(this.remapAction);
                    if (status) {
                        status.classList.add('active');
                        status.innerText = `Pressione a nova tecla do controle para a ação "${label}". Voltar cancela.`;
                    }
                });
            });

            container.querySelectorAll('[data-remap-reset]').forEach(btn => {
                btn.addEventListener('click', () => {
                    const id = btn.getAttribute('data-remap-reset');
                    delete this.remoteMap[id];
                    this.persistRemoteOverrides();
                    this.remapAction = null;
                    this.renderRemoteList();
                    const status = document.getElementById('remote-test-status');
                    if (status) {
                        status.classList.add('active');
                        status.innerText = `Ação "${this.getActionLabel(id)}" restaurada para o padrão.`;
                    }
                });
            });

            if (this.isSettingsOpen && this.settingsTab === 'remote') {
                this.focusSettingsIndex();
            }
        }

        /* ---------------- Perfis de controle remoto ---------------- */

        getProfileOverrides(profileId) {
            const state = this.remoteProfileState;
            if (!state.overrides[profileId] || typeof state.overrides[profileId] !== 'object') {
                state.overrides[profileId] = {};
            }
            return state.overrides[profileId];
        }

        persistRemoteOverrides() {
            const id = this.remoteProfileState.activeId;
            this.remoteProfileState.overrides[id] = this.remoteMap;
            this.store.saveRemoteProfile(this.remoteProfileState);
            if (id === 'padrao') {
                this.store.saveRemoteMap(Object.assign({}, this.remoteMap));
            }
        }

        profileHasColors() {
            const api = window.AquanetRemoteProfiles;
            if (!api) return true;
            return api.hasColors(this.remoteProfile);
        }

        /**
         * Fire TV e TV Box Simples: as setas laterais sempre trocam de canal,
         * sem navegar na prévia do banner nem esperar OK.
         */
        profileZapsWithArrows() {
            const id = (this.remoteProfileState && this.remoteProfileState.activeId) || '';
            return id === 'firetv' || id === 'simples';
        }

        isActionAvailable(actionId) {
            const api = window.AquanetRemoteProfiles;
            if (!api) return true;
            return api.isActionAvailable(this.remoteProfile, actionId);
        }

        applyRemoteProfile(id, options) {
            const api = window.AquanetRemoteProfiles;
            const profile = api && api.getProfile(id);
            if (!profile) return;

            this.remoteProfileState.activeId = profile.id;
            this.remoteProfile = profile;
            this.remoteMap = this.getProfileOverrides(profile.id);
            this.remoteTestMode = false;
            this.remapAction = null;
            this.store.saveRemoteProfile(this.remoteProfileState);
            if (profile.id === 'padrao') {
                this.store.saveRemoteMap(Object.assign({}, this.remoteMap));
            }

            this.applyProfileToUI();
            this.renderRemoteProfiles();
            this.renderRemoteList();
            this.renderRemoteProfileStatus();

            const status = document.getElementById('remote-test-status');
            if (status && options && options.source === 'detect') {
                status.classList.add('active');
                status.innerText = `Perfil "${profile.name}" aplicado. As teclas padrão agora seguem este controle.`;
            }
        }

        applyProfileToUI() {
            const app = document.getElementById('tv-app');
            if (!app) return;
            const hasColors = this.profileHasColors();
            app.classList.toggle('profile-no-colors', !hasColors);
            app.classList.toggle('profile-colors', hasColors);
        }

        renderRemoteProfiles() {
            const grid = document.getElementById('remote-profile-grid');
            const api = window.AquanetRemoteProfiles;
            if (!grid || !api) return;

            const activeId = this.remoteProfileState.activeId;
            const detectedId = this.remoteProfileState.detectedId;

            grid.innerHTML = api.list().map(profile => {
                const tags = api.capabilityTags(profile)
                    .map(tag => `<span class="remote-profile-tag${tag.on ? '' : ' off'}">${escapeHtml(tag.label)}</span>`)
                    .join('');
                const badges = [];
                if (profile.id === activeId) badges.push('<span class="remote-profile-badge is-active">ATIVO</span>');
                if (profile.id === detectedId) badges.push('<span class="remote-profile-badge is-detected">DETECTADO</span>');
                return `
                <button type="button" class="remote-profile-card${profile.id === activeId ? ' active' : ''}" data-remote-profile="${profile.id}" title="${escapeHtml(profile.description)}">
                    <span class="remote-profile-figure">
                        <img class="remote-profile-img" src="${escapeHtml(profileImage(profile.image))}" alt="${escapeHtml(profile.name)}">
                    </span>
                    <span class="remote-profile-head">
                        <span class="remote-profile-name">${escapeHtml(profile.name)}</span>
                        ${badges.join('')}
                    </span>
                    <span class="remote-profile-tags">${tags}</span>
                </button>`;
            }).join('');

            grid.querySelectorAll('[data-remote-profile]').forEach(btn => {
                btn.addEventListener('click', () => this.applyRemoteProfile(btn.getAttribute('data-remote-profile'), { source: 'manual' }));
            });

            this.renderRemoteProfileStatus();
        }

        renderRemoteProfileStatus() {
            const el = document.getElementById('remote-profile-status');
            const api = window.AquanetRemoteProfiles;
            if (!el || !api) return;

            const profile = this.remoteProfile || api.resolveProfile(this.remoteProfileState.activeId);
            if (!profile) return;

            const parts = [`Perfil ativo: ${profile.name}`];
            if (profile.fallback) parts.push('fallback do app');

            if (this.remoteProfileState.detectedId) {
                const detected = api.getProfile(this.remoteProfileState.detectedId);
                if (detected) {
                    const when = this.remoteProfileState.detectedAt
                        ? new Date(this.remoteProfileState.detectedAt).toLocaleDateString('pt-BR')
                        : '';
                    parts.push(`último detectado: ${detected.name}${when ? ' em ' + when : ''}`);
                }
            }

            el.innerText = parts.join(' • ');
            el.classList.toggle(
                'needs-review',
                Boolean(this.remoteProfileState.detectedId && this.remoteProfileState.detectedId !== this.remoteProfileState.activeId)
            );
        }

        /* ---------------- Detecção aproximada do controle ---------------- */

        startRemoteDetection() {
            const api = window.AquanetRemoteProfiles;
            if (!api) return;

            this.remoteTestMode = false;
            this.remapAction = null;
            this.detectState = { index: 0, answers: {}, result: null };
            this.detectAwaitKey = null;

            const panel = document.getElementById('remote-detect-panel');
            if (panel) panel.classList.remove('hidden');
            const result = document.getElementById('remote-detect-result');
            if (result) result.classList.add('hidden');

            this.renderDetectStep();
        }

        renderDetectStep() {
            const api = window.AquanetRemoteProfiles;
            const panel = document.getElementById('remote-detect-panel');
            if (!api || !panel || !this.detectState) return;

            const probes = api.probes();
            const state = this.detectState;
            if (state.index >= probes.length) {
                this.finishRemoteDetection();
                return;
            }

            const probe = probes[state.index];
            panel.classList.remove('hidden');

            const step = document.getElementById('remote-detect-step');
            const question = document.getElementById('remote-detect-question');
            const help = document.getElementById('remote-detect-help');
            const status = document.getElementById('remote-detect-status');
            const result = document.getElementById('remote-detect-result');

            if (step) step.innerText = `PASSO ${state.index + 1} DE ${probes.length}`;
            if (question) question.innerText = probe.question;
            if (help) help.innerText = probe.help || '';
            if (result) result.classList.add('hidden');
            if (status) {
                status.classList.add('active');
                status.innerText = 'Aguardando a tecla... (ou use os botões abaixo)';
            }

            this.detectAwaitKey = probe.id;
        }

        answerDetect(verdict, key, code) {
            const api = window.AquanetRemoteProfiles;
            if (!api || !this.detectState) return;

            const probes = api.probes();
            const probe = probes[this.detectState.index];
            if (!probe) return;

            this.detectState.answers[probe.id] = {
                verdict: verdict,
                key: key || null,
                code: Number(code) || 0
            };
            this.detectAwaitKey = null;
            this.detectState.index += 1;
            this.renderDetectStep();
        }

        finishRemoteDetection() {
            const api = window.AquanetRemoteProfiles;
            if (!api || !this.detectState) return;

            this.detectAwaitKey = null;
            const outcome = api.detect(this.detectState.answers, this.remoteProfileState.activeId);
            this.detectState.result = outcome;

            if (outcome.bestId) {
                this.remoteProfileState.detectedId = outcome.bestId;
                this.remoteProfileState.detectedAt = Date.now();
                this.remoteProfileState.confidence = outcome.confidence;
                this.store.saveRemoteProfile(this.remoteProfileState);
            }

            const best = outcome.applyId ? api.getProfile(outcome.applyId) : null;
            const current = api.resolveProfile(this.remoteProfileState.activeId);

            const step = document.getElementById('remote-detect-step');
            const status = document.getElementById('remote-detect-status');
            const result = document.getElementById('remote-detect-result');
            const text = document.getElementById('remote-detect-result-text');
            const apply = document.getElementById('btn-remote-detect-apply');

            if (step) step.innerText = 'RESULTADO';
            if (status) {
                status.classList.add('active');
                status.innerText = 'Detecção concluída.';
            }
            if (text) {
                text.innerText = best
                    ? `Seu controle parece ser "${best.name}" (${outcome.confidence}% de certeza). O perfil "${current.name}" continua ativo até você confirmar.`
                    : `Não deu para identificar com segurança. Vamos manter o perfil "${current.name}", que é o comportamento padrão do app.`;
            }
            if (apply) apply.classList.toggle('hidden', !best);
            if (result) result.classList.remove('hidden');

            this.renderRemoteProfiles();
        }

        applyDetectedProfile() {
            const outcome = this.detectState && this.detectState.result;
            if (!outcome || !outcome.applyId) return;

            const id = outcome.applyId;
            const api = window.AquanetRemoteProfiles;
            const profile = api && api.getProfile(id);

            this.applyRemoteProfile(id, { source: 'detect' });
            this.cancelRemoteDetection({ silent: true });

            const status = document.getElementById('remote-test-status');
            if (status && profile) {
                status.classList.add('active');
                status.innerText = `Perfil "${profile.name}" aplicado. As teclas padrão agora seguem este controle.`;
            }
        }

        cancelRemoteDetection(options) {
            this.detectAwaitKey = null;
            this.detectState = null;

            const panel = document.getElementById('remote-detect-panel');
            if (panel) panel.classList.add('hidden');
            const result = document.getElementById('remote-detect-result');
            if (result) result.classList.add('hidden');

            if (!options || !options.silent) {
                const status = document.getElementById('remote-test-status');
                if (status) {
                    status.classList.remove('active');
                    status.innerText = 'Detecção cancelada.';
                }
            }
        }

        /* ---------------- Atalhos (controles sem botões coloridos) ---------------- */

        toggleQuickActions(force) {
            const el = document.getElementById('quick-actions');
            if (!el) return;

            const shouldOpen = typeof force === 'boolean' ? force : el.classList.contains('hidden');
            el.classList.toggle('hidden', !shouldOpen);
            this.isQuickActionsOpen = shouldOpen;

            if (shouldOpen) {
                this.syncQuickActions();
                this.quickActionsIndex = 0;
                this.focusQuickAction(0);
            }
        }

        // No guia o atalho útil é agendar o programa selecionado, não favoritar o canal.
        syncQuickActions() {
            const list = document.getElementById('quick-actions-list');
            if (!list) return;
            const btn = list.querySelector('[data-quick-action="favorite"], [data-quick-action="schedule"]');
            if (!btn) return;
            const inGuide = Boolean(this.isGuideOpen);
            btn.setAttribute('data-quick-action', inGuide ? 'schedule' : 'favorite');
            btn.innerText = inGuide ? 'Agendar' : 'Favoritar';
        }

        getQuickActionButtons() {
            const list = document.getElementById('quick-actions-list');
            if (!list) return [];
            return Array.from(list.querySelectorAll('[data-quick-action]'));
        }

        focusQuickAction(index) {
            const buttons = this.getQuickActionButtons();
            if (!buttons.length) return;
            this.quickActionsIndex = (index + buttons.length) % buttons.length;
            buttons.forEach((btn, i) => btn.classList.toggle('remote-focused', i === this.quickActionsIndex));
            const current = buttons[this.quickActionsIndex];
            if (current && typeof current.focus === 'function') current.focus();
        }

        moveQuickAction(delta) {
            this.focusQuickAction((this.quickActionsIndex || 0) + delta);
        }

        activateQuickAction() {
            const buttons = this.getQuickActionButtons();
            const btn = buttons[this.quickActionsIndex || 0];
            if (btn) this.runQuickAction(btn.getAttribute('data-quick-action'));
        }

        runQuickAction(id) {
            this.toggleQuickActions(false);
            switch (id) {
                case 'vod': this.openVod(); break;
                case 'playlist': this.openPlaylistModal(); break;
                case 'favorite': this.toggleFavoriteCurrent(); break;
                case 'schedule': this.toggleReminderForSelected(); break;
                case 'guide': this.toggleGuide(); break;
                case 'mini-guide': this.toggleMiniGuide(); break;
                case 'settings': this.openSettings('account'); break;
                default: break;
            }
        }

        getActionLabel(id) {
            const action = REMOTE_ACTIONS.find(item => item.id === id);
            return action ? action.label : id;
        }

        getBindingLabel(actionId) {
            if (!this.isActionAvailable(actionId)) return 'Sem tecla';

            const binding = this.remoteMap[actionId];
            if (binding) {
                if (binding.key) return binding.key;
                if (binding.code) return `Código ${binding.code}`;
            }

            const profileLabels = (this.remoteProfile && this.remoteProfile.keyLabels) || {};
            if (profileLabels[actionId]) return profileLabels[actionId];

            const def = this.defaultBindingFor(actionId);
            return def || 'Padrão';
        }

        defaultBindingFor(actionId) {
            const table = {
                up: 'ArrowUp / 19', down: 'ArrowDown / 20', left: 'ArrowLeft / 21', right: 'ArrowRight / 22',
                ok: 'Enter / 23', back: 'Escape / 4', ch_up: 'ChannelUp / 166', ch_down: 'ChannelDown / 167',
                vol_up: '+ / 24', vol_down: '- / 25', mute: 'M / 164', info: 'I / 165',
                guide: 'G / 172', play_pause: 'Space / 85', red: 'F1 / 183', green: 'F2 / 184',
                yellow: 'F3 / 185', blue: 'F4 / 186', settings: 'S'
            };
            return table[actionId] || '';
        }

        startRemoteTest() {
            this.cancelRemoteDetection({ silent: true });
            this.remoteTestMode = true;
            this.remapAction = null;
            const status = document.getElementById('remote-test-status');
            if (status) {
                status.classList.add('active');
                status.innerText = 'Modo de teste ativo. Pressione qualquer tecla do controle remoto para ver o evento detectado.';
            }
        }

        resetRemoteMap() {
            this.remoteMap = {};
            this.persistRemoteOverrides();
            this.remoteTestMode = false;
            this.remapAction = null;
            this.renderRemoteList();
            const status = document.getElementById('remote-test-status');
            if (status) {
                status.classList.remove('active');
                status.innerText = 'Mapeamento restaurado para o padrão.';
            }
        }

        handleRemoteCapture(key, code) {
            const k = String(key || '').toLowerCase();
            const cancelCapture = k === 'escape' || k === 'back' || Number(code) === 4 || Number(code) === 27;

            if (this.detectAwaitKey) {
                const api = window.AquanetRemoteProfiles;
                const probeAction = api ? api.actionIdForProbe(this.detectAwaitKey) : null;
                const detected = probeAction ? this.resolveRemoteAction(key, code) : null;

                // Voltar/Esc cancela a deteccao, exceto no passo que pede justamente a tecla Voltar.
                if (cancelCapture && probeAction !== 'back') {
                    this.cancelRemoteDetection();
                    return true;
                }

                if (probeAction && detected !== probeAction) {
                    const status = document.getElementById('remote-detect-status');
                    if (status) {
                        status.classList.add('active');
                        status.innerText = `Tecla "${key || code}" não é a esperada (${this.getActionLabel(probeAction)}). Tente outra tecla ou use os botões abaixo.`;
                    }
                    return true;
                }

                this.answerDetect('yes', key, code);
                return true;
            }

            if (this.remapAction) {
                if (cancelCapture) {
                    this.remapAction = null;
                    const status = document.getElementById('remote-test-status');
                    if (status) {
                        status.classList.remove('active');
                        status.innerText = 'Remapeamento cancelado.';
                    }
                    return true;
                }
                const action = this.remapAction;
                const normalizedKey = String(key || '').toLowerCase();
                const numericCode = Number(code) || 0;

                // Remove conflito: uma tecla só pode executar uma ação.
                let customConflict = null;
                Object.keys(this.remoteMap).forEach(id => {
                    if (id === action) return;
                    const binding = this.remoteMap[id];
                    if (!binding) return;
                    const sameKey = normalizedKey && binding.key && String(binding.key).toLowerCase() === normalizedKey;
                    const sameCode = numericCode && Number(binding.code) === numericCode;
                    if (sameKey || sameCode) {
                        delete this.remoteMap[id];
                        customConflict = id;
                    }
                });

                const defaultConflict = this.defaultActionFor(key, code);
                const shadowedDefault = defaultConflict && defaultConflict !== action ? defaultConflict : null;

                this.remoteMap[action] = { key: key || '', code: numericCode };
                this.persistRemoteOverrides();
                this.remapAction = null;
                this.renderRemoteList();

                const status = document.getElementById('remote-test-status');
                if (status) {
                    status.classList.add('active');
                    let message = `Ação "${this.getActionLabel(action)}" mapeada para ${key || 'código ' + code}.`;
                    if (customConflict) message += ` A tecla foi removida de "${this.getActionLabel(customConflict)}".`;
                    if (shadowedDefault) message += ` Atenção: esta tecla também é o padrão de "${this.getActionLabel(shadowedDefault)}".`;
                    status.innerText = message;
                }
                return true;
            }

            if (this.remoteTestMode) {
                if (cancelCapture) {
                    this.remoteTestMode = false;
                    const status = document.getElementById('remote-test-status');
                    if (status) {
                        status.classList.remove('active');
                        status.innerText = 'Modo de teste encerrado.';
                    }
                    return true;
                }
                const action = this.resolveRemoteAction(key, code);
                const status = document.getElementById('remote-test-status');
                if (status) {
                    status.classList.add('active');
                    status.innerText = `Tecla detectada: ${key || '(sem nome)'} | código ${Number(code) || 0} → ação: ${action ? this.getActionLabel(action) : 'não mapeada'}`;
                }
                return true;
            }

            return false;
        }

        /* =================================================================
         * LOGIN / PROVEDOR
         * ================================================================= */

        bindLoginModal() {
            if (!this.modalLogin) return;

            document.querySelectorAll('.login-tab-btn').forEach(btn => {
                btn.addEventListener('click', () => this.switchLoginTab(btn.getAttribute('data-tab')));
            });

            const connect = document.getElementById('btn-login-connect');
            if (connect) connect.addEventListener('click', () => this.handleLoginConnect());

            const cancel = document.getElementById('btn-login-cancel');
            if (cancel) cancel.addEventListener('click', () => this.closeLoginModal());
        }

        switchLoginTab(tab) {
            this.activeLoginTab = tab;
            document.querySelectorAll('.login-tab-btn').forEach(btn => {
                btn.classList.toggle('active', btn.getAttribute('data-tab') === tab);
            });
            document.querySelectorAll('.login-tab-panel').forEach(panel => {
                panel.classList.toggle('active', panel.id === `tab-panel-${tab}`);
            });
        }

        showLoginStatus(message, type) {
            const box = document.getElementById('login-status-box');
            const orb = document.getElementById('login-status-orb');
            const text = document.getElementById('login-status-text');
            if (!box || !orb || !text) return;
            box.classList.remove('hidden');
            orb.className = 'status-orb ' + (type || 'info');
            text.innerText = message;
        }

        openLoginModal(error) {
            if (!this.modalLogin) return;
            this.closeSettings();
            this.modalLogin.classList.add('active');
            this.setActiveScreen('login');
            this.renderLoginAccounts();

            const saved = window.GenericIPTVManager.getSavedConfig();
            if (saved) {
                if (saved.type) this.switchLoginTab(saved.type);
                const serverEl = document.getElementById(`${saved.type}-server`);
                const userEl = document.getElementById(`${saved.type}-user`);
                if (serverEl && saved.server) serverEl.value = saved.server;
                if (userEl && saved.username) userEl.value = saved.username;
                const m3uEl = document.getElementById('m3u-url');
                const epgEl = document.getElementById('m3u-epg-url');
                if (m3uEl && saved.m3uUrl) m3uEl.value = saved.m3uUrl;
                if (epgEl && saved.epgUrl) epgEl.value = saved.epgUrl;
            }

            const cancel = document.getElementById('btn-login-cancel');
            if (cancel) cancel.classList.toggle('hidden', !saved && this.store.getAccounts().length === 0);

            this.loginFocusIndex = 0;
            this.focusLoginIndex(0);

            if (error) {
                this.showLoginStatus(error, 'error');
            } else {
                const box = document.getElementById('login-status-box');
                if (box) box.classList.add('hidden');
            }
        }

        closeLoginModal() {
            if (this.modalLogin) this.modalLogin.classList.remove('active');
            this.setActiveScreen('tv');
        }

        isLoginOpen() {
            return Boolean(this.modalLogin && this.modalLogin.classList.contains('active'));
        }

        /* =================================================================
         * CONTAS SALVAS
         * ================================================================= */

        accountTypeLabel(type) {
            const names = { xtream: 'XTREAM', ezhome: 'EZHOME', fasto: 'FASTO', m3u: 'M3U' };
            return names[type] || String(type || '').toUpperCase();
        }

        accountProviderUrl(account) {
            if (!account) return '';
            return account.type === 'm3u' ? (account.m3uUrl || '') : (account.server || '');
        }

        accountConfig(account) {
            if (!account || !account.type) return null;
            if (account.type === 'm3u') {
                return { type: 'm3u', m3uUrl: account.m3uUrl || '', epgUrl: account.epgUrl || '' };
            }
            return {
                type: account.type,
                server: account.server || '',
                username: account.username || '',
                password: account.password || ''
            };
        }

        accountPasswordMask() {
            return '•'.repeat(8);
        }

        accountCardMarkup(account, activeId) {
            const isActive = account.id === activeId;
            const id = escapeHtml(account.id);
            const url = this.accountProviderUrl(account);
            const rows = [];

            if (account.username) {
                rows.push(`
                <div class="account-card-line">
                    <span class="account-card-label">Usuário</span>
                    <span class="account-card-value">${escapeHtml(account.username)}</span>
                </div>`);
            }

            if (account.password) {
                rows.push(`
                <div class="account-card-line">
                    <span class="account-card-label">Senha</span>
                    <span class="account-card-value account-card-password">${escapeHtml(this.accountPasswordMask())}</span>
                    <button type="button" class="account-card-eye" data-account-reveal="${id}" data-revealed="0" aria-label="Mostrar senha" title="Mostrar senha">
                        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            <path d="M1.8 12S5.6 5.8 12 5.8 22.2 12 22.2 12 18.4 18.2 12 18.2 1.8 12 1.8 12Z"/>
                            <circle cx="12" cy="12" r="3"/>
                        </svg>
                    </button>
                </div>`);
            }

            const hint = isActive ? 'Conta ativa' : 'Clique para sintonizar esta conta';
            return `
            <div class="account-card${isActive ? ' active' : ''}" data-account-connect="${id}" role="button" tabindex="0" aria-label="${escapeHtml(hint)}">
                <div class="account-card-head">
                    <span class="account-card-type">${escapeHtml(this.accountTypeLabel(account.type))}</span>
                    ${isActive ? '<span class="account-card-badge">ATIVA</span>' : ''}
                </div>
                <div class="account-card-url" title="${escapeHtml(url)}">${escapeHtml(url || 'Endereço não informado')}</div>
                ${rows.join('')}
                <div class="account-card-actions">
                    <button type="button" class="account-card-btn remove" data-account-remove="${id}">Remover Conta</button>
                </div>
            </div>`;
        }

        renderAccountCards(containerId, emptyText) {
            const container = document.getElementById(containerId);
            if (!container) return;
            const accounts = this.store.getAccounts();
            const activeId = this.store.getActiveAccountId();

            if (!accounts.length) {
                container.innerHTML = `<p class="account-empty">${escapeHtml(emptyText || 'Nenhuma conta salva ainda.')}</p>`;
                return;
            }

            const sorted = accounts.slice().sort((a, b) => Number(b.lastUsedAt || 0) - Number(a.lastUsedAt || 0));
            container.innerHTML = sorted.map(account => this.accountCardMarkup(account, activeId)).join('');

            container.querySelectorAll('[data-account-connect]').forEach(card => {
                const id = card.getAttribute('data-account-connect');
                card.addEventListener('click', (event) => {
                    if (event.target.closest('button')) return;
                    this.switchToAccount(id);
                });
                card.addEventListener('keydown', (event) => {
                    if (event.key === 'Enter' || event.key === ' ' || event.key === 'Spacebar') {
                        event.preventDefault();
                        this.switchToAccount(id);
                    }
                });
            });
            container.querySelectorAll('[data-account-reveal]').forEach(btn => {
                btn.addEventListener('click', (event) => {
                    event.stopPropagation();
                    this.toggleAccountPassword(btn);
                });
            });
            container.querySelectorAll('[data-account-remove]').forEach(btn => {
                btn.addEventListener('click', (event) => {
                    event.stopPropagation();
                    this.removeAccount(btn.getAttribute('data-account-remove'));
                });
            });
        }

        toggleAccountPassword(btn) {
            if (!btn) return;
            const id = btn.getAttribute('data-account-reveal');
            const account = this.store.getAccounts().find(item => item.id === id);
            const row = btn.parentElement;
            const target = row ? row.querySelector('.account-card-password') : null;
            if (!account || !target) return;

            const shown = btn.getAttribute('data-revealed') === '1';
            if (shown) {
                target.textContent = this.accountPasswordMask();
                target.classList.remove('revealed');
                btn.setAttribute('data-revealed', '0');
                btn.setAttribute('aria-label', 'Mostrar senha');
                btn.setAttribute('title', 'Mostrar senha');
            } else {
                target.textContent = account.password || '';
                target.classList.add('revealed');
                btn.setAttribute('data-revealed', '1');
                btn.setAttribute('aria-label', 'Ocultar senha');
                btn.setAttribute('title', 'Ocultar senha');
            }
            btn.classList.toggle('revealed', !shown);
        }

        renderLoginAccounts() {
            const wrapper = document.getElementById('login-accounts');
            const accounts = this.store.getAccounts();
            if (wrapper) wrapper.classList.toggle('hidden', accounts.length === 0);
            this.renderAccountCards('login-accounts-list', 'Nenhuma conta salva ainda.');
        }

        renderSettingsAccounts() {
            this.renderAccountCards('settings-accounts-list', 'Nenhuma conta salva. Toque em "+ Adicionar Conta" para guardar a primeira.');
        }

        async switchToAccount(id) {
            const account = this.store.getAccounts().find(item => item.id === id);
            if (!account) return;
            const config = this.accountConfig(account);
            if (!config) return;

            const name = account.username || this.accountTypeLabel(account.type);
            this.showLoginStatus(`Sintonizando a conta ${name}...`, 'connecting');

            try {
                await this.loadIPTVConfig(config, { accountId: account.id });
            } catch (err) {
                console.error('[Contas] Falha ao alternar de conta:', err);
                this.openLoginModal(err.message || 'Não foi possível conectar com esta conta.');
            }
        }

        removeAccount(id) {
            const account = this.store.getAccounts().find(item => item.id === id);
            if (!account) return;

            const wasActive = this.store.getActiveAccountId() === id;
            this.store.removeAccount(id);

            if (wasActive) {
                this.handleLogout();
                return;
            }

            this.renderSettingsAccount();
            this.renderLoginAccounts();
        }

        getLoginFocusables() {
            if (!this.modalLogin) return [];
            const items = [];
            const accountsBox = document.getElementById('login-accounts-list');
            if (accountsBox) {
                accountsBox.querySelectorAll('.account-card, button').forEach(el => {
                    if (el.offsetParent !== null) items.push(el);
                });
            }
            this.modalLogin.querySelectorAll('.login-provider-tabs .login-tab-btn').forEach(el => {
                if (el.offsetParent !== null) items.push(el);
            });
            const panel = this.modalLogin.querySelector('.login-tab-panel.active');
            if (panel) {
                panel.querySelectorAll('input').forEach(el => {
                    if (el.offsetParent !== null) items.push(el);
                });
            }
            this.modalLogin.querySelectorAll('.login-actions .btn-modal').forEach(el => {
                if (el.offsetParent !== null) items.push(el);
            });
            return items;
        }

        focusLoginIndex(index) {
            const list = this.getLoginFocusables();
            if (!list.length) return;
            this.loginFocusIndex = ((index % list.length) + list.length) % list.length;
            list.forEach((el, idx) => el.classList.toggle('remote-focused', idx === this.loginFocusIndex));
            const el = list[this.loginFocusIndex];
            if (!el) return;
            if (el.tagName === 'INPUT') {
                // Navegar não deve abrir o teclado: só o OK abre.
                if (document.activeElement && document.activeElement !== el && document.activeElement.blur) {
                    document.activeElement.blur();
                }
            } else {
                el.focus();
            }
            el.scrollIntoView({ block: 'nearest' });
        }

        activateLoginFocus() {
            const list = this.getLoginFocusables();
            const el = list[this.loginFocusIndex];
            if (!el) return false;
            if (el.tagName === 'INPUT') {
                el.focus();
                try { el.select(); } catch (e) {}
                return true;
            }
            if (typeof el.click === 'function') {
                el.click();
                return true;
            }
            return false;
        }

        readLoginConfig() {
            const tab = this.activeLoginTab;
            const config = { type: tab };

            if (tab === 'xtream') {
                config.server = (document.getElementById('xtream-server') || {}).value || '';
                config.username = (document.getElementById('xtream-user') || {}).value || '';
                config.password = (document.getElementById('xtream-pass') || {}).value || '';
                config.server = config.server.trim();
                config.username = config.username.trim();
                config.password = config.password.trim();
                if (!config.server || !config.username || !config.password) {
                    this.showLoginStatus('Preencha servidor, usuário e senha do Xtream Codes.', 'error');
                    return null;
                }
            } else if (tab === 'ezhome') {
                config.server = ((document.getElementById('ezhome-server') || {}).value || '').trim();
                config.username = ((document.getElementById('ezhome-user') || {}).value || '').trim();
                config.password = ((document.getElementById('ezhome-pass') || {}).value || '').trim();
                if (!config.server || !config.username) {
                    this.showLoginStatus('Preencha o servidor e o usuário EzhomeTech.', 'error');
                    return null;
                }
            } else if (tab === 'fasto') {
                config.server = ((document.getElementById('fasto-server') || {}).value || '').trim();
                config.username = ((document.getElementById('fasto-user') || {}).value || '').trim();
                config.password = ((document.getElementById('fasto-pass') || {}).value || '').trim();
                if (!config.server) {
                    this.showLoginStatus('Preencha o host do servidor FastoCloud.', 'error');
                    return null;
                }
            } else if (tab === 'm3u') {
                config.m3uUrl = ((document.getElementById('m3u-url') || {}).value || '').trim();
                config.epgUrl = ((document.getElementById('m3u-epg-url') || {}).value || '').trim();
                if (!config.m3uUrl) {
                    this.showLoginStatus('Informe a URL da lista M3U.', 'error');
                    return null;
                }
            }

            return config;
        }

        async handleLoginConnect() {
            const config = this.readLoginConfig();
            if (!config) return;

            try {
                await this.loadIPTVConfig(config);
            } catch (err) {
                console.error('[IPTV] Erro ao conectar:', err);
                this.showLoginStatus(err.message || 'Erro ao sintonizar canais.', 'error');
            }
        }

        async loadIPTVConfig(config, options) {
            const opts = options && typeof options === 'object' ? options : {};
            this.showLoginStatus('Sintonizando satélite e baixando canais...', 'connecting');
            const data = await window.GenericIPTVManager.loadProvider(config);
            if (!data || !data.channels || !data.channels.length) {
                throw new Error('Nenhum canal ativo retornado pelo provedor.');
            }

            // Guarda a conta (com a senha) e a deixa ativa: os favoritos passam a ser os dela.
            this.store.upsertAccount(config, opts.accountId);

            window.GenericIPTVManager.saveConfig(config);

            this.vodCatsLoaded = false;
            this.vodCatsLoading = false;
            this.vodCatsError = '';
            this.vod = { movieCats: [], seriesCats: [], items: { movie: {}, series: {} }, searchIndex: { movie: null, series: null }, categoryCounts: { movie: null, series: null } };
            this.vodCategoryId = null;
            this.vodItemsError = '';
            this.vodLoadingCat = null;
            this.vodLoadToken++;
            this.vodCountsLoading = null;
            this.epgFetched = new Set();

            this.setProviderData(data);

            this.closeLoginModal();
            if (this.isSettingsOpen) this.closeSettings();
            this.restoreLastChannel();
            this.renderSettingsAccount();
            this.renderLoginAccounts();
            this.showBanner(6000);
        }

        restoreLastChannel() {
            this.providerReady = true;
            const savedKey = this.initialChannelKey || this.store.getSettings().lastChannelKey;
            let target = null;

            if (savedKey) {
                target = this.channels.find(ch => ch.key === savedKey) || null;
            }

            if (target && !this.getVisibleChannels().includes(target)) {
                this.playlistId = 'all';
                this.store.saveSettings({ activePlaylistId: 'all' });
                this.renderPlaylistChips();
                this.updatePlaylistFilterLabel();
            }

            if (!target) {
                const visible = this.getVisibleChannels();
                target = visible.find(ch => ch.number !== 0) || this.channels[0];
            }

            const idx = this.channels.indexOf(target);
            if (idx !== -1) {
                this.tuneChannelByIndex(idx, true);
            } else if (this.channels.length > 1) {
                this.tuneChannelByIndex(1, true);
            }
        }

        handleLogout() {
            window.GenericIPTVManager.clearConfig();
            // A conta continua salva na lista; só deixa de estar ativa.
            this.store.setActiveAccountId(null);
            this.store.saveSettings({ lastChannelKey: null, lastChannelName: null, activePlaylistId: 'all' });
            this.providerReady = false;
            this.initialChannelKey = null;
            this.providerData = null;
            this.vodCatsLoaded = false;
            this.vodCatsLoading = false;
            this.vodCatsError = '';
            this.vod = { movieCats: [], seriesCats: [], items: { movie: {}, series: {} }, searchIndex: { movie: null, series: null }, categoryCounts: { movie: null, series: null } };
            this.vodCategoryId = null;
            this.vodItemsError = '';
            this.vodLoadingCat = null;
            this.vodLoadToken++;
            this.vodCountsLoading = null;
            this.loadStaticChannel();
            this.playlistId = 'all';
            this.rebuildPlaylists();
            this.closeSettings();
            this.tuneChannelByIndex(0, true);
            this.renderSettingsAccount();
            this.openLoginModal();
        }

        async initGenericIPTV() {
            const account = this.store.getActiveAccount();
            const saved = (account && this.accountConfig(account)) || window.GenericIPTVManager.getSavedConfig();
            if (saved) {
                try {
                    await this.loadIPTVConfig(saved, account ? { accountId: account.id } : undefined);
                    return;
                } catch (err) {
                    console.warn('[IPTV] Provedor salvo falhou na inicialização:', err.message);
                    this.openLoginModal(err.message);
                    return;
                }
            }
            this.openLoginModal();
        }

        /* =================================================================
         * CONTROLE REMOTO
         * ================================================================= */

        resolveRemoteAction(key, code) {
            const k = key || '';
            const c = Number(code) || 0;

            for (const action of Object.keys(this.remoteMap)) {
                const binding = this.remoteMap[action];
                if (!binding) continue;
                if (binding.key && binding.key.toLowerCase() === String(k).toLowerCase()) return action;
                if (binding.code && Number(binding.code) === c) return action;
            }

            return this.defaultActionFor(k, c);
        }

        defaultActionFor(key, code) {
            const k = String(key || '').toLowerCase();

            if (k === 'arrowup' || k === 'up' || k === 'dpad_up' || code === 19 || code === 38) return 'up';
            if (k === 'arrowdown' || k === 'down' || k === 'dpad_down' || code === 20 || code === 40) return 'down';
            if (k === 'arrowleft' || k === 'left' || k === 'dpad_left' || code === 21 || code === 37) return 'left';
            if (k === 'arrowright' || k === 'right' || k === 'dpad_right' || code === 22 || code === 39) return 'right';
            if (k === 'enter' || k === 'select' || k === 'ok' || k === 'dpad_center' || code === 23 || code === 66 || code === 13) return 'ok';
            if (k === 'escape' || k === 'back' || code === 4 || code === 27) return 'back';
            if (k === 'channelup' || k === 'channel_up' || code === 166) return 'ch_up';
            if (k === 'channeldown' || k === 'channel_down' || code === 167) return 'ch_down';
            if (k === 'volumeup' || k === 'volume_up' || k === '+' || code === 24) return 'vol_up';
            if (k === 'volumedown' || k === 'volume_down' || k === '-' || code === 25) return 'vol_down';
            if (k === 'm' || k === 'mute' || code === 164) return 'mute';
            if (k === 'i' || k === 'info' || code === 165) return 'info';
            if (k === 'g' || k === 'guide' || k === 'epg' || code === 172) return 'guide';
            if (k === 's' || k === 'settings' || code === 82) return 'settings';
            if (k === ' ' || k === 'space' || k === 'play' || k === 'pause' || k === 'playpause' || code === 85 || code === 126 || code === 127) return 'play_pause';
            if (k === 'f1' || k === 'red' || code === 183) return 'red';
            if (k === 'f2' || k === 'green' || code === 184) return 'green';
            if (k === 'f3' || k === 'yellow' || code === 185) return 'yellow';
            if (k === 'f4' || k === 'blue' || code === 186) return 'blue';
            if (k === 'fastforward' || code === 90) return 'right';
            if (k === 'rewind' || code === 89) return 'left';
            return null;
        }

        dispatchRemoteAction(action) {
            if (!action) return;

            if (this.isQuickActionsOpen) {
                if (action === 'back' || action === 'settings') {
                    this.toggleQuickActions(false);
                    return;
                }
                if (action === 'up') this.moveQuickAction(-1);
                else if (action === 'down') this.moveQuickAction(1);
                else if (action === 'ok' || action === 'play_pause') this.activateQuickAction();
                return;
            }

            if (this.isReminderOpen) {
                if (action === 'left' || action === 'up') this.moveReminderFocus(-1);
                else if (action === 'right' || action === 'down') this.moveReminderFocus(1);
                else if (action === 'ok' || action === 'play_pause') this.activateReminderFocus();
                else if (action === 'back') this.hideReminderPopup();
                return;
            }

            if (this.isVodOpen) {
                this.handleVodAction(action);
                return;
            }

            if (this.isSettingsOpen) {
                if (action === 'back' || action === 'settings') {
                    this.closeSettings();
                    return;
                }
                if (this.remapAction || this.remoteTestMode) {
                    // As teclas são capturadas pelo modo de teste/remapeamento.
                    return;
                }
                if (action === 'left') this.moveSettingsTab(-1);
                else if (action === 'right') this.moveSettingsTab(1);
                else if (action === 'up') this.moveSettingsFocus(-1);
                else if (action === 'down') this.moveSettingsFocus(1);
                else if (action === 'ok' || action === 'play_pause') this.activateSettingsFocus();
                return;
            }

            if (this.isPlaylistModalOpen) {
                if (action === 'up') this.movePlaylistModalSelection(-1);
                else if (action === 'down') this.movePlaylistModalSelection(1);
                else if (action === 'ok' || action === 'play_pause') this.confirmPlaylistSelection();
                else if (action === 'back' || action === 'yellow') this.closePlaylistModal();
                return;
            }

            if (this.isLoginOpen()) {
                if (action === 'back') {
                    const saved = window.GenericIPTVManager.getSavedConfig();
                    if (saved) this.closeLoginModal();
                    else this.requestExit();
                } else if (action === 'up' || action === 'left') {
                    this.focusLoginIndex(this.loginFocusIndex - 1);
                } else if (action === 'down' || action === 'right') {
                    this.focusLoginIndex(this.loginFocusIndex + 1);
                } else if (action === 'ok') {
                    this.activateLoginFocus();
                }
                return;
            }

            if (this.isGuideOpen) {
                switch (action) {
                    case 'up': this.guideMoveVertical(-1); break;
                    case 'down': this.guideMoveVertical(1); break;
                    case 'left': this.guideMoveHorizontal(-1); break;
                    case 'right': this.guideMoveHorizontal(1); break;
                    case 'ok': case 'play_pause': this.guideSelectCurrent(); break;
                    case 'back': case 'guide': this.closeGuide(); break;
                    case 'blue': this.openSettings('account'); break;
                    case 'red': this.openVod(); break;
                    case 'green': this.openPlaylistModal(); break;
                    case 'yellow': this.toggleReminderForSelected(); break;
                    case 'info': this.toggleBanner(); break;
                    case 'ch_up': this.channelUp(); break;
                    case 'ch_down': this.channelDown(); break;
                    case 'vol_up': this.volumeUp(); break;
                    case 'vol_down': this.volumeDown(); break;
                    case 'mute': this.toggleMute(); break;
                    case 'settings':
                        if (this.profileHasColors()) this.openSettings('account');
                        else this.toggleQuickActions(true);
                        break;
                    default: break;
                }
                return;
            }

            if (this.isMiniGuideOpen) {
                switch (action) {
                    case 'up': this.miniGuideMoveVertical(-1); break;
                    case 'down': this.miniGuideMoveVertical(1); break;
                    case 'left':
                        if (this.profileZapsWithArrows()) this.channelDown();
                        break;
                    case 'right':
                        if (this.profileZapsWithArrows()) this.channelUp();
                        break;
                    case 'ok': case 'play_pause': this.miniGuideSelectCurrent(); break;
                    case 'back': case 'blue': this.closeMiniGuide(); break;
                    default: break;
                }
                return;
            }

            if (this.dialDigits && action === 'ok') {
                this.confirmDial();
                return;
            }

            switch (action) {
                case 'up':
                    if (this.isBannerVisible) this.bannerBrowse(-1);
                    else this.volumeUp();
                    break;
                case 'down':
                    if (this.isBannerVisible) this.bannerBrowse(1);
                    else this.volumeDown();
                    break;
                case 'left':
                    if (this.isBannerVisible && !this.profileZapsWithArrows()) this.bannerBrowse(-1);
                    else this.channelDown();
                    break;
                case 'right':
                    if (this.isBannerVisible && !this.profileZapsWithArrows()) this.bannerBrowse(1);
                    else this.channelUp();
                    break;
                case 'ok':
                    if (this.isBannerVisible && this.bannerChannelKey !== (this.channels[this.currentChannelIndex] || {}).key) {
                        this.confirmBannerTune();
                    } else {
                        this.handleOkPress();
                    }
                    break;
                case 'back':
                    this.hideBanner();
                    break;
                case 'ch_up': this.channelUp(); break;
                case 'ch_down': this.channelDown(); break;
                case 'vol_up': this.volumeUp(); break;
                case 'vol_down': this.volumeDown(); break;
                case 'mute': this.toggleMute(); break;
                case 'info': this.toggleBanner(); break;
                case 'guide': this.toggleGuide(); break;
                case 'play_pause': this.togglePlayback(); break;
                case 'red': this.openVod(); break;
                case 'green': this.openPlaylistModal(); break;
                case 'yellow': this.toggleFavoriteCurrent(); break;
                case 'blue': this.toggleMiniGuide(); break;
                case 'settings':
                    if (this.profileHasColors()) this.openSettings('account');
                    else this.toggleQuickActions(true);
                    break;
                default: break;
            }
        }

        handleOkPress() {
            if (!this.isPowerOn) return;
            if (this.isBannerVisible) {
                if (this.bannerChannelKey !== (this.channels[this.currentChannelIndex] || {}).key) {
                    this.confirmBannerTune();
                } else {
                    this.hideBanner();
                }
            } else {
                const ch = this.channels[this.currentChannelIndex];
                this.bannerChannelKey = ch ? ch.key : null;
                if (ch) this.updateBannerForChannel(ch);
                this.showBanner(5000);
            }
        }

        bindKeyboard() {
            window.addEventListener('keydown', (e) => {
                const target = e.target;
                if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
                    if (e.key === 'Escape') {
                        e.preventDefault();
                        target.blur();
                        this.focusLoginIndex(this.loginFocusIndex);
                    } else if (e.key === 'Enter' && target.closest && target.closest('#modal-login')) {
                        e.preventDefault();
                        this.handleLoginConnect();
                    }
                    return;
                }

                const key = e.key || '';
                const code = e.keyCode || e.which || 0;

                if (this.handleRemoteCapture(key, code)) {
                    e.preventDefault();
                    return;
                }

                if (/^[0-9]$/.test(key) && !e.ctrlKey && !e.altKey && !e.metaKey) {
                    e.preventDefault();
                    this.dialDigit(key);
                    return;
                }
                if (code >= 7 && code <= 16) {
                    e.preventDefault();
                    this.dialDigit(String(code - 7));
                    return;
                }

                if (key === 'F1' || key === 'F2' || key === 'F3' || key === 'F4') {
                    e.preventDefault();
                }

                const action = this.resolveRemoteAction(key, code);
                if (!action) return;

                if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' ', 'Spacebar'].includes(key)) {
                    // Teclas normais não precisam de preventDefault geral
                }

                if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Enter', ' ', 'Escape'].includes(key)) {
                    e.preventDefault();
                }

                this.dispatchRemoteAction(action);
            });
        }

        handleRealRemoteKey(key, keyCode) {
            if (this.handleRemoteCapture(key, keyCode)) return;

            const active = document.activeElement;
            if (active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA')) {
                const inputAction = this.resolveRemoteAction(key, keyCode);
                if (inputAction === 'back') {
                    // Voltar dentro de um campo apenas fecha o teclado.
                    active.blur();
                    this.focusLoginIndex(this.loginFocusIndex);
                    return;
                }
            }

            const action = this.resolveRemoteAction(key, keyCode);
            this.dispatchRemoteAction(action);
        }

        bindRealRemoteListener() {
            const onMessage = (event) => {
                try {
                    let payload = event.data;
                    if (typeof payload === 'string') payload = JSON.parse(payload);
                    if (!payload || !payload.type) return;

                    if (payload.type === 'KEY_EVENT') {
                        this.handleRealRemoteKey(payload.key, payload.keyCode);
                    } else if (payload.type === 'HTTP_RESPONSE') {
                        if (typeof window.__aquanetNativeHttpResolve === 'function') {
                            window.__aquanetNativeHttpResolve(payload);
                        }
                    }
                } catch (e) {}
            };

            window.addEventListener('message', onMessage);
            document.addEventListener('message', onMessage);
        }

        /* =================================================================
         * INTERAÇÕES / UI
         * ================================================================= */

        bindOSDInteractions() {
            const bind = (id, fn) => {
                const el = document.getElementById(id);
                if (el) el.addEventListener('click', fn);
            };

            bind('hint-red-vod', () => this.openVod());
            bind('hint-green-playlist', () => this.openPlaylistModal());
            bind('hint-options', () => this.toggleFavoriteCurrent());
            bind('hint-mini-guide', () => this.toggleMiniGuide());
            bind('hint-quick-actions', () => this.toggleQuickActions(true));
            bind('epg-hint-quick-actions', () => this.toggleQuickActions(true));
            bind('btn-banner-settings', () => {
                if (this.profileHasColors()) this.openSettings('account');
                else this.toggleQuickActions(true);
            });

            const quickList = document.getElementById('quick-actions-list');
            if (quickList) {
                quickList.addEventListener('click', (e) => {
                    const btn = e.target.closest('[data-quick-action]');
                    if (btn) this.runQuickAction(btn.getAttribute('data-quick-action'));
                });
            }
            bind('btn-quick-actions-close', () => this.toggleQuickActions(false));

            bind('epg-hint-red', () => this.openVod());
            bind('epg-hint-green', () => this.openPlaylistModal());
            bind('epg-hint-yellow', () => this.toggleReminderForSelected());
            bind('epg-hint-blue', () => this.openSettings('account'));

            const bar = document.getElementById('epg-playlist-bar');
            if (bar) {
                bar.addEventListener('click', (e) => {
                    const btn = e.target.closest('[data-playlist]');
                    if (btn) this.setPlaylist(btn.getAttribute('data-playlist'));
                });
            }

            const bannerTopRow = document.querySelector('.banner-top-row');
            if (bannerTopRow) {
                bannerTopRow.addEventListener('click', (e) => {
                    if (e.target.closest('#btn-banner-settings')) return;
                    if (this.isBannerVisible && this.bannerChannelKey !== (this.channels[this.currentChannelIndex] || {}).key) {
                        this.confirmBannerTune();
                    }
                });
            }
        }

        bindPlaylistModal() {
            if (!this.modalPlaylist) return;

            const cancel = document.getElementById('btn-cancel-playlist');
            if (cancel) cancel.addEventListener('click', () => this.closePlaylistModal());

            const confirm = document.getElementById('btn-confirm-playlist');
            if (confirm) confirm.addEventListener('click', () => this.confirmPlaylistSelection());
        }

        bindReminderPopup() {
            const watch = document.getElementById('reminder-watch');
            if (watch) watch.addEventListener('click', () => this.watchReminder());

            const dismiss = document.getElementById('reminder-dismiss');
            if (dismiss) dismiss.addEventListener('click', () => this.hideReminderPopup());
        }

        togglePower() {
            this.isPowerOn = !this.isPowerOn;

            if (this.isPowerOn) {
                this.tvCanvas.style.filter = 'none';
                if (this.customVideo) this.customVideo.style.visibility = 'visible';
                this.tuneChannelByIndex(this.currentChannelIndex, true);
                this.showBanner(4000);
            } else {
                this.hideLoadingSpinner();
                if (this.channelLoadTimeout) {
                    clearTimeout(this.channelLoadTimeout);
                    this.channelLoadTimeout = null;
                }
                this.hideBanner();
                this.closeGuide();
                this.closeMiniGuide();
                this.closeVod();
                this.closeSettings();
                this.closePlaylistModal();
                this.stopVideoElement();
                const ctx = this.tvCanvas.getContext('2d');
                ctx.fillStyle = '#000000';
                ctx.fillRect(0, 0, this.tvCanvas.width, this.tvCanvas.height);
                this.tvCanvas.style.filter = 'brightness(0)';
            }
        }

        updateClock() {
            const now = new Date();
            const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
            const dayStr = days[now.getDay()];
            const month = now.getMonth() + 1;
            const date = now.getDate();

            let hours = now.getHours();
            const ampm = hours >= 12 ? 'p' : 'a';
            hours = hours % 12;
            hours = hours || 12;
            const minutes = String(now.getMinutes()).padStart(2, '0');

            const bannerTimeEl = document.getElementById('banner-current-time');
            if (bannerTimeEl) bannerTimeEl.innerText = `${dayStr} ${month}/${date} ${hours}:${minutes}${ampm}`;

            const epgTimeEl = document.getElementById('epg-current-time');
            if (epgTimeEl) epgTimeEl.innerText = `${dayStr} ${hours}:${minutes}${ampm}`;

            const epgDateEl = document.getElementById('epg-date-label');
            if (epgDateEl) {
                const ptDays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
                epgDateEl.innerText = `${ptDays[now.getDay()]} ${String(date).padStart(2, '0')}/${String(month).padStart(2, '0')}`;
            }

            const loginClockEl = document.getElementById('modal-login-clock');
            if (loginClockEl) loginClockEl.innerText = `${hours}:${minutes} ${ampm.toUpperCase()}`;

            const hourHand = document.getElementById('clock-hour-hand');
            const minHand = document.getElementById('clock-minute-hand');
            if (hourHand && minHand) {
                const hDeg = ((now.getHours() % 12) + now.getMinutes() / 60) * 30;
                const mDeg = now.getMinutes() * 6;
                const hRad = (hDeg - 90) * (Math.PI / 180);
                const mRad = (mDeg - 90) * (Math.PI / 180);
                hourHand.setAttribute('x2', (20 + 7 * Math.cos(hRad)).toFixed(1));
                hourHand.setAttribute('y2', (20 + 7 * Math.sin(hRad)).toFixed(1));
                minHand.setAttribute('x2', (20 + 10 * Math.cos(mRad)).toFixed(1));
                minHand.setAttribute('y2', (20 + 10 * Math.sin(mRad)).toFixed(1));
            }
        }

        renderRemindersList() {
            const container = document.getElementById('settings-reminders-list');
            if (!container) return;

            const reminders = this.store.getReminders()
                .slice()
                .sort((a, b) => new Date(a.start) - new Date(b.start));

            if (!reminders.length) {
                container.innerHTML = '<div class="settings-help">Nenhum programa agendado.</div>';
                return;
            }

            container.innerHTML = reminders.map(reminder => `
                <div class="reminder-row">
                    <span>${escapeHtml(reminder.title)}<br><small>${escapeHtml(reminder.channelNumber || '')} ${escapeHtml(reminder.channelName || '')} - ${escapeHtml(formatDateFull(reminder.start))}</small></span>
                    <button type="button" data-remove-reminder="${escapeHtml(reminder.id)}">Cancelar</button>
                </div>
            `).join('');

            container.querySelectorAll('[data-remove-reminder]').forEach(btn => {
                btn.addEventListener('click', () => {
                    this.store.removeReminder(btn.getAttribute('data-remove-reminder'));
                    this.renderRemindersList();
                    if (this.isGuideOpen) {
                        this.buildEPGGrid();
                        this.updateEPGSelection();
                    }
                });
            });
        }

        /* =================================================================
         * TOQUES / GESTOS
         * ================================================================= */

        bindTouchControls() {
            const target = this.tvCanvas ? this.tvCanvas.parentElement : null;
            if (!target) return;

            let startX = 0;
            let startY = 0;
            let startTime = 0;
            let isSwiping = false;
            let lastTapTime = 0;
            let longPressTimer = null;
            let isLongPress = false;
            let isTwoFinger = false;

            target.addEventListener('touchstart', (e) => {
                if (e.target.closest('#modal-login') || e.target.closest('#modal-playlist') || e.target.closest('#modal-vod') || e.target.closest('#modal-settings') || e.target.closest('#reminder-popup')) {
                    return;
                }

                if (e.touches.length === 2) {
                    isTwoFinger = true;
                    if (longPressTimer) clearTimeout(longPressTimer);
                    return;
                }

                if (e.touches.length === 1) {
                    startX = e.touches[0].clientX;
                    startY = e.touches[0].clientY;
                    startTime = Date.now();
                    isSwiping = true;
                    isLongPress = false;
                    isTwoFinger = false;

                    if (longPressTimer) clearTimeout(longPressTimer);
                    longPressTimer = setTimeout(() => {
                        isLongPress = true;
                        if (this.isGuideOpen) this.closeGuide();
                        else this.openGuide();
                    }, 500);
                }
            }, { passive: true });

            target.addEventListener('touchmove', (e) => {
                if (!isSwiping || e.touches.length !== 1) return;
                const deltaY = Math.abs(e.touches[0].clientY - startY);
                const deltaX = Math.abs(e.touches[0].clientX - startX);
                if (deltaY > 12 || deltaX > 12) {
                    if (longPressTimer) {
                        clearTimeout(longPressTimer);
                        longPressTimer = null;
                    }
                }
                if (deltaY > 10 || deltaX > 10) {
                    if (e.cancelable) e.preventDefault();
                }
            }, { passive: false });

            target.addEventListener('touchend', (e) => {
                if (longPressTimer) {
                    clearTimeout(longPressTimer);
                    longPressTimer = null;
                }

                if (isTwoFinger) {
                    isTwoFinger = false;
                    if (Date.now() - startTime < 450) this.toggleGuide();
                    return;
                }

                if (isLongPress) {
                    isLongPress = false;
                    return;
                }

                if (!isSwiping) return;
                isSwiping = false;

                const touch = e.changedTouches[0];
                const diffX = touch.clientX - startX;
                const diffY = touch.clientY - startY;
                const absX = Math.abs(diffX);
                const absY = Math.abs(diffY);
                const duration = Date.now() - startTime;
                const screenW = window.innerWidth;
                const screenH = window.innerHeight;

                if (startX < 50 && diffX > 55 && absX > absY) {
                    if (!this.isMiniGuideOpen && !this.isGuideOpen) this.openMiniGuide();
                    return;
                }
                if (startX > (screenW - 60) && diffX < -45 && absX > absY) {
                    if (this.isGuideOpen) this.closeGuide();
                    else this.openGuide();
                    return;
                }
                if (startY > (screenH - 75) && diffY < -40 && absY > absX) {
                    if (!this.isGuideOpen) this.openGuide();
                    return;
                }
                if (startY < 75 && diffY > 40 && absY > absX) {
                    if (this.isGuideOpen) this.closeGuide();
                    else this.openGuide();
                    return;
                }

                if (absX > 50 && absX > absY) {
                    if (diffX > 0) this.dispatchRemoteAction('right');
                    else this.dispatchRemoteAction('left');
                    return;
                }

                if (absY > 40 && absY > absX) {
                    const isLeftSide = startX < (screenW * 0.45);
                    if (isLeftSide && !this.isGuideOpen && !this.isMiniGuideOpen) {
                        if (diffY < 0) this.volumeUp();
                        else this.volumeDown();
                    } else {
                        if (diffY < 0) this.dispatchRemoteAction('up');
                        else this.dispatchRemoteAction('down');
                    }
                    return;
                }

                if (absX < 20 && absY < 20 && duration < 350) {
                    const now = Date.now();
                    if (now - lastTapTime < 320) {
                        this.toggleCRT();
                        lastTapTime = 0;
                    } else {
                        lastTapTime = now;
                        setTimeout(() => {
                            if (lastTapTime === now) {
                                if (this.isGuideOpen) this.guideSelectCurrent();
                                else if (this.isMiniGuideOpen) this.miniGuideSelectCurrent();
                                else this.toggleBanner();
                            }
                        }, 250);
                    }
                }
            }, { passive: true });
        }
    }

    window.addEventListener('DOMContentLoaded', () => {
        window.tvApp = new RetroTVController();
    });
})();

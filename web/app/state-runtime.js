/**
 * Aquanet TV - Inicialização de estado do controlador.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
        setupRuntimeState() {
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
            this.guidePlaylistFocus = -1;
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
            this.vodHeaderFocus = 0;
            this.vodPageFocus = 0;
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
            this.isRemoteLearnOpen = false;
            this.remoteLearnKey = '';
            this.remoteLearnCode = 0;
            this.remoteLearnIndex = 0;
            this.remoteLearnId = '';

            // Lembretes
            this.isReminderOpen = false;
            this.activeReminder = null;
            this.reminderFocusIndex = 0;
            this.reminderLoop = null;

            // Playlist modal
            this.isPlaylistModalOpen = false;
            this.modalSelectedPlaylist = 'all';
            this.playlistModalCursor = 0;

            // Login
            this.activeLoginTab = 'xtream';
            this.loginFocusIndex = 0;

            // Power
            this.isPowerOn = true;

            // Feed generators
            this.tvFeed = new window.TVFeedGenerator(this.tvCanvas);
            this.pipFeed = new window.TVFeedGenerator(this.pipCanvas);
        }
    });
})();

/**
 * Aquanet TV - Controlador: theme.
 */
(function () {
    'use strict';

    const { asset } = window.AquanetAppContext;
    const THEMES = ['aquanet', 'dorfic', 'frutiger', 'yellowaero', 'redaero', 'cyber', 'neobrutalism'];

    function normalizeTheme(id) {
        return THEMES.indexOf(id) >= 0 ? id : 'aquanet';
    }

    Object.assign(window.RetroTVController.prototype, {
            applyTheme() {
                const theme = normalizeTheme(this.themeId);
                this.themeId = theme;
                const root = document.documentElement;
                if (!root) return;
                THEMES.forEach(id => {
                    if (id !== 'aquanet') root.classList.toggle('theme-' + id, theme === id);
                });
                root.setAttribute('data-theme', theme);
                this.applyThemeIcons();
                document.querySelectorAll('#theme-grid [data-theme-choice]').forEach(card => {
                    const active = card.getAttribute('data-theme-choice') === theme;
                    card.classList.toggle('active', active);
                    card.setAttribute('aria-pressed', active ? 'true' : 'false');
                });
            },
    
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
            },
    
            setTheme(id) {
                const next = normalizeTheme(id);
                if (next === this.themeId) return;
                this.themeId = next;
                this.applyTheme();
                this.store.saveSettings({ theme: this.themeId });
                this.focusSettingsIndex();
            }
    });
})();

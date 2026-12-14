/**
 * Aquanet TV - Constantes, ícones e helpers compartilhados do controlador.
 */
(function () {
    'use strict';

    const GUIDE_WINDOW_SIZE = 16;
    const MINI_WINDOW_SIZE = 60;

    const REMOTE_ACTION_DEFS = [
        { id: 'up' },
        { id: 'down' },
        { id: 'left' },
        { id: 'right' },
        { id: 'ok' },
        { id: 'back' },
        { id: 'ch_up' },
        { id: 'ch_down' },
        { id: 'vol_up' },
        { id: 'vol_down' },
        { id: 'mute' },
        { id: 'info' },
        { id: 'guide' },
        { id: 'play_pause' },
        { id: 'red' },
        { id: 'green' },
        { id: 'yellow' },
        { id: 'blue' },
        { id: 'settings' }
    ];

    function t(key, vars) {
        const i18n = window.AquanetI18n;
        return i18n ? i18n.t(key, vars) : key;
    }

    function remoteActions() {
        return REMOTE_ACTION_DEFS.map(def => ({
            id: def.id,
            label: t('remote.actions.' + def.id + '.label'),
            hint: t('remote.actions.' + def.id + '.hint')
        }));
    }

    // Ícones alternativos por tema (web/icons/dorfic, yellowaero, redaero, cyber,
    // neobrutalism).
    // Só entram em cena quando a classe theme-<tema> está no <html>; o resto
    // continua em icons/.
    const THEME_ICONS = {
        dorfic: {
            'aquanet-nosignal-1.png': true,
            'aquanet-nosignal-2.png': true,
            'volume-max.png': true,
            'volume-med.png': true,
            'volume-min.png': true,
            'volume-zero.png': true
        },
        yellowaero: {
            'aquanet-nosignal-1.png': true,
            'aquanet-nosignal-2.png': true,
            'volume-max.png': true,
            'volume-med.png': true,
            'volume-min.png': true,
            'volume-zero.png': true
        },
        redaero: {
            'aquanet-nosignal-1.png': true,
            'aquanet-nosignal-2.png': true,
            'volume-max.png': true,
            'volume-med.png': true,
            'volume-min.png': true,
            'volume-zero.png': true
        },
        cyber: {
            'aquanet-nosignal-1.png': true,
            'aquanet-nosignal-2.png': true,
            'volume-max.png': true,
            'volume-med.png': true,
            'volume-min.png': true,
            'volume-zero.png': true
        },
        neobrutalism: {
            'aquanet-nosignal-1.png': true,
            'aquanet-nosignal-2.png': true,
            'volume-max.png': true,
            'volume-med.png': true,
            'volume-min.png': true,
            'volume-zero.png': true
        }
    };

    // Tema de ícones ativo, lido da classe do <html> ("dorfic", "yellowaero"...).
    function activeIconTheme() {
        if (typeof document === 'undefined' || !document.documentElement) return null;
        const list = document.documentElement.classList;
        return Object.keys(THEME_ICONS).filter(id => list.contains('theme-' + id))[0] || null;
    }

    function isDorficTheme() {
        return activeIconTheme() === 'dorfic';
    }

    function themeIcon(name) {
        const theme = activeIconTheme();
        return (theme && THEME_ICONS[theme][name]) ? theme + '/' + name : name;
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

    // Dígito a partir do keyCode, para quando a tecla chega sem nome (controles
    // de TV). Os códigos 7..16 são do Android TV, mas no navegador colidem com
    // Backspace/Tab/Enter (13 = Enter); por isso só valem 48..57 e 96..105.
    function digitKeyFromCode(code) {
        const c = Number(code) || 0;
        if (c >= 48 && c <= 57) return String(c - 48);
        if (c >= 96 && c <= 105) return String(c - 96);
        return null;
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
        return window.AquanetI18n ? window.AquanetI18n.formatUnixDate(value) : '';
    }

    function formatDateFull(value) {
        return window.AquanetI18n ? window.AquanetI18n.formatDateTime(value) : '';
    }

    window.AquanetAppContext = {
        GUIDE_WINDOW_SIZE,
        MINI_WINDOW_SIZE,
        get REMOTE_ACTIONS() { return remoteActions(); },
        THEME_ICONS,
        activeIconTheme,
        isDorficTheme,
        themeIcon,
        asset,
        profileImage,
        CHANNEL_LOGO_FALLBACK,
        CHANNEL_LOGO_ATTR,
        padChannel,
        digitKeyFromCode,
        escapeHtml,
        formatUnixDate,
        formatDateFull
    };
})();

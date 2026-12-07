/**
 * Aquanet TV - Constantes, ícones e helpers compartilhados do controlador.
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

    window.AquanetAppContext = {
        GUIDE_WINDOW_SIZE,
        MINI_WINDOW_SIZE,
        REMOTE_ACTIONS,
        DORFIC_ICONS,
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

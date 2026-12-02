/**
 * Aquanet TV - Catálogo de perfis e perguntas de detecção do controle.
 */
(function () {
    'use strict';

    const PROBES = [
        {
            id: 'ok',
            actionId: 'ok',
            label: 'OK',
            weight: 1,
            miss: 2,
            question: 'Pressione o botão central (OK) do seu controle.',
            help: 'Costuma ser o centro do direcional. Se a tecla for detectada, o próximo passo abre sozinho.'
        },
        {
            id: 'back',
            actionId: 'back',
            label: 'Voltar',
            weight: 1,
            miss: 2,
            question: 'Agora pressione o botão de Voltar do seu controle.',
            help: 'Também pode aparecer como "Exit", "Return" ou uma seta curvada.'
        },
        {
            id: 'menu',
            actionId: 'settings',
            label: 'Menu / Engrenagem',
            weight: 2,
            miss: 3,
            question: 'Pressione o botão Menu (ou a engrenagem) do seu controle.',
            help: 'No Fire TV é o botão de três linhas, ao lado do Voltar.'
        },
        {
            id: 'red',
            actionId: 'red',
            label: 'Botão vermelho',
            weight: 4,
            miss: 4,
            question: 'Pressione o botão vermelho (o primeiro dos coloridos).',
            help: 'Controles de TV Box completos têm quatro botões coloridos abaixo do teclado numérico.'
        },
        {
            id: 'play',
            actionId: 'play_pause',
            label: 'Play / Pause',
            weight: 2,
            miss: 3,
            question: 'Pressione Play / Pause (o triângulo).',
            help: 'Controles simples de TV Box normalmente não têm teclas de mídia.'
        }
    ];

    const PROFILES = [
        {
            id: 'padrao',
            name: 'Padrão Aquanet',
            short: 'Padrão',
            image: 'aquanet.png',
            description: 'Comportamento atual do app: D-pad, volume, canais e botões coloridos. Use este perfil se você não souber qual é o seu controle.',
            fallback: true,
            capabilities: { colors: true, numbers: true, channel: true, volume: true, media: true },
            actions: ['up', 'down', 'left', 'right', 'ok', 'back', 'ch_up', 'ch_down', 'vol_up', 'vol_down', 'mute', 'info', 'guide', 'play_pause', 'red', 'green', 'yellow', 'blue', 'settings'],
            keyLabels: {},
            expects: { ok: 'yes', back: 'yes', menu: 'maybe', red: 'yes', play: 'maybe' }
        },
        {
            id: 'generico',
            name: 'TV Box Genérico',
            short: 'Genérico',
            image: 'generico.png',
            description: 'Controle completo de TV Box: teclado numérico, canal +/−, volume e os quatro botões coloridos.',
            capabilities: { colors: true, numbers: true, channel: true, volume: true, media: true },
            actions: ['up', 'down', 'left', 'right', 'ok', 'back', 'ch_up', 'ch_down', 'vol_up', 'vol_down', 'mute', 'info', 'guide', 'play_pause', 'red', 'green', 'yellow', 'blue', 'settings'],
            keyLabels: {},
            expects: { ok: 'yes', back: 'yes', menu: 'yes', red: 'yes', play: 'maybe' }
        },
        {
            id: 'firetv',
            name: 'Fire TV / Stick',
            short: 'Fire TV',
            image: 'firetv.png',
            description: 'Sem botões coloridos, sem números e sem canal +/−. Tem Voltar, Home, Menu e teclas de mídia.',
            capabilities: { colors: false, numbers: false, channel: false, volume: false, media: true },
            actions: ['up', 'down', 'left', 'right', 'ok', 'back', 'play_pause', 'settings'],
            keyLabels: { settings: 'Menu / 82', play_pause: 'Play / 85' },
            expects: { ok: 'yes', back: 'yes', menu: 'yes', red: 'no', play: 'yes' }
        },
        {
            id: 'simples',
            name: 'TV Box Simples',
            short: 'Simples',
            image: 'simples.png',
            description: 'D-pad, Voltar e Menu, com volume e mudo, mas sem botões coloridos, números ou teclas de mídia.',
            capabilities: { colors: false, numbers: false, channel: false, volume: true, media: false },
            actions: ['up', 'down', 'left', 'right', 'ok', 'back', 'vol_up', 'vol_down', 'mute', 'settings'],
            keyLabels: { settings: 'Engrenagem / 82', mute: 'Mudo / 164' },
            expects: { ok: 'yes', back: 'yes', menu: 'yes', red: 'no', play: 'no' }
        }
    ];

    const FALLBACK_ID = 'padrao';
    const MIN_SCORE = 4;
    const MAX_SCORE = 10;

    window.AquanetRemoteCatalog = {
        PROBES: PROBES,
        PROFILES: PROFILES,
        FALLBACK_ID: FALLBACK_ID,
        MIN_SCORE: MIN_SCORE,
        MAX_SCORE: MAX_SCORE
    };
})();

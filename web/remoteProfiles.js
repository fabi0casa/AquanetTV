/**
 * Aquanet TV - Perfis de controle remoto
 * Modelo de capacidades + templates de teclas + deteccao aproximada por perguntas.
 * Nao depende do app.js: so descreve perfis e calcula pontuacao.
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
            image: 'generico.png',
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

    function getProfile(id) {
        return PROFILES.find(profile => profile.id === id) || null;
    }

    function resolveProfile(id) {
        return getProfile(id) || getProfile(FALLBACK_ID);
    }

    function list() {
        return PROFILES.slice();
    }

    function probes() {
        return PROBES.slice();
    }

    function probeFor(id) {
        return PROBES.find(probe => probe.id === id) || null;
    }

    function actionIdForProbe(id) {
        const probe = probeFor(id);
        return probe ? probe.actionId : null;
    }

    function hasColors(profile) {
        const target = profile || resolveProfile(FALLBACK_ID);
        return !target.capabilities || target.capabilities.colors !== false;
    }

    function capabilityTags(profile) {
        const target = profile || resolveProfile(FALLBACK_ID);
        const caps = target.capabilities || {};
        return [
            { key: 'colors', label: 'Botões coloridos', on: caps.colors !== false },
            { key: 'numbers', label: 'Números', on: caps.numbers !== false },
            { key: 'channel', label: 'Canal +/−', on: Boolean(caps.channel) },
            { key: 'volume', label: 'Volume', on: Boolean(caps.volume) },
            { key: 'media', label: 'Mídia', on: Boolean(caps.media) }
        ];
    }

    function isActionAvailable(profile, actionId) {
        const target = profile || resolveProfile(FALLBACK_ID);
        if (!Array.isArray(target.actions)) return true;
        return target.actions.indexOf(actionId) !== -1;
    }

    function scoreProfile(profile, answers) {
        let score = 0;
        const detail = [];

        PROBES.forEach(probe => {
            const answer = answers ? answers[probe.id] : null;
            if (!answer || !answer.verdict || answer.verdict === 'unknown') {
                detail.push({ probe: probe.id, points: 0, reason: 'ignorado' });
                return;
            }

            const expects = (profile.expects && profile.expects[probe.id]) || 'maybe';
            const said = answer.verdict === 'yes';
            let points = 0;

            if (expects === 'maybe') {
                points = said ? 1 : 1;
            } else if (expects === 'yes') {
                points = said ? probe.weight : -probe.miss;
            } else if (said) {
                points = -probe.miss;
            } else {
                points = Math.max(1, Math.round(probe.weight / 2));
            }

            score += points;
            detail.push({ probe: probe.id, points: points, reason: said ? 'disse sim' : 'disse não' });
        });

        return { score: score, detail: detail };
    }

    /**
     * @param {Object} answers mapa probeId -> {verdict: 'yes'|'no'|'unknown', key, code}
     * @param {string} currentId perfil ativo antes da deteccao
     */
    function detect(answers, currentId) {
        const ranking = PROFILES.map(profile => {
            const result = scoreProfile(profile, answers);
            return {
                id: profile.id,
                name: profile.name,
                score: Math.max(0, result.score),
                rawScore: result.score,
                detail: result.detail
            };
        }).sort((a, b) => b.score - a.score || PROFILES.findIndex(p => p.id === a.id) - PROFILES.findIndex(p => p.id === b.id));

        const best = ranking[0] || null;
        const second = ranking[1] || null;
        const clearWinner = Boolean(best) && best.score >= MIN_SCORE && (!second || best.score > second.score);
        const confidence = best ? Math.max(0, Math.min(100, Math.round((best.score / MAX_SCORE) * 100))) : 0;

        return {
            bestId: clearWinner ? best.id : null,
            applyId: clearWinner ? best.id : null,
            confidence: confidence,
            currentId: currentId || null,
            ranking: ranking
        };
    }

    window.AquanetRemoteProfiles = {
        FALLBACK_ID: FALLBACK_ID,
        PROFILES: PROFILES,
        list: list,
        getProfile: getProfile,
        resolveProfile: resolveProfile,
        probes: probes,
        probeFor: probeFor,
        actionIdForProbe: actionIdForProbe,
        hasColors: hasColors,
        capabilityTags: capabilityTags,
        isActionAvailable: isActionAvailable,
        detect: detect
    };
})();

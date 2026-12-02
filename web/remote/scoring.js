/**
 * Aquanet TV - Consulta de perfis e pontuação da detecção.
 */
(function () {
    'use strict';

    const { PROBES, PROFILES, FALLBACK_ID, MIN_SCORE, MAX_SCORE } = window.AquanetRemoteCatalog;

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
     * @param {string} currentId perfil ativo antes da detecção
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
    window.AquanetRemoteLogic = {
        getProfile: getProfile,
        resolveProfile: resolveProfile,
        list: list,
        probes: probes,
        probeFor: probeFor,
        actionIdForProbe: actionIdForProbe,
        hasColors: hasColors,
        capabilityTags: capabilityTags,
        isActionAvailable: isActionAvailable,
        detect: detect
    };
})();

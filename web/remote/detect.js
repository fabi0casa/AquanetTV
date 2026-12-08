/**
 * Aquanet TV - Detecção do controle por fingerprint de teclas.
 * Compara o código físico recebido com a tabela de cada keymap.
 */
(function () {
    'use strict';

    const { KEYMAPS, MODELS, keymapIdForPlatform, likelyModelFor } = window.AquanetRemoteCatalog;

    const SPECIFIC = { 'lg-webos': 2, 'samsung-tizen': 2, 'android-tv': 1, 'fire-tv': 1 };

    function normalizeKey(key) {
        return String(key || '').toLowerCase();
    }

    function normalizeCode(code) {
        return Number(code) || 0;
    }

    function keysOf(binding) {
        if (Array.isArray(binding.keys)) return binding.keys.map(normalizeKey);
        const single = normalizeKey(binding.key);
        return single ? [single] : [];
    }

    function codesOf(binding) {
        if (Array.isArray(binding.codes)) return binding.codes.map(normalizeCode);
        const single = normalizeCode(binding.code);
        return single ? [single] : [];
    }

    function actionFor(keymap, key, code) {
        if (!keymap || !keymap.bindings) return null;
        const k = normalizeKey(key);
        const c = normalizeCode(code);
        const actions = Object.keys(keymap.bindings);
        for (let i = 0; i < actions.length; i++) {
            const binding = keymap.bindings[actions[i]];
            if (!binding) continue;
            if (c && codesOf(binding).indexOf(c) !== -1) return actions[i];
            if (k && k !== 'unidentified' && keysOf(binding).indexOf(k) !== -1) return actions[i];
        }
        return null;
    }

    function hasSignature(keymap, code) {
        return Boolean(keymap && keymap.signature && code && keymap.signature.indexOf(code) !== -1);
    }

    function scoreKeymap(keymap, samples, platformId) {
        let score = 0;
        let matched = 0;
        (samples || []).forEach(function (sample) {
            const resolved = actionFor(keymap, sample.key, sample.code);
            if (sample.expected) {
                if (resolved === sample.expected) {
                    score += 4;
                    matched += 1;
                } else if (resolved) {
                    score -= 2;
                }
            } else {
                if (resolved) score += 1;
                if (hasSignature(keymap, normalizeCode(sample.code))) score += 2;
            }
        });
        if (keymap.platforms && keymap.platforms.indexOf(platformId) !== -1) score += 5;
        score += SPECIFIC[keymap.id] || 0;
        if (keymap.id === 'default') score -= 12;
        return { score: score, matched: matched };
    }

    function detect(samples, platformId) {
        const list = samples || [];
        const ranking = MODELS.length ? Object.keys(KEYMAPS).map(function (id) {
            const keymap = KEYMAPS[id];
            const result = scoreKeymap(keymap, list, platformId);
            return {
                keymapId: id,
                family: keymap.family,
                nameKey: keymap.labelKey,
                score: result.score,
                matched: result.matched,
                modelId: (likelyModelFor(id) || {}).id || null
            };
        }).sort(function (a, b) { return b.score - a.score || b.matched - a.matched; }) : [];

        const best = ranking[0] || null;
        const second = ranking[1] || null;
        const platformKeymap = keymapIdForPlatform(platformId);
        const clearWinner = Boolean(best) &&
            best.keymapId !== 'default' &&
            best.score >= 6 &&
            (!second || best.score >= second.score + 2);
        const fallbackKeymap = !clearWinner && platformKeymap ? platformKeymap : null;
        const keymapId = clearWinner ? best.keymapId : fallbackKeymap;
        const model = keymapId ? (likelyModelFor(keymapId) || null) : null;
        const maxScore = list.length * 6 + 7;
        let confidence = 0;
        if (keymapId) {
            confidence = clearWinner
                ? Math.max(45, Math.min(100, Math.round((best.score / maxScore) * 100)))
                : 55;
        }

        return {
            bestId: model ? model.id : null,
            applyId: model ? model.id : null,
            bestKeymapId: keymapId || null,
            confidence: confidence,
            samples: list.length,
            ranking: ranking
        };
    }

    window.AquanetRemoteDetect = {
        actionFor: actionFor,
        detect: detect
    };
})();

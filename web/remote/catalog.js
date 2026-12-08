/**
 * Aquanet TV - Consulta do catálogo de keymaps e modelos.
 */
(function () {
    'use strict';

    const KEYMAPS = window.AquanetRemoteKeymaps || {};
    const MODELS = window.AquanetRemoteModels || [];
    const FALLBACK_ID = 'padrao';

    const FAMILIES = [
        { id: 'default', labelKey: 'remote.families.default' },
        { id: 'lg', labelKey: 'remote.families.lg' },
        { id: 'samsung', labelKey: 'remote.families.samsung' },
        { id: 'android', labelKey: 'remote.families.android' },
        { id: 'firetv', labelKey: 'remote.families.firetv' },
        { id: 'box', labelKey: 'remote.families.box' },
        { id: 'simple', labelKey: 'remote.families.simple' }
    ];

    function keymapFor(model) {
        return (model && KEYMAPS[model.keymapId]) || KEYMAPS['generic-box'] || KEYMAPS.default;
    }

    function modelById(id) {
        return MODELS.find(function (model) { return model.id === id; }) || null;
    }

    function modelsByKeymap(keymapId) {
        return MODELS.filter(function (model) { return model.keymapId === keymapId; });
    }

    function modelsByFamily(family) {
        return MODELS.filter(function (model) { return model.family === family; });
    }

    function actionsFor(model) {
        const keymap = keymapFor(model);
        return keymap && keymap.bindings ? Object.keys(keymap.bindings) : [];
    }

    function capabilitiesFor(model) {
        const keymap = keymapFor(model);
        const caps = (keymap && keymap.capabilities) || {};
        // Controle de poucos botões não tem cores, números nem canal, mesmo
        // quando o keymap da família (Samsung, Android TV, LG) tem.
        if (model && model.simple === true) {
            return {
                colors: false,
                numbers: false,
                channel: false,
                volume: caps.volume !== false,
                media: Boolean(caps.media),
                zapsWithArrows: Boolean(keymap && keymap.zapsWithArrows)
            };
        }
        return {
            colors: caps.colors !== false,
            numbers: caps.numbers !== false,
            channel: Boolean(caps.channel),
            volume: caps.volume !== false,
            media: Boolean(caps.media),
            zapsWithArrows: Boolean(keymap && keymap.zapsWithArrows)
        };
    }

    function keymapIdForPlatform(platformId) {
        if (platformId === 'webos') return 'lg-webos';
        if (platformId === 'tizen') return 'samsung-tizen';
        if (platformId === 'android') return 'android-tv';
        if (platformId === 'firetv') return 'fire-tv';
        // Navegador/PC: teclado padrão, que é o mesmo mapa do TV Box genérico.
        return 'generic-box';
    }

    function likelyModelFor(keymapId) {
        const list = modelsByKeymap(keymapId);
        return list.find(function (model) { return model.likely; }) || list[0] || null;
    }

    window.AquanetRemoteCatalog = {
        KEYMAPS: KEYMAPS,
        MODELS: MODELS,
        FAMILIES: FAMILIES,
        FALLBACK_ID: FALLBACK_ID,
        keymapFor: keymapFor,
        modelById: modelById,
        modelsByKeymap: modelsByKeymap,
        modelsByFamily: modelsByFamily,
        actionsFor: actionsFor,
        capabilitiesFor: capabilitiesFor,
        keymapIdForPlatform: keymapIdForPlatform,
        likelyModelFor: likelyModelFor
    };
})();

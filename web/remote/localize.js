/**
 * Aquanet TV - Modelos localizados do catálogo de controles.
 */
(function () {
    'use strict';

    const catalog = window.AquanetRemoteCatalog;

    function t(key, vars) {
        const i18n = window.AquanetI18n;
        return i18n ? i18n.t(key, vars) : key;
    }

    function customState() {
        const store = window.AquanetStore;
        return store && typeof store.getRemoteProfile === 'function' ? store.getRemoteProfile() : null;
    }

    function customModel() {
        const state = customState();
        const bindings = state && state.customBindings;
        if (!bindings || typeof bindings !== 'object' || !Object.keys(bindings).length) return null;
        const simple = state.customMode === 'simple';
        return {
            id: 'custom',
            family: 'default',
            keymapId: 'custom',
            brand: '',
            model: t('remote.setup.customName'),
            nameKey: 'remote.setup.customName',
            shortKey: 'remote.setup.customShort',
            descriptionKey: 'remote.setup.customDesc',
            image: 'aquanet.png',
            bindings: bindings,
            custom: true,
            capabilities: {
                colors: !simple,
                numbers: !simple,
                channel: !simple,
                volume: true,
                media: !simple,
                zapsWithArrows: simple
            }
        };
    }

    function rawModels() {
        const custom = customModel();
        return custom ? catalog.MODELS.concat([custom]) : catalog.MODELS.slice();
    }

    function localizeModel(model) {
        if (!model) return null;
        const keymap = model.bindings ? null : catalog.keymapFor(model);
        const bindings = model.bindings || (keymap && keymap.bindings) || {};
        const capabilities = model.capabilities || catalog.capabilitiesFor(model);
        return Object.assign({}, model, {
            name: model.nameKey ? t(model.nameKey) : (model.name || [model.brand, model.model].filter(Boolean).join(' ')),
            short: model.shortKey ? t(model.shortKey) : (model.short || model.model),
            description: t(model.descriptionKey || (keymap && keymap.descriptionKey) || ''),
            familyLabel: keymap ? t(keymap.labelKey) : t('remote.families.default'),
            bindings: bindings,
            actions: Object.keys(bindings),
            capabilities: capabilities,
            zapsWithArrows: Boolean(capabilities.zapsWithArrows),
            keyLabels: {}
        });
    }

    window.AquanetRemoteLocalize = {
        customState: customState,
        customModel: customModel,
        rawModels: rawModels,
        localizeModel: localizeModel
    };
})();

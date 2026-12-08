/**
 * Aquanet TV - API pública dos perfis de controle remoto.
 * Mantém o contrato de window.AquanetRemoteProfiles.
 */
(function () {
    'use strict';

    const catalog = window.AquanetRemoteCatalog;
    const detectApi = window.AquanetRemoteDetect;
    const localize = window.AquanetRemoteLocalize;
    const probeApi = window.AquanetRemoteProbes;
    const { KEYMAPS, MODELS, FALLBACK_ID, FAMILIES } = catalog;

    function t(key, vars) {
        const i18n = window.AquanetI18n;
        return i18n ? i18n.t(key, vars) : key;
    }

    function getProfile(id) {
        if (id === 'custom') return localize.localizeModel(localize.customModel());
        return localize.localizeModel(catalog.modelById(id));
    }

    function resolveProfile(id) {
        return getProfile(id) || getProfile(FALLBACK_ID);
    }

    function hasColors(profile) {
        const target = profile || resolveProfile(FALLBACK_ID);
        return !target || !target.capabilities || target.capabilities.colors !== false;
    }

    function capabilityTags(profile) {
        const target = profile || resolveProfile(FALLBACK_ID);
        const caps = (target && target.capabilities) || {};
        return [
            { key: 'colors', label: t('remote.capabilities.colors'), on: caps.colors !== false },
            { key: 'numbers', label: t('remote.capabilities.numbers'), on: caps.numbers !== false },
            { key: 'channel', label: t('remote.capabilities.channel'), on: Boolean(caps.channel) },
            { key: 'volume', label: t('remote.capabilities.volume'), on: Boolean(caps.volume) },
            { key: 'media', label: t('remote.capabilities.media'), on: Boolean(caps.media) }
        ];
    }

    function isActionAvailable(profile, actionId) {
        const target = profile || resolveProfile(FALLBACK_ID);
        if (!target || !Array.isArray(target.actions)) return true;
        return target.actions.indexOf(actionId) !== -1;
    }

    function actionFor(profile, key, code) {
        if (!profile || !profile.bindings) return null;
        return detectApi.actionFor({ bindings: profile.bindings }, key, code);
    }

    function bindingFor(profile, actionId) {
        if (!profile || !profile.bindings) return null;
        return profile.bindings[actionId] || null;
    }

    function detect(samples, platformId) {
        const platform = platformId || (window.AquanetRemotePlatform && window.AquanetRemotePlatform.id) || 'browser';
        const result = detectApi.detect(samples, platform);
        const ranking = result.ranking.map(function (item) {
            return Object.assign({}, item, { name: t(item.nameKey) });
        });
        return Object.assign({}, result, { ranking: ranking });
    }

    function platformKeymap() {
        const platform = (window.AquanetRemotePlatform && window.AquanetRemotePlatform.id) || 'browser';
        return catalog.keymapIdForPlatform(platform);
    }

    window.AquanetRemoteProfiles = {
        FALLBACK_ID: FALLBACK_ID,
        PROFILES: MODELS,
        FAMILIES: FAMILIES,
        KEYMAPS: KEYMAPS,
        list: function () { return localize.rawModels().map(localize.localizeModel); },
        getProfile: getProfile,
        resolveProfile: resolveProfile,
        probes: probeApi.probes,
        probeFor: probeApi.probeFor,
        actionIdForProbe: probeApi.actionIdForProbe,
        hasColors: hasColors,
        capabilityTags: capabilityTags,
        isActionAvailable: isActionAvailable,
        actionFor: actionFor,
        bindingFor: bindingFor,
        detect: detect,
        platformKeymap: platformKeymap,
        modelsForKeymap: catalog.modelsByKeymap,
        families: function () { return FAMILIES.slice(); },
        customModel: localize.customModel
    };
})();

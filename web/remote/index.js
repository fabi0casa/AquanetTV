/**
 * Aquanet TV - API pública dos perfis de controle remoto.
 * Mantém o mesmo contrato de window.AquanetRemoteProfiles.
 */
(function () {
    'use strict';

    const { PROFILES, FALLBACK_ID } = window.AquanetRemoteCatalog;
    const logic = window.AquanetRemoteLogic;

    function t(key, vars) {
        const i18n = window.AquanetI18n;
        return i18n ? i18n.t(key, vars) : key;
    }

    function localizeProfile(profile) {
        if (!profile) return profile;
        const prefix = 'remote.profiles.' + profile.id;
        return Object.assign({}, profile, {
            name: t(prefix + '.name'),
            short: t(prefix + '.short'),
            description: t(prefix + '.description')
        });
    }

    function localizeProbe(probe) {
        if (!probe) return probe;
        const prefix = 'remote.probes.' + probe.id;
        return Object.assign({}, probe, {
            label: probe.id === 'ok' ? 'OK' : t(prefix + '.label'),
            question: t(prefix + '.question'),
            help: t(prefix + '.help')
        });
    }

    function localizeRanking(outcome) {
        if (!outcome || !Array.isArray(outcome.ranking)) return outcome;
        const ranking = outcome.ranking.map(item => {
            const profile = PROFILES.find(p => p.id === item.id);
            return Object.assign({}, item, { name: profile ? t('remote.profiles.' + profile.id + '.name') : item.name });
        });
        return Object.assign({}, outcome, { ranking: ranking });
    }

    window.AquanetRemoteProfiles = {
        FALLBACK_ID: FALLBACK_ID,
        PROFILES: PROFILES,
        list: function () { return logic.list().map(localizeProfile); },
        getProfile: function (id) { return localizeProfile(logic.getProfile(id)); },
        resolveProfile: function (id) { return localizeProfile(logic.resolveProfile(id)); },
        probes: function () { return logic.probes().map(localizeProbe); },
        probeFor: function (id) { return localizeProbe(logic.probeFor(id)); },
        actionIdForProbe: logic.actionIdForProbe,
        hasColors: logic.hasColors,
        capabilityTags: function (profile) {
            return logic.capabilityTags(profile).map(tag => Object.assign({}, tag, {
                label: t('remote.capabilities.' + tag.key)
            }));
        },
        isActionAvailable: logic.isActionAvailable,
        detect: function (answers, currentId) { return localizeRanking(logic.detect(answers, currentId)); }
    };
})();

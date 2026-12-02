/**
 * Aquanet TV - API pública dos perfis de controle remoto.
 * Mantém o mesmo contrato de window.AquanetRemoteProfiles.
 */
(function () {
    'use strict';

    const { PROFILES, FALLBACK_ID } = window.AquanetRemoteCatalog;
    const logic = window.AquanetRemoteLogic;

    window.AquanetRemoteProfiles = {
        FALLBACK_ID: FALLBACK_ID,
        PROFILES: PROFILES,
        list: logic.list,
        getProfile: logic.getProfile,
        resolveProfile: logic.resolveProfile,
        probes: logic.probes,
        probeFor: logic.probeFor,
        actionIdForProbe: logic.actionIdForProbe,
        hasColors: logic.hasColors,
        capabilityTags: logic.capabilityTags,
        isActionAvailable: logic.isActionAvailable,
        detect: logic.detect
    };
})();

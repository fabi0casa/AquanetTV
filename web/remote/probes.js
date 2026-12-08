/**
 * Aquanet TV - Perguntas guiadas da detecção do controle.
 */
(function () {
    'use strict';

    const PROBES = [
        { id: 'back', actionId: 'back' },
        { id: 'ok', actionId: 'ok' },
        { id: 'red', actionId: 'red' },
        { id: 'play', actionId: 'play_pause' }
    ];

    function t(key, vars) {
        const i18n = window.AquanetI18n;
        return i18n ? i18n.t(key, vars) : key;
    }

    function probes() {
        return PROBES.map(function (probe) {
            return Object.assign({}, probe, {
                label: probe.id === 'ok' ? 'OK' : t('remote.probes.' + probe.id + '.label'),
                question: t('remote.probes.' + probe.id + '.question'),
                help: t('remote.probes.' + probe.id + '.help')
            });
        });
    }

    function probeFor(id) {
        return probes().find(function (probe) { return probe.id === id; }) || null;
    }

    function actionIdForProbe(id) {
        const probe = PROBES.find(function (item) { return item.id === id; });
        return probe ? probe.actionId : null;
    }

    window.AquanetRemoteProbes = {
        PROBES: PROBES,
        probes: probes,
        probeFor: probeFor,
        actionIdForProbe: actionIdForProbe
    };
})();

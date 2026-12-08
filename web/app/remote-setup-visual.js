/**
 * Aquanet TV - Visual do controle no assistente manual.
 * O controle é o componente HTML/CSS do Aquanet; as teclas acendem por data-hotspot.
 */
(function () {
    'use strict';

    const ACTIONS_FULL = [
        'up', 'down', 'left', 'right', 'ok', 'back',
        'vol_up', 'vol_down', 'mute', 'ch_up', 'ch_down',
        'info', 'guide', 'play_pause',
        'red', 'green', 'yellow', 'blue', 'settings'
    ];

    const ACTIONS_SIMPLE = [
        'up', 'down', 'left', 'right', 'ok', 'back',
        'vol_up', 'vol_down', 'mute', 'settings'
    ];

    // Teclas que o controle não tem: aparecem como chips logo abaixo dele.
    const CHIPS = ['play_pause'];

    // Cada modelo diz se é simples (poucos botões) ou completo em models.js;
    // o keymap é compartilhado por modelos bem diferentes.
    function isSimpleProfile(profile) {
        if (!profile) return false;
        if (typeof profile.simple === 'boolean') return profile.simple;
        const caps = profile.capabilities || {};
        return caps.colors === false && caps.numbers === false;
    }

    function t(key, vars) {
        return window.AquanetI18n.t(key, vars);
    }

    function actionList(mode) {
        return (mode === 'simple' ? ACTIONS_SIMPLE : ACTIONS_FULL).slice();
    }

    Object.assign(window.RetroTVController.prototype, {
        renderRemoteGateVisual(action) {
            const simple = this.remoteGateManualMode === 'simple';
            const remote = document.getElementById('remote-gate-remote');
            if (remote) remote.classList.toggle('is-simple', simple);
            // No modo simplificado a tecla de ajustes é o MENU do controle.
            const menu = document.querySelector('#remote-gate-remote [data-hotspot="settings"]');
            if (menu) menu.innerText = simple ? t('remote.gate.manual.menu') : 'MINI';

            const chips = document.getElementById('remote-gate-chips');
            const available = this.remoteGateManualActions || [];
            if (chips) {
                chips.innerHTML = CHIPS.filter(function (id) {
                    return available.indexOf(id) !== -1;
                }).map(function (id) {
                    return `<span class="remote-gate-chip" data-hotspot="${id}">${this.getActionLabel(id)}</span>`;
                }, this).join('');
            }

            document.querySelectorAll('#remote-gate [data-hotspot]').forEach(function (el) {
                el.classList.toggle('active', el.getAttribute('data-hotspot') === action);
            });
        },

        renderRemoteGateManual() {
            const modes = document.getElementById('remote-gate-modes');
            const capture = document.getElementById('remote-gate-capture');
            const capturing = this.remoteGateMode === 'manual-capture';
            const chrome = [
                'remote-gate-manual-title',
                'remote-gate-manual-subtitle',
                'btn-remote-gate-manual-cancel'
            ];
            if (modes) modes.classList.toggle('hidden', capturing);
            if (capture) capture.classList.toggle('hidden', !capturing);
            chrome.forEach(function (id) {
                const el = document.getElementById(id);
                if (el) el.classList.toggle('hidden', capturing);
            });
            if (!capturing) return;

            const actions = this.remoteGateManualActions || [];
            const action = actions[this.remoteGateManualIndex];
            if (!action) return;

            const step = document.getElementById('remote-gate-capture-step');
            const question = document.getElementById('remote-gate-capture-question');
            const help = document.getElementById('remote-gate-capture-help');
            if (step) {
                step.innerText = t('remote.gate.capture.step', {
                    current: this.remoteGateManualIndex + 1,
                    total: actions.length
                });
            }
            const target = document.getElementById('remote-gate-capture-target');
            if (target) target.innerText = this.getActionLabel(action);
            if (question) question.innerText = t('remote.gate.capture.question', { label: this.getActionLabel(action) });
            if (help) help.innerText = t('remote.gate.capture.help');

            this.renderRemoteGateVisual(action);
        }
    });

    window.AquanetRemoteSetupVisual = {
        actionList: actionList,
        isSimpleProfile: isSimpleProfile,
        CHIPS: CHIPS
    };
})();

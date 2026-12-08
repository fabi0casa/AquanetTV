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

    function t(key, vars) {
        return window.AquanetI18n.t(key, vars);
    }

    function actionList(mode) {
        return (mode === 'simple' ? ACTIONS_SIMPLE : ACTIONS_FULL).slice();
    }

    Object.assign(window.RetroTVController.prototype, {
        renderRemoteGateVisual(action) {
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
            if (question) question.innerText = t('remote.gate.capture.question', { label: this.getActionLabel(action) });
            if (help) help.innerText = t('remote.gate.capture.help');

            this.renderRemoteGateVisual(action);
        }
    });

    window.AquanetRemoteSetupVisual = {
        actionList: actionList,
        CHIPS: CHIPS
    };
})();

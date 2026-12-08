/**
 * Aquanet TV - Visual do controle no assistente manual.
 * Coordenadas em % da arte de web/controles/aquanet.png (426x640).
 */
(function () {
    'use strict';

    const { profileImage } = window.AquanetAppContext;

    const ACTIONS_FULL = [
        'up', 'down', 'left', 'right', 'ok', 'back',
        'vol_up', 'vol_down', 'mute', 'ch_up', 'ch_down',
        'info', 'guide', 'play_pause',
        'red', 'green', 'yellow', 'blue', 'settings'
    ];

    const ACTIONS_SIMPLE = ['up', 'down', 'left', 'right', 'ok', 'back', 'vol_up', 'vol_down', 'mute'];

    const HOTSPOTS = {
        up: { left: 50, top: 29.4 },
        down: { left: 50, top: 39.7 },
        left: { left: 42.3, top: 34.5 },
        right: { left: 57.7, top: 34.5 },
        ok: { left: 50, top: 34.5 },
        vol_up: { left: 41.3, top: 53.8 },
        vol_down: { left: 41.3, top: 61.1 },
        ch_up: { left: 62.2, top: 53.8 },
        ch_down: { left: 62.2, top: 61.1 },
        mute: { left: 72.8, top: 14.2 },
        guide: { left: 33.6, top: 22.0 },
        info: { left: 45.8, top: 22.0 },
        back: { left: 70.2, top: 22.0 },
        red: { left: 33.1, top: 68.4 },
        green: { left: 45.5, top: 68.4 },
        yellow: { left: 58.0, top: 68.4 },
        blue: { left: 70.4, top: 68.4 }
    };

    // Teclas que a arte não tem: aparecem como chips logo abaixo do controle.
    const CHIPS = ['play_pause', 'settings'];

    function t(key, vars) {
        return window.AquanetI18n.t(key, vars);
    }

    function actionList(mode) {
        return (mode === 'simple' ? ACTIONS_SIMPLE : ACTIONS_FULL).slice();
    }

    Object.assign(window.RetroTVController.prototype, {
        renderRemoteGateVisual(action) {
            const remote = document.getElementById('remote-gate-remote');
            const img = document.getElementById('remote-gate-remote-img');
            if (img) img.src = profileImage('aquanet.png');
            if (remote && !remote.querySelector('.remote-hotspot')) {
                remote.insertAdjacentHTML('beforeend', Object.keys(HOTSPOTS).map(function (id) {
                    const spot = HOTSPOTS[id];
                    return `<span class="remote-hotspot" data-hotspot="${id}" style="left:${spot.left}%;top:${spot.top}%"></span>`;
                }).join(''));
            }

            const chips = document.getElementById('remote-gate-chips');
            if (chips) {
                chips.innerHTML = CHIPS.map(function (id) {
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
        HOTSPOTS: HOTSPOTS,
        CHIPS: CHIPS
    };
})();

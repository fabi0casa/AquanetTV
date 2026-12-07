/**
 * Aquanet TV - Controlador: keymap.
 */
(function () {
    'use strict';

    Object.assign(window.RetroTVController.prototype, {
            resolveRemoteAction(key, code) {
                const k = key || '';
                const c = Number(code) || 0;

                for (const action of Object.keys(this.remoteMap)) {
                    const binding = this.remoteMap[action];
                    if (!binding) continue;
                    if (binding.key && binding.key.toLowerCase() === String(k).toLowerCase()) return action;
                    if (binding.code && Number(binding.code) === c) return action;
                }

                return this.defaultActionFor(k, c);
            },

            defaultActionFor(key, code) {
                const k = String(key || '').toLowerCase();
                // Código numérico é só fallback para controles que mandam a tecla
                // sem nome ("Unidentified"). No navegador os keyCodes do Android/CE
                // caem em letras comuns: 66 = B, 85 = U, 82 = R, 89 = Y, 90 = Z.
                const named = k !== '' && k !== 'unidentified';
                const c = named ? 0 : (Number(code) || 0);

                if (k === 'arrowup' || k === 'up' || k === 'dpad_up' || c === 19 || c === 38) return 'up';
                if (k === 'arrowdown' || k === 'down' || k === 'dpad_down' || c === 20 || c === 40) return 'down';
                if (k === 'arrowleft' || k === 'left' || k === 'dpad_left' || c === 21 || c === 37) return 'left';
                if (k === 'arrowright' || k === 'right' || k === 'dpad_right' || c === 22 || c === 39) return 'right';
                if (k === 'enter' || k === 'select' || k === 'ok' || k === 'dpad_center' || c === 23 || c === 66 || c === 13) return 'ok';
                if (k === 'escape' || k === 'back' || c === 4 || c === 27) return 'back';
                if (k === 'channelup' || k === 'channel_up' || c === 166) return 'ch_up';
                if (k === 'channeldown' || k === 'channel_down' || c === 167) return 'ch_down';
                if (k === 'volumeup' || k === 'volume_up' || k === '+' || c === 24) return 'vol_up';
                if (k === 'volumedown' || k === 'volume_down' || k === '-' || c === 25) return 'vol_down';
                if (k === 'm' || k === 'mute' || c === 164) return 'mute';
                if (k === 'i' || k === 'info' || c === 165) return 'info';
                if (k === 'g' || k === 'guide' || k === 'epg' || c === 172) return 'guide';
                if (k === 's' || k === 'settings' || c === 82) return 'settings';
                if (k === ' ' || k === 'space' || k === 'play' || k === 'pause' || k === 'playpause' || c === 85 || c === 126 || c === 127) return 'play_pause';
                if (k === 'f1' || k === 'red' || c === 183) return 'red';
                if (k === 'f2' || k === 'green' || c === 184) return 'green';
                if (k === 'f3' || k === 'yellow' || c === 185) return 'yellow';
                if (k === 'f4' || k === 'blue' || c === 186) return 'blue';
                if (k === 'fastforward' || c === 90) return 'right';
                if (k === 'rewind' || c === 89) return 'left';
                return null;
            }
    });
})();

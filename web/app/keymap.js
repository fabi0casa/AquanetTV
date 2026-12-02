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
    
                if (k === 'arrowup' || k === 'up' || k === 'dpad_up' || code === 19 || code === 38) return 'up';
                if (k === 'arrowdown' || k === 'down' || k === 'dpad_down' || code === 20 || code === 40) return 'down';
                if (k === 'arrowleft' || k === 'left' || k === 'dpad_left' || code === 21 || code === 37) return 'left';
                if (k === 'arrowright' || k === 'right' || k === 'dpad_right' || code === 22 || code === 39) return 'right';
                if (k === 'enter' || k === 'select' || k === 'ok' || k === 'dpad_center' || code === 23 || code === 66 || code === 13) return 'ok';
                if (k === 'escape' || k === 'back' || code === 4 || code === 27) return 'back';
                if (k === 'channelup' || k === 'channel_up' || code === 166) return 'ch_up';
                if (k === 'channeldown' || k === 'channel_down' || code === 167) return 'ch_down';
                if (k === 'volumeup' || k === 'volume_up' || k === '+' || code === 24) return 'vol_up';
                if (k === 'volumedown' || k === 'volume_down' || k === '-' || code === 25) return 'vol_down';
                if (k === 'm' || k === 'mute' || code === 164) return 'mute';
                if (k === 'i' || k === 'info' || code === 165) return 'info';
                if (k === 'g' || k === 'guide' || k === 'epg' || code === 172) return 'guide';
                if (k === 's' || k === 'settings' || code === 82) return 'settings';
                if (k === ' ' || k === 'space' || k === 'play' || k === 'pause' || k === 'playpause' || code === 85 || code === 126 || code === 127) return 'play_pause';
                if (k === 'f1' || k === 'red' || code === 183) return 'red';
                if (k === 'f2' || k === 'green' || code === 184) return 'green';
                if (k === 'f3' || k === 'yellow' || code === 185) return 'yellow';
                if (k === 'f4' || k === 'blue' || code === 186) return 'blue';
                if (k === 'fastforward' || code === 90) return 'right';
                if (k === 'rewind' || code === 89) return 'left';
                return null;
            }
    });
})();

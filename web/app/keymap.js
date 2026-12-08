/**
 * Aquanet TV - Controlador: keymap universal de controles remotos.
 * Reúne os códigos de LG webOS, Samsung Tizen e Android TV/TV Box.
 */
(function () {
    'use strict';

    const PLATFORM = window.AquanetRemotePlatform || { id: 'browser' };

    // Códigos comuns a praticamente todas as TVs.
    const COMMON_CODES = {
        37: 'left', 38: 'up', 39: 'right', 40: 'down',
        13: 'ok', 66: 'ok', 23: 'ok',
        4: 'back', 27: 'back', 8: 'back', 10009: 'back', 461: 'back',
        33: 'ch_up', 34: 'ch_down',
        403: 'red', 404: 'green', 405: 'yellow', 406: 'blue',
        412: 'left', 417: 'right', 415: 'play_pause', 413: 'play_pause',
        457: 'info', 458: 'guide', 460: 'info',
        82: 'settings', 176: 'settings', 10133: 'settings', 10135: 'settings',
        164: 'mute', 165: 'info', 166: 'ch_up', 167: 'ch_down',
        172: 'guide', 175: 'info', 183: 'red', 184: 'green', 185: 'yellow', 186: 'blue',
        24: 'vol_up', 25: 'vol_down', 85: 'play_pause', 10252: 'play_pause',
        10232: 'left', 10233: 'right', 427: 'ch_up', 428: 'ch_down'
    };

    // Códigos que só valem numa plataforma (o mesmo número significa outra
    // tecla em outra TV; por isso o mapa é separado).
    const PLATFORM_CODES = {
        webos: { 19: 'play_pause', 461: 'back', 403: 'red', 404: 'green', 405: 'yellow', 406: 'blue' },
        tizen: { 10009: 'back', 10182: 'back', 19: 'play_pause', 10133: 'settings', 10135: 'settings', 427: 'ch_up', 428: 'ch_down' },
        android: { 19: 'up', 20: 'down', 21: 'left', 22: 'right', 23: 'ok', 4: 'back', 82: 'settings', 176: 'settings' }
    };

    const CODES = Object.assign({}, COMMON_CODES, PLATFORM_CODES[PLATFORM.id] || {});

    // Alguns firmwares mandam o nome da tecla em vez do número.
    const KEY_NAMES = {
        colorf0red: 'red', colorf1green: 'green', colorf2yellow: 'yellow', colorf3blue: 'blue',
        red: 'red', green: 'green', yellow: 'yellow', blue: 'blue',
        mediaplay: 'play_pause', mediapause: 'play_pause', playpause: 'play_pause',
        mediaplaypause: 'play_pause', mediastop: 'play_pause',
        audiorewind: 'left', audioforward: 'right', mediarewind: 'left', mediafastforward: 'right',
        browserback: 'back', back: 'back', exit: 'back',
        channelup: 'ch_up', channel_up: 'ch_up', chup: 'ch_up',
        channeldown: 'ch_down', channel_down: 'ch_down', chdown: 'ch_down',
        volumeup: 'vol_up', volume_up: 'vol_up', volumedown: 'vol_down', volume_down: 'vol_down',
        mute: 'mute', info: 'info', guide: 'guide', epg: 'guide', settings: 'settings', menu: 'settings',
        pageup: 'ch_up', pagedown: 'ch_down'
    };

    Object.assign(window.RetroTVController.prototype, {
        resolveRemoteAction(key, code) {
            const k = key || '';
            const c = Number(code) || 0;
            const named = k !== '' && String(k).toLowerCase() !== 'unidentified';

            for (const action of Object.keys(this.remoteMap)) {
                const binding = this.remoteMap[action];
                if (!binding) continue;
                if (named && binding.key && binding.key.toLowerCase() === String(k).toLowerCase()) return action;
                if (binding.code && Number(binding.code) === c) return action;
            }

            const learned = typeof this.learnedActionFor === 'function' ? this.learnedActionFor(k, c) : null;
            if (learned) return learned;

            const api = window.AquanetRemoteProfiles;
            const profileAction = api && typeof api.actionFor === 'function'
                ? api.actionFor(this.remoteProfile, k, c)
                : null;
            if (profileAction) return profileAction;

            return this.defaultActionFor(k, c);
        },

        // Botão que o app não conhece (sem assistente disponível): age como OK.
        fallbackActionFor() {
            return 'ok';
        },

        defaultActionFor(key, code) {
            const k = String(key || '').toLowerCase();
            // Código numérico é só fallback para controles que mandam a tecla
            // sem nome ("Unidentified"). No navegador os keyCodes do Android
            // caem em letras comuns: 66 = B, 85 = U, 82 = R, 89 = Y, 90 = Z.
            const named = k !== '' && k !== 'unidentified';
            const c = named ? 0 : (Number(code) || 0);

            if (KEY_NAMES[k]) return KEY_NAMES[k];

            if (k === 'arrowup' || k === 'up' || k === 'dpad_up' || c === 19 && PLATFORM.id === 'android' || c === 38) return 'up';
            if (k === 'arrowdown' || k === 'down' || k === 'dpad_down' || c === 20 && PLATFORM.id === 'android' || c === 40) return 'down';
            if (k === 'arrowleft' || k === 'left' || k === 'dpad_left' || c === 21 && PLATFORM.id === 'android' || c === 37) return 'left';
            if (k === 'arrowright' || k === 'right' || k === 'dpad_right' || c === 22 && PLATFORM.id === 'android' || c === 39) return 'right';
            if (k === 'enter' || k === 'select' || k === 'ok' || k === 'dpad_center' || k === 'accept' || c === 13) return 'ok';
            if (k === 'escape' || k === 'backspace') return 'back';
            if (k === ' ' || k === 'spacebar' || k === 'space' || k === 'play' || k === 'pause') return 'play_pause';
            if (k === 'i') return 'info';
            if (k === 'g') return 'guide';
            if (k === 'm') return 'mute';
            if (k === 's') return 'settings';
            if (k === 'f1') return 'red';
            if (k === 'f2') return 'green';
            if (k === 'f3') return 'yellow';
            if (k === 'f4') return 'blue';
            if (k === 'channelup' || k === 'channel_up' || k === 'pageup') return 'ch_up';
            if (k === 'channeldown' || k === 'channel_down' || k === 'pagedown') return 'ch_down';
            if (k === 'volumeup' || k === 'volume_up' || k === '+') return 'vol_up';
            if (k === 'volumedown' || k === 'volume_down' || k === '-') return 'vol_down';
            if (k === 'fastforward') return 'right';
            if (k === 'rewind') return 'left';

            if (CODES[c]) return CODES[c];
            return null;
        }
    });
})();

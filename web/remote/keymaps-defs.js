/**
 * Aquanet TV - Tabelas de teclas por família de controle.
 * Carregado antes de remote/keymaps.js.
 */
(function () {
    'use strict';

    function b(keys, codes) {
        return { keys: keys || [], codes: codes || [] };
    }

    function dpad(up, down, left, right, ok, back) {
        return {
            up: b(['arrowup', 'up', 'dpad_up'], [up]),
            down: b(['arrowdown', 'down', 'dpad_down'], [down]),
            left: b(['arrowleft', 'left', 'dpad_left'], [left]),
            right: b(['arrowright', 'right', 'dpad_right'], [right]),
            ok: b(['enter', 'select', 'ok', 'dpad_center', 'accept'], [ok, 66]),
            back: b(['escape', 'backspace', 'browserback', 'back', 'exit'], back)
        };
    }

    function merge(base, extra) {
        return Object.assign({}, base, extra);
    }

    const VOL = {
        vol_up: b(['volumeup', 'volume_up', 'vol_up', '+'], [24]),
        vol_down: b(['volumedown', 'volume_down', 'vol_down', '-'], [25]),
        mute: b(['mute'], [164])
    };

    const COLORS = {
        red: b(['colorf0red', 'red'], [403, 183]),
        green: b(['colorf1green', 'green'], [404, 184]),
        yellow: b(['colorf2yellow', 'yellow'], [405, 185]),
        blue: b(['colorf3blue', 'blue'], [406, 186])
    };

    const WEBOS = merge(dpad(38, 40, 37, 39, 13, [461]), merge(VOL, merge(COLORS, {
        ch_up: b(['channelup', 'channel_up', 'chup', 'pageup'], [33]),
        ch_down: b(['channeldown', 'channel_down', 'chdown', 'pagedown'], [34]),
        info: b(['info'], [457, 165, 460, 175]),
        guide: b(['guide', 'epg'], [458, 172]),
        play_pause: b(['mediaplay', 'mediapause', 'playpause', 'mediaplaypause', 'play', 'pause', ' '], [415, 413]),
        settings: b(['settings', 'menu'], [176, 82])
    })));

    const TIZEN = merge(dpad(38, 40, 37, 39, 13, [10009, 10182]), merge(VOL, merge(COLORS, {
        ch_up: b(['channelup', 'channel_up', 'chup', 'pageup'], [427, 33]),
        ch_down: b(['channeldown', 'channel_down', 'chdown', 'pagedown'], [428, 34]),
        info: b(['info'], [457, 165, 460, 175]),
        guide: b(['guide', 'epg'], [458, 172]),
        play_pause: b(['mediaplay', 'mediapause', 'playpause', 'mediaplaypause', 'play', 'pause', ' '], [19, 10252, 415, 413]),
        settings: b(['settings', 'menu'], [10133, 10135, 176, 82])
    })));

    const ANDROID = merge(dpad(19, 20, 21, 22, 23, [4]), merge(VOL, merge(COLORS, {
        ch_up: b(['channelup', 'channel_up', 'chup', 'pageup'], [166, 33]),
        ch_down: b(['channeldown', 'channel_down', 'chdown', 'pagedown'], [167, 34]),
        info: b(['info'], [165, 457, 175, 460]),
        guide: b(['guide', 'epg'], [172, 458]),
        play_pause: b(['mediaplay', 'mediapause', 'playpause', 'mediaplaypause', 'play', 'pause', ' '], [85, 179, 10252]),
        settings: b(['settings', 'menu'], [82, 176, 10133, 10135])
    })));

    const FIRE = merge(dpad(19, 20, 21, 22, 23, [4]), merge(VOL, {
        info: b(['info'], [165, 457]),
        guide: b(['guide', 'epg'], [172, 458]),
        play_pause: b(['mediaplay', 'mediapause', 'playpause', 'mediaplaypause', 'play', 'pause', ' '], [85, 179, 10252]),
        settings: b(['settings', 'menu'], [82, 176])
    }));

    const BOX = merge(dpad(38, 40, 37, 39, 13, [4, 27, 8, 461, 10009]), merge(VOL, merge(COLORS, {
        ch_up: b(['channelup', 'channel_up', 'chup', 'pageup'], [33, 166, 427]),
        ch_down: b(['channeldown', 'channel_down', 'chdown', 'pagedown'], [34, 167, 428]),
        info: b(['info'], [165, 457, 175, 460]),
        guide: b(['guide', 'epg'], [172, 458]),
        play_pause: b(['mediaplay', 'mediapause', 'playpause', 'mediaplaypause', 'play', 'pause', ' '], [85, 19, 415, 413, 10252]),
        settings: b(['settings', 'menu'], [82, 176, 10133, 10135])
    })));

    const SIMPLE = merge(dpad(38, 40, 37, 39, 13, [4, 27, 8, 461, 10009]), merge(VOL, {
        settings: b(['settings', 'menu'], [82, 176, 10133, 10135])
    }));

    window.AquanetRemoteBindings = {
        WEBOS: WEBOS,
        TIZEN: TIZEN,
        ANDROID: ANDROID,
        FIRE: FIRE,
        BOX: BOX,
        SIMPLE: SIMPLE
    };
})();

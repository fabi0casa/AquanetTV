/**
 * Aquanet TV - Keymaps dos controles remotos.
 * Cada keymap descreve como uma família de controles entrega as teclas ao app.
 */
(function () {
    'use strict';

    const BIND = window.AquanetRemoteBindings || {};

    function map(id, data) {
        return Object.assign({ id: id }, data);
    }

    window.AquanetRemoteKeymaps = {
        default: map('default', {
            family: 'default',
            platforms: ['browser', 'webos', 'tizen', 'android', 'firetv'],
            labelKey: 'remote.families.default',
            descriptionKey: 'remote.families.default.desc',
            capabilities: { colors: true, numbers: true, channel: true, volume: true, media: true },
            signature: [13, 37, 38, 39, 40, 461, 10009, 403, 404, 405, 406],
            bindings: BIND.BOX
        }),
        'lg-webos': map('lg-webos', {
            family: 'lg',
            platforms: ['webos'],
            labelKey: 'remote.families.lg',
            descriptionKey: 'remote.families.lg.desc',
            capabilities: { colors: true, numbers: true, channel: true, volume: true, media: true },
            signature: [461, 457, 458, 415, 413, 33, 34],
            bindings: BIND.WEBOS
        }),
        'samsung-tizen': map('samsung-tizen', {
            family: 'samsung',
            platforms: ['tizen'],
            labelKey: 'remote.families.samsung',
            descriptionKey: 'remote.families.samsung.desc',
            capabilities: { colors: true, numbers: true, channel: true, volume: true, media: true },
            signature: [10009, 10182, 10133, 10135, 427, 428],
            bindings: BIND.TIZEN
        }),
        'android-tv': map('android-tv', {
            family: 'android',
            platforms: ['android'],
            labelKey: 'remote.families.android',
            descriptionKey: 'remote.families.android.desc',
            capabilities: { colors: true, numbers: true, channel: true, volume: true, media: true },
            signature: [4, 19, 20, 21, 22, 23, 82, 176, 85, 183, 184, 185, 186],
            bindings: BIND.ANDROID
        }),
        'fire-tv': map('fire-tv', {
            family: 'firetv',
            platforms: ['firetv', 'android'],
            labelKey: 'remote.families.firetv',
            descriptionKey: 'remote.families.firetv.desc',
            capabilities: { colors: false, numbers: false, channel: false, volume: true, media: true },
            zapsWithArrows: true,
            signature: [4, 19, 20, 21, 22, 23, 85],
            bindings: BIND.FIRE
        }),
        'generic-box': map('generic-box', {
            family: 'box',
            platforms: ['android', 'browser'],
            labelKey: 'remote.families.box',
            descriptionKey: 'remote.families.box.desc',
            capabilities: { colors: true, numbers: true, channel: true, volume: true, media: true },
            signature: [38, 40, 37, 39, 13],
            bindings: BIND.BOX
        }),
        'simple-box': map('simple-box', {
            family: 'simple',
            platforms: ['android', 'browser'],
            labelKey: 'remote.families.simple',
            descriptionKey: 'remote.families.simple.desc',
            capabilities: { colors: false, numbers: false, channel: false, volume: true, media: false },
            zapsWithArrows: true,
            signature: [38, 40, 37, 39, 13],
            bindings: BIND.SIMPLE
        })
    };
})();

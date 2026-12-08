/**
 * Aquanet TV - Catálogo de modelos de controle.
 * O comportamento vem do keymap; o modelo é só a identificação visual.
 */
(function () {
    'use strict';

    const MODELS = [];
    const IMAGE = {
        default: 'aquanet.png', lg: 'lg-webos.svg', samsung: 'samsung-tizen.svg',
        android: 'android-tv.svg', firetv: 'firetv.png', box: 'generico.png', simple: 'simples.png'
    };

    function add(id, family, keymapId, brand, model, aliases, extra) {
        MODELS.push(Object.assign({
            id: id, family: family, keymapId: keymapId, brand: brand, model: model,
            aliases: aliases || [], image: IMAGE[family],
            descriptionKey: 'remote.families.' + (family === 'default' ? 'default' : family) + '.desc'
        }, extra || {}));
    }

    add('padrao', 'default', 'default', 'Aquanet', 'Padrão Aquanet', [], {
        nameKey: 'remote.profiles.padrao.name',
        shortKey: 'remote.profiles.padrao.short',
        descriptionKey: 'remote.profiles.padrao.description',
        fallback: true
    });

    add('lg-akb75095307', 'lg', 'lg-webos', 'LG', 'AKB75095307', ['AKB75095307', 'MR18', 'Magic Remote'], { likely: true });
    add('lg-an-mr18ba', 'lg', 'lg-webos', 'LG', 'AN-MR18BA', ['MR18BA']);
    add('lg-an-mr19ba', 'lg', 'lg-webos', 'LG', 'AN-MR19BA', ['MR19BA']);
    add('lg-an-mr20ga', 'lg', 'lg-webos', 'LG', 'AN-MR20GA', ['MR20GA']);
    add('lg-an-mr21ga', 'lg', 'lg-webos', 'LG', 'AN-MR21GA', ['MR21GA']);
    add('lg-an-mr22ga', 'lg', 'lg-webos', 'LG', 'AN-MR22GA', ['MR22GA']);
    add('lg-akb75855501', 'lg', 'lg-webos', 'LG', 'AKB75855501', []);
    add('lg-akb74955603', 'lg', 'lg-webos', 'LG', 'AKB74955603', []);

    add('samsung-bn59-01175n', 'samsung', 'samsung-tizen', 'Samsung', 'BN59-01175N', []);
    add('samsung-bn59-01312a', 'samsung', 'samsung-tizen', 'Samsung', 'BN59-01312A', [], { likely: true });
    add('samsung-tm1240a', 'samsung', 'samsung-tizen', 'Samsung', 'TM1240A', []);
    add('samsung-tm1990a', 'samsung', 'samsung-tizen', 'Samsung', 'TM1990A', []);
    add('samsung-tm2050a', 'samsung', 'samsung-tizen', 'Samsung', 'TM2050A', []);
    add('samsung-tm2280a', 'samsung', 'samsung-tizen', 'Samsung', 'TM2280A', []);

    add('android-google-g10', 'android', 'android-tv', 'Google', 'G10 / Chromecast', ['G10'], { likely: true });
    add('android-google-g20', 'android', 'android-tv', 'Google', 'G20 / Google TV', ['G20']);
    add('android-chromecast', 'android', 'android-tv', 'Google', 'Chromecast', []);
    add('android-nvidia-shield', 'android', 'android-tv', 'NVIDIA', 'Shield TV', []);
    add('android-mi-box', 'android', 'android-tv', 'Xiaomi', 'Mi Box', []);
    add('android-sony-bravia', 'android', 'android-tv', 'Sony', 'BRAVIA', []);
    add('android-tcl', 'android', 'android-tv', 'TCL', 'Google TV', []);
    add('android-philco', 'android', 'android-tv', 'Philco', 'Android TV', []);
    add('android-aoc', 'android', 'android-tv', 'AOC', 'Android TV', []);
    add('android-hisense', 'android', 'android-tv', 'Hisense', 'Android TV', []);

    add('firetv-alexa-1', 'firetv', 'fire-tv', 'Amazon', 'Fire TV Voice Remote', []);
    add('firetv-alexa-2', 'firetv', 'fire-tv', 'Amazon', 'Fire TV Stick Remote', []);
    add('firetv-alexa-3', 'firetv', 'fire-tv', 'Amazon', 'Fire TV Stick 4K', [], { likely: true });
    add('firetv-cube', 'firetv', 'fire-tv', 'Amazon', 'Fire TV Cube', []);
    add('firetv-toshiba', 'firetv', 'fire-tv', 'Toshiba', 'Fire TV Edition', []);
    add('firetv-insignia', 'firetv', 'fire-tv', 'Insignia', 'Fire TV Edition', []);

    add('box-generico', 'box', 'generic-box', 'TV Box', 'Genérico', [], { likely: true, nameKey: 'remote.profiles.generico.name', shortKey: 'remote.profiles.generico.short', descriptionKey: 'remote.profiles.generico.description' });
    add('box-mxq', 'box', 'generic-box', 'TV Box', 'MXQ', []);
    add('box-h96', 'box', 'generic-box', 'TV Box', 'H96', []);
    add('box-tx3', 'box', 'generic-box', 'TV Box', 'TX3', []);
    add('box-x96', 'box', 'generic-box', 'TV Box', 'X96', []);
    add('box-airmouse', 'box', 'generic-box', 'TV Box', 'Air Mouse', []);

    add('simples', 'simple', 'simple-box', 'TV Box', 'Simples', [], {
        nameKey: 'remote.profiles.simples.name', shortKey: 'remote.profiles.simples.short',
        descriptionKey: 'remote.profiles.simples.description'
    });

    window.AquanetRemoteModels = MODELS;
})();

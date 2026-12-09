/**
 * Aquanet TV - Catálogo de modelos de controle.
 * O comportamento vem do keymap; o modelo é só a identificação visual.
 * `simple: true` = controle de poucos botões (sem cores, sem números e/ou sem
 * teclas de canal): o assistente manual sugere o modo simplificado.
 */
(function () {
    'use strict';

    const MODELS = [];
    // Cada modelo usa a foto do próprio controle (web/controles/<família>/<arquivo>).
    // Os TV Box genéricos são visualmente iguais e continuam com a mesma imagem.
    const IMAGE = {
        default: 'aquanet.png',
        lg: 'lg/lg-an-mr18ba.png',
        samsung: 'samsung/samsung tm2050a.png',
        android: 'google/chromecast_.png',
        firetv: 'firetv/firetv voice-remote.png',
        box: 'generico.png',
        simple: 'simples.png'
    };

    function add(id, family, keymapId, brand, model, aliases, extra) {
        MODELS.push(Object.assign({
            id: id, family: family, keymapId: keymapId, brand: brand, model: model,
            aliases: aliases || [], image: IMAGE[family], simple: false,
            descriptionKey: 'remote.families.' + (family === 'default' ? 'default' : family) + '.desc'
        }, extra || {}));
    }

    add('padrao', 'default', 'default', 'Aquanet', 'Padrão Aquanet', [], {
        nameKey: 'remote.profiles.padrao.name',
        shortKey: 'remote.profiles.padrao.short',
        descriptionKey: 'remote.profiles.padrao.description',
        fallback: true,
        simple: false
    });

    // LG: Magic/One Remote com teclas coloridas, GUIDE, INFO e mídia.
    add('lg-akb75095307', 'lg', 'lg-webos', 'LG', 'AKB75095307', ['AKB75095307', 'MR18', 'Magic Remote'], { image: 'lg/lg-akb75095307.png', likely: true, simple: false });
    add('lg-an-mr18ba', 'lg', 'lg-webos', 'LG', 'AN-MR18BA', ['MR18BA'], { image: 'lg/lg-an-mr18ba.png', simple: false });
    add('lg-an-mr19ba', 'lg', 'lg-webos', 'LG', 'AN-MR19BA', ['MR19BA'], { image: 'lg/lg-an-mr19ba.png', simple: false });
    add('lg-an-mr20ga', 'lg', 'lg-webos', 'LG', 'AN-MR20GA', ['MR20GA'], { image: 'lg/lg-an-mr20ga.png', simple: false });
    add('lg-an-mr21ga', 'lg', 'lg-webos', 'LG', 'AN-MR21GA', ['MR21GA'], { image: 'lg/ls-an-mr21ga.png', simple: false });
    add('lg-an-mr22ga', 'lg', 'lg-webos', 'LG', 'AN-MR22GA', ['MR22GA'], { image: 'lg/lg-an-mr22ga.png', simple: false });
    add('lg-akb75855501', 'lg', 'lg-webos', 'LG', 'AKB75855501', [], { image: 'lg/lg-akb75855501.png', simple: false });

    // Samsung: os One Remote (sem números e sem teclas coloridas) são simples;
    // os controles tradicionais com teclado numérico continuam completos.
    add('samsung-bn59-01175n', 'samsung', 'samsung-tizen', 'Samsung', 'BN59-01175N', [], { image: 'samsung/samsung bn59 01175n.png', simple: false });
    add('samsung-bn59-01312a', 'samsung', 'samsung-tizen', 'Samsung', 'BN59-01312A', [], { image: 'samsung/samsung bn59 01312A.png', likely: true, simple: true });
    add('samsung-tm1240a', 'samsung', 'samsung-tizen', 'Samsung', 'TM1240A', [], { image: 'samsung/samsung tm1240a.png', simple: false });
    add('samsung-tm1990a', 'samsung', 'samsung-tizen', 'Samsung', 'TM1990A', [], { image: 'samsung/samsung tm1990a.png', simple: true });
    add('samsung-tm2050a', 'samsung', 'samsung-tizen', 'Samsung', 'TM2050A', [], { image: 'samsung/samsung tm2050a.png', simple: true });
    add('samsung-tm2280a', 'samsung', 'samsung-tizen', 'Samsung', 'TM2280A', [], { image: 'samsung/samsung tm2280a.png', simple: true });

    // Android TV / Google TV: simples = sem teclado numérico e sem teclas
    // coloridas (G10, Chromecast, Shield, Mi Box, TCL, Hisense); completos =
    // G20, Sony, Philco e AOC, que têm números e cores na foto.
    add('android-google-g10', 'android', 'android-tv', 'Google', 'G10 / Chromecast', ['G10'], { image: 'google/g10 chromecast.png', likely: true, simple: true });
    add('android-google-g20', 'android', 'android-tv', 'Google', 'G20 / Google TV', ['G20'], { image: 'google/g20 google-tv.png', simple: false });
    add('android-chromecast', 'android', 'android-tv', 'Google', 'Chromecast', [], { image: 'google/chromecast_.png', simple: true });
    add('android-nvidia-shield', 'android', 'android-tv', 'NVIDIA', 'Shield TV', [], { image: 'google/shield-tv_.png', simple: true });
    add('android-mi-box', 'android', 'android-tv', 'Xiaomi', 'Mi Box', [], { image: 'google/mi box.png', simple: true });
    add('android-sony-bravia', 'android', 'android-tv', 'Sony', 'BRAVIA', [], { image: 'google/sony bravia.png', simple: false });
    add('android-tcl', 'android', 'android-tv', 'TCL', 'Google TV', [], { image: 'google/tcl google-tv.png', simple: true });
    add('android-philco', 'android', 'android-tv', 'Philco', 'Android TV', [], { image: 'google/philco android-tv.png', simple: false });
    add('android-aoc', 'android', 'android-tv', 'AOC', 'Android TV', [], { image: 'google/aoc android-tv.png', simple: false });
    add('android-hisense', 'android', 'android-tv', 'Hisense', 'Android TV', [], { image: 'google/hisense android-tv.png', simple: true });

    // Fire TV: nenhum modelo tem números, teclas coloridas ou canal.
    add('firetv-alexa-1', 'firetv', 'fire-tv', 'Amazon', 'Fire TV Voice Remote', [], { image: 'firetv/firetv voice-remote.png', simple: true });
    add('firetv-alexa-2', 'firetv', 'fire-tv', 'Amazon', 'Fire TV Stick Remote', [], { image: 'firetv/firetv stick-remote.png', simple: true });
    add('firetv-alexa-3', 'firetv', 'fire-tv', 'Amazon', 'Fire TV Stick 4K', [], { image: 'firetv/firetv stick-4k.png', likely: true, simple: true });
    add('firetv-cube', 'firetv', 'fire-tv', 'Amazon', 'Fire TV Cube', [], { image: 'firetv/firetv cube.png', simple: true });
    add('firetv-toshiba', 'firetv', 'fire-tv', 'Toshiba', 'Fire TV Edition', [], { image: 'firetv/firetv toshiba.png', simple: true });
    add('firetv-insignia', 'firetv', 'fire-tv', 'Insignia', 'Fire TV Edition', [], { image: 'firetv/firetv insignia.png', simple: true });

    // TV Box genéricos: controles com teclado numérico e teclas coloridas.
    add('box-generico', 'box', 'generic-box', 'TV Box', 'Genérico', [], { likely: true, nameKey: 'remote.profiles.generico.name', shortKey: 'remote.profiles.generico.short', descriptionKey: 'remote.profiles.generico.description', simple: false });
    add('box-mxq', 'box', 'generic-box', 'TV Box', 'MXQ', [], { simple: false });
    add('box-h96', 'box', 'generic-box', 'TV Box', 'H96', [], { simple: false });
    add('box-tx3', 'box', 'generic-box', 'TV Box', 'TX3', [], { simple: false });
    add('box-x96', 'box', 'generic-box', 'TV Box', 'X96', [], { simple: false });
    add('box-airmouse', 'box', 'generic-box', 'TV Box', 'Air Mouse', [], { simple: false });

    add('simples', 'simple', 'simple-box', 'TV Box', 'Simples', [], {
        nameKey: 'remote.profiles.simples.name', shortKey: 'remote.profiles.simples.short',
        descriptionKey: 'remote.profiles.simples.description', simple: true
    });

    window.AquanetRemoteModels = MODELS;
})();

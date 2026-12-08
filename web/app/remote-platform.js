/**
 * Aquanet TV - Detecção da plataforma/controle remoto.
 * Cada TV manda códigos diferentes para as mesmas teclas; saber onde o app
 * está rodando permite escolher o mapa certo sem o usuário configurar nada.
 */
(function () {
    'use strict';

    const ua = navigator.userAgent || '';
    const hasNativeBridge = Boolean(window.ReactNativeWebView && window.ReactNativeWebView.postMessage);

    const isWebOS = /webos|web0s|lg browser|netcast/i.test(ua) || typeof window.webOS !== 'undefined';
    const isTizen = /tizen|smart-tv|smarttv|samsung/i.test(ua);
    const isFireTV = /aft|fire\s*tv|firetv|fire-tv/i.test(ua);
    const isAndroidTV = hasNativeBridge || (!isWebOS && /android/i.test(ua));

    let id = 'browser';
    if (isWebOS) {
        id = 'webos';
    } else if (isTizen) {
        id = 'tizen';
    } else if (isFireTV) {
        id = 'firetv';
    } else if (isAndroidTV) {
        id = 'android';
    }

    const platform = {
        id: id,
        get label() {
            const i18n = window.AquanetI18n;
            return i18n ? i18n.t('remote.platform.' + id) : id;
        },
        model: '',
        version: '',
        // Navegador de desktop não tem controle: teclas desconhecidas não
        // devem abrir o assistente de mapeamento.
        learnsKeys: id !== 'browser'
    };

    // webOS 3.x-5.x expõe deviceInfo(); versões novas podem não ter.
    try {
        if (window.webOS && typeof window.webOS.deviceInfo === 'function') {
            const info = window.webOS.deviceInfo() || {};
            platform.model = info.modelName || '';
            platform.version = info.version || info.sdkVersion || '';
        }
    } catch (e) {}

    window.AquanetRemotePlatform = platform;
})();

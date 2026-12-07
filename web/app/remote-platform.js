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
    const isAndroidTV = hasNativeBridge || (!isWebOS && /android/i.test(ua));

    let id = 'browser';
    let label = 'Navegador';
    if (isWebOS) {
        id = 'webos';
        label = 'LG webOS';
    } else if (isTizen) {
        id = 'tizen';
        label = 'Samsung Tizen';
    } else if (isAndroidTV) {
        id = 'android';
        label = 'Android TV / TV Box';
    }

    const platform = {
        id: id,
        label: label,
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

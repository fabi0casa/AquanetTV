/**
 * Aquanet TV - Mapa e perfil do controle remoto.
 */
(function () {
    'use strict';

    const { KEYS, read, write } = window.AquanetStoreIO;

    Object.assign(window.AquanetStore, {
        getRemoteMap() {
            const saved = read(KEYS.remote, null);
            return saved && typeof saved === 'object' ? saved : {};
        },

        saveRemoteMap(map) {
            write(KEYS.remote, map && typeof map === 'object' ? map : {});
            return this.getRemoteMap();
        },

        getRemoteProfile() {
            const saved = read(KEYS.remoteProfile, null);
            const source = saved && typeof saved === 'object' ? saved : {};
            const overrides = source.overrides && typeof source.overrides === 'object' ? source.overrides : {};
            const learned = source.learned && typeof source.learned === 'object' ? source.learned : {};
            const state = {
                activeId: typeof source.activeId === 'string' && source.activeId ? source.activeId : 'padrao',
                detectedId: typeof source.detectedId === 'string' ? source.detectedId : null,
                detectedAt: Number(source.detectedAt) || null,
                confidence: Number(source.confidence) || 0,
                overrides: overrides,
                learned: learned
            };

            // Primeira execução com a versão nova: o mapa antigo vira override do perfil padrão.
            if (!saved) {
                const legacy = this.getRemoteMap();
                if (legacy && Object.keys(legacy).length) {
                    state.overrides.padrao = legacy;
                }
                write(KEYS.remoteProfile, state);
            }

            return state;
        },

        saveRemoteProfile(state) {
            const source = state && typeof state === 'object' ? state : {};
            const next = {
                activeId: typeof source.activeId === 'string' && source.activeId ? source.activeId : 'padrao',
                detectedId: typeof source.detectedId === 'string' ? source.detectedId : null,
                detectedAt: Number(source.detectedAt) || null,
                confidence: Number(source.confidence) || 0,
                overrides: source.overrides && typeof source.overrides === 'object' ? source.overrides : {},
                learned: source.learned && typeof source.learned === 'object' ? source.learned : {}
            };
            write(KEYS.remoteProfile, next);
            return next;
        }
    });
})();

/**
 * Aquanet TV - Mapa e perfil do controle remoto.
 */
(function () {
    'use strict';

    const { KEYS, read, write } = window.AquanetStoreIO;

    function objectOr(value, fallback) {
        return value && typeof value === 'object' ? value : fallback;
    }

    function normalizeBindings(value) {
        if (!value || typeof value !== 'object') return null;
        return Object.keys(value).length ? value : null;
    }

    Object.assign(window.AquanetStore, {
        getRemoteMap() {
            const saved = read(KEYS.remote, null);
            return objectOr(saved, {});
        },

        saveRemoteMap(map) {
            write(KEYS.remote, objectOr(map, {}));
            return this.getRemoteMap();
        },

        getRemoteProfile() {
            const saved = read(KEYS.remoteProfile, null);
            const source = objectOr(saved, {});
            const hasSaved = Boolean(saved && typeof saved === 'object');
            const state = {
                activeId: typeof source.activeId === 'string' && source.activeId ? source.activeId : 'padrao',
                detectedId: typeof source.detectedId === 'string' ? source.detectedId : null,
                detectedKeymapId: typeof source.detectedKeymapId === 'string' ? source.detectedKeymapId : null,
                detectedAt: Number(source.detectedAt) || null,
                confidence: Number(source.confidence) || 0,
                setupDone: typeof source.setupDone === 'boolean' ? source.setupDone : hasSaved,
                setupMode: source.setupMode === 'simple' ? 'simple' : 'full',
                customMode: source.customMode === 'simple' ? 'simple' : 'full',
                customBindings: normalizeBindings(source.customBindings),
                overrides: objectOr(source.overrides, {}),
                learned: objectOr(source.learned, {})
            };

            // Primeira execução com a versão nova: o mapa antigo vira override do perfil padrão.
            if (!saved) {
                const legacy = this.getRemoteMap();
                if (legacy && Object.keys(legacy).length) {
                    state.overrides.padrao = legacy;
                }
                write(KEYS.remoteProfile, state);
            } else if (typeof source.setupDone !== 'boolean') {
                write(KEYS.remoteProfile, state);
            }

            return state;
        },

        saveRemoteProfile(state) {
            const source = objectOr(state, {});
            const next = {
                activeId: typeof source.activeId === 'string' && source.activeId ? source.activeId : 'padrao',
                detectedId: typeof source.detectedId === 'string' ? source.detectedId : null,
                detectedKeymapId: typeof source.detectedKeymapId === 'string' ? source.detectedKeymapId : null,
                detectedAt: Number(source.detectedAt) || null,
                confidence: Number(source.confidence) || 0,
                setupDone: source.setupDone !== false,
                setupMode: source.setupMode === 'simple' ? 'simple' : 'full',
                customMode: source.customMode === 'simple' ? 'simple' : 'full',
                customBindings: normalizeBindings(source.customBindings),
                overrides: objectOr(source.overrides, {}),
                learned: objectOr(source.learned, {})
            };
            write(KEYS.remoteProfile, next);
            return next;
        }
    });
})();

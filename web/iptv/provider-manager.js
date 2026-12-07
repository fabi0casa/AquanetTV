/**
 * Aquanet TV - Gerenciador unificado de provedores IPTV.
 */
class GenericIPTVManager {
    static STORAGE_KEY = 'aquanet_iptv_provider_config';

    static getSavedConfig() {
        try {
            const raw = localStorage.getItem(this.STORAGE_KEY);
            return raw ? JSON.parse(raw) : null;
        } catch (e) {
            return null;
        }
    }

    static saveConfig(config) {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(config));
        } catch (e) {}
    }

    static clearConfig() {
        try {
            localStorage.removeItem(this.STORAGE_KEY);
        } catch (e) {}
    }

    static async loadProvider(config) {
        const i18n = window.AquanetI18n;
        const tr = (key, vars) => (i18n ? i18n.t(key, vars) : key);
        if (!config) throw new Error(tr('login.errors.providerMissing'));

        const type = config.type;
        const loaded = await loadProviderByType(config);
        const rawChannels = loaded.rawChannels;
        const providerCategories = loaded.providerCategories;
        const meta = loaded.meta;

        if (!Array.isArray(rawChannels) || rawChannels.length === 0) {
            throw new Error(tr('login.errors.providerNoChannels'));
        }

        // Converte para objetos de canais do player
        const channels = rawChannels.map((ch, idx) => transformGenericChannel(ch, idx + 1, type));

        const counts = new Map();
        channels.forEach(ch => counts.set(ch.categoryId, (counts.get(ch.categoryId) || 0) + 1));

        const categoryList = [];
        providerCategories.forEach(cat => {
            if (counts.get(cat.id)) categoryList.push({ id: cat.id, name: cat.name, count: counts.get(cat.id) });
        });
        // Categorias que apareceram nos canais mas não vieram na lista oficial
        counts.forEach((count, id) => {
            if (!categoryList.some(c => c.id === id)) {
                const ch = channels.find(c => c.categoryId === id);
                categoryList.push({ id, name: ch ? ch.category : id, count });
            }
        });
        categoryList.sort((a, b) => compareChannelGroupNames(a.name, b.name));

        return {
            channels,
            categories: categoryList,
            providerType: type,
            config,
            meta
        };
    }
}

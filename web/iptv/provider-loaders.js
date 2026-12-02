/**
 * Aquanet TV - Carregamento por tipo de provedor.
 * Devolve os canais brutos, as categorias oficiais e metadados.
 */
async function loadProviderByType(config) {
    const type = config.type; // 'xtream' | 'ezhome' | 'fasto' | 'm3u'
    let rawChannels = [];
    let providerCategories = [];
    let meta = {};

    switch (type) {
        case 'xtream': {
            // Autenticação, categorias e canais em paralelo: menos espera na TV Box.
            const [auth, categories, streams] = await Promise.all([
                XtreamCodesClient.authenticate(config.server, config.username, config.password),
                XtreamCodesClient.getCategories(config.server, config.username, config.password),
                XtreamCodesClient.getLiveStreams(config.server, config.username, config.password)
            ]);
            const catMap = new Map();
            categories.forEach(c => catMap.set(String(c.category_id), cleanChannelName(c.category_name)));

            rawChannels = streams.map(s => {
                const catId = String(s.category_id || 'general');
                const catName = catMap.get(catId) || 'Geral';
                // HLS (.m3u8) é o formato que o player web consegue tocar.
                // .ts (MPEG-TS cru) é mantido apenas como fallback de diagnóstico.
                const streamUrl = XtreamCodesClient.buildStreamUrl(config.server, config.username, config.password, s.stream_id, 'm3u8');
                const streamUrlTs = XtreamCodesClient.buildStreamUrl(config.server, config.username, config.password, s.stream_id, 'ts');
                return {
                    key: `x:${s.stream_id}`,
                    name: s.name,
                    stream_id: s.stream_id,
                    categoryId: catId,
                    category: catName,
                    logo: s.stream_icon,
                    streamUrl: streamUrl,
                    streamUrlTs: streamUrlTs,
                    tvgId: s.epg_channel_id || ''
                };
            });
            providerCategories = categories.map(c => ({ id: String(c.category_id), name: cleanChannelName(c.category_name) }));
            meta = {
                userInfo: auth.userInfo,
                serverInfo: auth.serverInfo,
                liveCount: rawChannels.length
            };
            break;
        }
        case 'ezhome': {
            const streams = await EzhomeTechClient.getLive(config.server, config.username, config.password);
            rawChannels = streams.map(s => ({
                key: s.stream_id ? `e:${s.stream_id}` : undefined,
                name: s.name || s.rawTitle,
                categoryId: s.groupTitle || s.category || 'ezhome',
                category: s.category || s.groupTitle || 'Ezhome',
                logo: s.logo || s.tvgLogo,
                streamUrl: s.streamUrl || s.url,
                tvgId: s.tvgId || ''
            }));
            providerCategories = Array.from(new Set(rawChannels.map(ch => ch.categoryId)))
                .map(id => ({ id, name: rawChannels.find(ch => ch.categoryId === id)?.category || id }));
            break;
        }
        case 'fasto': {
            const streams = await FastoCloudClient.getStreams(config.server, config.username, config.password);
            rawChannels = streams.map(s => ({
                key: s.stream_id ? `f:${s.stream_id}` : undefined,
                name: s.name || s.rawTitle,
                categoryId: s.groupTitle || s.category || 'fasto',
                category: s.category || s.groupTitle || 'FastoCloud',
                logo: s.logo || s.tvgLogo,
                streamUrl: s.streamUrl || s.url,
                tvgId: s.tvgId || ''
            }));
            providerCategories = Array.from(new Set(rawChannels.map(ch => ch.categoryId)))
                .map(id => ({ id, name: rawChannels.find(ch => ch.categoryId === id)?.category || id }));
            break;
        }
        case 'm3u': {
            if (!config.m3uUrl) throw new Error('A URL da lista M3U é obrigatória.');
            const text = await AquanetHttp.text(config.m3uUrl);
            rawChannels = parseM3U(text);

            // EPG XMLTV opcional
            if (config.epgUrl) {
                try {
                    const xml = await AquanetHttp.text(config.epgUrl);
                    const epgMap = parseXMLTV(xml);
                    rawChannels.forEach(ch => {
                        const programs = epgMap.get(ch.tvgId) || epgMap.get(ch.tvgName) || [];
                        if (programs.length) ch.epgPrograms = programs;
                    });
                } catch (e) {
                    console.warn('[M3U] Não foi possível carregar o EPG XMLTV:', e);
                }
            }

            rawChannels = rawChannels.map((ch, idx) => ({
                key: ch.tvgId ? `m:${ch.tvgId}:${idx}` : `m:${ch.streamUrl}`,
                name: ch.name,
                categoryId: `group:${cleanChannelName(ch.category || 'Geral')}`,
                category: cleanChannelName(ch.category || 'Geral'),
                logo: ch.tvgLogo,
                streamUrl: ch.streamUrl,
                tvgId: ch.tvgId,
                epgPrograms: ch.epgPrograms || []
            }));
            providerCategories = Array.from(new Set(rawChannels.map(ch => ch.categoryId)))
                .map(id => ({ id, name: rawChannels.find(ch => ch.categoryId === id)?.category || id }));
            break;
        }
        default: {
            throw new Error('Tipo de provedor não suportado: ' + type);
        }
    }

    return { rawChannels, providerCategories, meta };
}

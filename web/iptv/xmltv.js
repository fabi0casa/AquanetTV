/**
 * Parser simples de XMLTV / EPG
 */
function parseXMLTV(xmlString) {
    const channelMap = new Map();
    if (!xmlString) return channelMap;
    const i18n = window.AquanetI18n;
    const tr = (key, vars) => (i18n ? i18n.t(key, vars) : key);

    const channelRegex = /<channel\s+id="([^"]+)">([\s\S]*?)<\/channel>/gi;
    let chMatch;
    while ((chMatch = channelRegex.exec(xmlString)) !== null) {
        const id = chMatch[1];
        channelMap.set(id, []);
    }

    const progRegex = /<programme\s+start="([^"]+)"\s+stop="([^"]+)"\s+channel="([^"]+)">([\s\S]*?)<\/programme>/gi;
    let pMatch;
    while ((pMatch = progRegex.exec(xmlString)) !== null) {
        const startRaw = pMatch[1];
        const stopRaw = pMatch[2];
        const channelId = pMatch[3];
        const block = pMatch[4];

        if (!channelMap.has(channelId)) continue;

        const titleMatch = block.match(/<title[^>]*>([^<]+)<\/title>/i);
        const descMatch = block.match(/<desc[^>]*>([^<]+)<\/desc>/i);

        const parseDate = (dStr) => {
            if (!dStr) return null;
            const m = dStr.match(/^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/);
            if (!m) return null;
            return new Date(`${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}Z`);
        };

        const start = parseDate(startRaw);
        const stop = parseDate(stopRaw);
        if (start && stop) {
            channelMap.get(channelId).push({
                start: start.toISOString(),
                stop: stop.toISOString(),
                title: titleMatch ? decodeHtmlEntities(titleMatch[1].trim()) : tr('common.liveProgram'),
                description: descMatch ? decodeHtmlEntities(descMatch[1].trim()) : ''
            });
        }
    }

    return channelMap;
}

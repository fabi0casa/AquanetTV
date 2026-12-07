/**
 * Parser de Listas M3U / M3U8 Client-side
 */
function parseM3U(content, defaultCategory) {
    if (!content || typeof content !== 'string') return [];
    const i18n = window.AquanetI18n;
    const tr = (key, vars) => (i18n ? i18n.t(key, vars) : key);

    const lines = content.split(/\r?\n/);
    const items = [];
    let current = null;

    for (let i = 0; i < lines.length; i++) {
        const rawLine = lines[i];
        const line = rawLine.trim();
        if (!line) continue;

        if (line.startsWith('#EXTINF:')) {
            const tvgIdMatch = line.match(/tvg-id="([^"]*)"/i);
            const tvgNameMatch = line.match(/tvg-name="([^"]*)"/i);
            const tvgLogoMatch = line.match(/tvg-logo="([^"]*)"/i);
            const groupTitleMatch = line.match(/group-title="([^"]*)"/i);
            const tvgCountryMatch = line.match(/tvg-country="([^"]*)"/i);

            const commaIdx = line.lastIndexOf(',');
            let rawTitle = commaIdx !== -1 ? line.slice(commaIdx + 1).trim() : '';

            if (!rawTitle && tvgNameMatch) {
                rawTitle = tvgNameMatch[1];
            }

            current = {
                tvgId: tvgIdMatch ? tvgIdMatch[1].trim() : '',
                tvgName: tvgNameMatch ? tvgNameMatch[1].trim() : '',
                tvgLogo: tvgLogoMatch ? tvgLogoMatch[1].trim() : '',
                category: groupTitleMatch ? groupTitleMatch[1].trim() : (defaultCategory || tr('common.general')),
                name: rawTitle || tr('common.unknownChannel'),
                country: tvgCountryMatch ? tvgCountryMatch[1].toUpperCase() : 'BR',
                streamUrl: ''
            };
        } else if (!line.startsWith('#') && current) {
            if (line.startsWith('http://') || line.startsWith('https://') || line.startsWith('rtmp://')) {
                current.streamUrl = line;
                items.push(current);
                current = null;
            }
        }
    }

    return items;
}

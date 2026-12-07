function decodeHtmlEntities(str) {
    if (!str) return '';
    return str
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#039;/g, "'")
        .replace(/&#xE1;/gi, 'á')
        .replace(/&#xE9;/gi, 'é')
        .replace(/&#xED;/gi, 'í')
        .replace(/&#xF3;/gi, 'ó')
        .replace(/&#xFA;/gi, 'ú')
        .replace(/&#xE3;/gi, 'ã')
        .replace(/&#xF5;/gi, 'õ')
        .replace(/&#xE7;/gi, 'ç');
}

function stripEmoji(value) {
    if (!value) return '';
    try {
        return String(value)
            .replace(/\p{Extended_Pictographic}/gu, '')
            .replace(/[\uFE0F\u200D\u20E3]/g, '');
    } catch (e) {
        return String(value).replace(/[\u2600-\u27BF]|[\uD800-\uDBFF][\uDC00-\uDFFF]/g, '');
    }
}

function cleanChannelName(rawName) {
    const i18n = window.AquanetI18n;
    const fallback = i18n ? i18n.t('channel.upper') : 'CANAL';
    if (!rawName) return fallback;
    return stripEmoji(decodeHtmlEntities(rawName))
        .replace(/CANAIS:\s*/gi, '')
        .trim() || fallback;
}

/**
 * Ordena nomes de categorias/playlists de canais em ordem alfabética,
 * colocando as letras primeiro e os nomes que começam com dígitos depois
 * (ex.: "Canais | Abertos" antes de "24 Canais | DragonBall").
 * O localeCompare puro coloca números antes de letras, o que deixava a
 * lista de playlists fora da ordem alfabética esperada.
 */
function compareChannelGroupNames(a, b) {
    const nameA = String(a === undefined || a === null ? '' : a).trim();
    const nameB = String(b === undefined || b === null ? '' : b).trim();
    const aStartsWithDigit = /^\d/.test(nameA);
    const bStartsWithDigit = /^\d/.test(nameB);
    if (aStartsWithDigit !== bStartsWithDigit) return aStartsWithDigit ? 1 : -1;
    return nameA.localeCompare(nameB, 'pt-BR', { numeric: true, sensitivity: 'base' });
}

function buildChannelKey(rawCh, index) {
    if (!rawCh) return `channel-${index}`;
    if (rawCh.key) return String(rawCh.key);
    if (rawCh.stream_id) return `x:${rawCh.stream_id}`;
    if (rawCh.tvgId) return `epg:${rawCh.tvgId}:${index}`;
    const urlPart = rawCh.streamUrl || rawCh.url || '';
    if (urlPart) return `url:${urlPart}`;
    return `name:${stripEmoji(rawCh.name || rawCh.title || '')}-${index}`;
}

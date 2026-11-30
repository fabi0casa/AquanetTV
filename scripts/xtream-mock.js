/**
 * Servidor Xtream Codes falso para testes locais.
 *
 * Uso:
 *   node scripts/xtream-mock.js
 *   node scripts/xtream-mock.js 8099
 *
 * Credenciais: usuário "usuario" / senha "123"
 *
 * Endpoints:
 *   http://IP:8099/player_api.php
 *   http://IP:8099/playlist.m3u
 *   http://IP:8099/epg.xml
 *
 * O servidor escuta em 0.0.0.0 e imprime os IPs da rede local para uso
 * em TV Box / Smart TV.
 */

const http = require('http');
const os = require('os');
const { URL } = require('url');

const PORT = Number(process.argv[2]) || 8099;
const USER = 'usuario';
const PASS = '123';
const HOST = `http://localhost:${PORT}`;
const SLOT_MS = 30 * 60 * 1000;
const EPG_SLOTS = 48; // 24 horas

/* ------------------------------------------------------------------ *
 * Dados mockados
 * ------------------------------------------------------------------ */

const liveCategories = [
    { category_id: '10', category_name: 'Notícias', parent_id: 0 },
    { category_id: '20', category_name: 'Esportes', parent_id: 0 },
    { category_id: '30', category_name: 'Filmes', parent_id: 0 },
    { category_id: '40', category_name: 'Séries', parent_id: 0 },
    { category_id: '50', category_name: 'Infantil', parent_id: 0 },
    { category_id: '60', category_name: 'Documentários', parent_id: 0 },
    { category_id: '70', category_name: 'Música', parent_id: 0 }
];

const CHANNELS = [
    { num: 1, slug: 'aquanet-news', name: 'Aquanet News HD', category_id: '10', stream_id: 1001, color: '#1e88e5' },
    { num: 2, slug: 'jornal-24', name: 'Jornal 24', category_id: '10', stream_id: 1002, color: '#0d47a1' },
    { num: 3, slug: 'mundo-agora', name: 'Mundo Agora', category_id: '10', stream_id: 1003, color: '#42a5f5' },
    { num: 4, slug: 'aquanet-sports', name: 'Aquanet Sports', category_id: '20', stream_id: 1004, color: '#43a047' },
    { num: 5, slug: 'futebol-total', name: 'Futebol Total', category_id: '20', stream_id: 1005, color: '#2e7d32' },
    { num: 6, slug: 'arena-radical', name: 'Arena Radical', category_id: '20', stream_id: 1006, color: '#66bb6a' },
    { num: 7, slug: 'cine-aquanet', name: 'Cine Aquanet', category_id: '30', stream_id: 1007, color: '#8e24aa' },
    { num: 8, slug: 'classicos-hd', name: 'Clássicos HD', category_id: '30', stream_id: 1008, color: '#5e35b1' },
    { num: 9, slug: 'series-one', name: 'Series One', category_id: '40', stream_id: 1009, color: '#d81b60' },
    { num: 10, slug: 'drama-box', name: 'Drama Box', category_id: '40', stream_id: 1010, color: '#ad1457' },
    { num: 11, slug: 'kids-zone', name: 'Kids Zone', category_id: '50', stream_id: 1011, color: '#fb8c00' },
    { num: 12, slug: 'anime-club', name: 'Anime Club', category_id: '50', stream_id: 1012, color: '#f4511e' },
    { num: 13, slug: 'historia-viva', name: 'História Viva', category_id: '60', stream_id: 1013, color: '#00897b' },
    { num: 14, slug: 'music-hits', name: 'Music Hits', category_id: '70', stream_id: 1014, color: '#00acc1' }
];

const CATEGORY_NAMES = new Map(liveCategories.map(c => [String(c.category_id), c.category_name]));

const EPG_TITLES = {
    '10': ['Jornal Aquanet', 'Mundo em Foco', 'Debate Aberto', 'Boletim Aero'],
    '20': ['Arena Ao Vivo', 'Gols da Rodada', 'Treino Livre', 'Mesa Redonda'],
    '30': ['Sessão Pipoca', 'Cine Clássico', 'Making Of', 'Curta Aero'],
    '40': ['Maratona da Série', 'Episódio Especial', 'Bastidores', 'Próxima Temporada'],
    '50': ['Clube dos Aeroamigos', 'Desenho Animado', 'Oficina Criativa', 'Hora do Recreio'],
    '60': ['Planeta Azul', 'Grandes Civilizações', 'Ciência Hoje', 'Natureza Selvagem'],
    '70': ['Top Hits', 'Clipe da Hora', 'Acústico Aero', 'Playlist 2000']
};

const vodCategories = [
    { category_id: '100', category_name: 'Ação', parent_id: 0 },
    { category_id: '110', category_name: 'Aventura', parent_id: 0 },
    { category_id: '120', category_name: 'Drama', parent_id: 0 },
    { category_id: '130', category_name: 'Ficção', parent_id: 0 }
];

const MOVIES = [
    { name: 'Aventura nas Nuvens', category_id: '110', rating: '8.1', color: '#1e88e5' },
    { name: 'O Último Sinal', category_id: '130', rating: '7.8', color: '#5e35b1' },
    { name: 'Cidade de Vidro', category_id: '120', rating: '7.5', color: '#00897b' },
    { name: 'Missão Atlântico', category_id: '100', rating: '8.4', color: '#0277bd' },
    { name: 'Noite Neon', category_id: '130', rating: '7.2', color: '#d81b60' },
    { name: 'Planeta Azul', category_id: '110', rating: '8.8', color: '#039be5' },
    { name: 'Coração de Aço', category_id: '100', rating: '7.9', color: '#546e7a' },
    { name: 'Rota 2000', category_id: '110', rating: '7.1', color: '#fb8c00' },
    { name: 'Jardim Secreto', category_id: '120', rating: '8.0', color: '#43a047' },
    { name: 'Código Frutiger', category_id: '130', rating: '8.6', color: '#00acc1' },
    { name: 'Tempestade Solar', category_id: '100', rating: '7.7', color: '#f4511e' },
    { name: 'Onda Perfeita', category_id: '120', rating: '7.4', color: '#26a69a' }
];

const SERIES = [
    { name: 'Sinais do Amanhã', category_id: '200', releaseDate: '2024-03-10', color: '#1e88e5' },
    { name: 'Bairro Azul', category_id: '210', releaseDate: '2023-08-22', color: '#00897b' },
    { name: 'Linha de Frente', category_id: '200', releaseDate: '2025-01-15', color: '#d81b60' },
    { name: 'Mistérios do Oceano', category_id: '220', releaseDate: '2024-11-02', color: '#0277bd' },
    { name: 'Turma Aero', category_id: '210', releaseDate: '2022-06-18', color: '#fb8c00' },
    { name: 'Código 90', category_id: '220', releaseDate: '2025-05-09', color: '#5e35b1' }
];

const seriesCategories = [
    { category_id: '200', category_name: 'Drama', parent_id: 0 },
    { category_id: '210', category_name: 'Comédia', parent_id: 0 },
    { category_id: '220', category_name: 'Mistério', parent_id: 0 }
];

const SAMPLE_HLS = [
    'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
    'https://test-streams.mux.dev/pts_shift/master.m3u8',
    'https://test-streams.mux.dev/tos_ismc/main.m3u8'
];

const SAMPLE_MP4 = [
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/Sintel.mp4',
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4'
];

/* ------------------------------------------------------------------ *
 * Helpers
 * ------------------------------------------------------------------ */

function escapeXml(value) {
    return String(value === undefined || value === null ? '' : value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
}

function base64(value) {
    return Buffer.from(String(value || ''), 'utf8').toString('base64');
}

function pad(value) {
    return String(value).padStart(2, '0');
}

function formatDateTime(ms) {
    const d = new Date(ms);
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
}

function formatXmltvDate(ms) {
    const d = new Date(ms);
    return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())} +0000`;
}

function buildEpgForChannel(channel, nowMs) {
    const base = Math.floor((nowMs - 60 * 60 * 1000) / SLOT_MS) * SLOT_MS;
    const titles = EPG_TITLES[String(channel.category_id)] || ['Programação Aquanet'];
    const programs = [];

    for (let i = 0; i < EPG_SLOTS; i++) {
        const start = base + i * SLOT_MS;
        const stop = start + SLOT_MS;
        const title = `${titles[i % titles.length]} ${i + 1}`;
        const description = `${title} no canal ${channel.name}. Programação de demonstração da categoria ${CATEGORY_NAMES.get(String(channel.category_id)) || 'Geral'}.`;

        programs.push({
            id: `${channel.stream_id}-${i + 1}`,
            epg_id: channel.slug,
            title: base64(title),
            description: base64(description),
            start: formatDateTime(start),
            end: formatDateTime(stop),
            start_timestamp: Math.floor(start / 1000),
            stop_timestamp: Math.floor(stop / 1000),
            lang: 'pt',
            has_archive: 0
        });
    }

    return programs;
}

function buildLiveStreams(baseUrl) {
    return CHANNELS.map(ch => ({
        num: ch.num,
        name: ch.name,
        stream_type: 'live',
        stream_id: ch.stream_id,
        stream_icon: `${baseUrl}/logos/${ch.slug}.svg`,
        epg_channel_id: ch.slug,
        added: '2025-01-01 00:00:00',
        category_id: ch.category_id,
        custom_sid: '',
        tv_archive: 0,
        direct_source: '',
        tv_archive_duration: 0
    }));
}

function buildVodStreams(baseUrl, categoryId) {
    return MOVIES.map((movie, idx) => ({
        num: idx + 1,
        name: movie.name,
        stream_type: 'movie',
        stream_id: 5001 + idx,
        stream_icon: `${baseUrl}/posters/movie-${idx + 1}.svg`,
        rating: movie.rating,
        rating_5based: Number(movie.rating) / 2,
        added: '2025-02-01 12:00:00',
        category_id: movie.category_id,
        container_extension: 'mp4',
        custom_sid: '',
        direct_source: ''
    })).filter(item => !categoryId || String(item.category_id) === String(categoryId));
}

function buildSeries(baseUrl, categoryId) {
    return SERIES.map((serie, idx) => ({
        num: idx + 1,
        name: serie.name,
        series_id: 6001 + idx,
        cover: `${baseUrl}/posters/series-${idx + 1}.svg`,
        plot: `Série de demonstração ${serie.name}.`,
        cast: 'Elenco Aquanet',
        director: 'Equipe Aero',
        genre: 'Demonstração',
        releaseDate: serie.releaseDate,
        last_modified: '2025-02-01 12:00:00',
        rating: '8.0',
        rating_5based: 4,
        backdrop_path: [],
        youtube_trailer: '',
        episode_run_time: '45',
        category_id: serie.category_id
    })).filter(item => !categoryId || String(item.category_id) === String(categoryId));
}

function buildSeriesInfo(seriesId) {
    const index = Number(seriesId) - 6001;
    const serie = SERIES[index];
    if (!serie) return {};

    const seasons = [];
    const episodes = {};

    for (let season = 1; season <= 2; season++) {
        const seasonEpisodes = [];
        for (let ep = 1; ep <= 4; ep++) {
            const id = Number(seriesId) * 10 + season * 10 + ep;
            const episode = {
                id,
                episode_num: ep,
                title: `${serie.name} - T${season}E${ep}`,
                container_extension: 'mp4',
                season,
                info: {
                    plot: `Episódio ${ep} da temporada ${season} de ${serie.name}.`,
                    duration: '45 min',
                    rating: '8.0'
                }
            };
            seasonEpisodes.push(episode);
        }
        seasons.push({
            season_number: season,
            name: `Temporada ${season}`,
            cover: '',
            cover_big: '',
            episodes: seasonEpisodes
        });
        episodes[String(season)] = seasonEpisodes;
    }

    return {
        seasons,
        info: { name: serie.name, cover: '', plot: `Série ${serie.name}.` },
        episodes
    };
}

function logoPlaceholder(initials, name, color) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 180">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset="0.45" stop-color="${color}"/>
      <stop offset="1" stop-color="#061a33"/>
    </linearGradient>
    <linearGradient id="shine" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.85"/>
      <stop offset="0.5" stop-color="#ffffff" stop-opacity="0.08"/>
      <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="320" height="180" rx="26" fill="url(#bg)"/>
  <rect x="8" y="8" width="304" height="164" rx="20" fill="none" stroke="#ffffff" stroke-opacity="0.65" stroke-width="3"/>
  <rect x="14" y="14" width="292" height="72" rx="14" fill="url(#shine)"/>
  <text x="160" y="104" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="52" font-weight="800" fill="#ffffff" stroke="#06213d" stroke-width="3" paint-order="stroke">${escapeXml(initials)}</text>
  <text x="160" y="146" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="19" font-weight="700" fill="#eaf6ff">${escapeXml(name)}</text>
</svg>`;
}

function posterPlaceholder(title, subtitle, color) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 450">
  <defs>
    <linearGradient id="p" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${color}"/>
      <stop offset="0.55" stop-color="#0b2b55"/>
      <stop offset="1" stop-color="#020b1a"/>
    </linearGradient>
    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff" stop-opacity="0.55"/>
      <stop offset="0.4" stop-color="#ffffff" stop-opacity="0.05"/>
      <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="300" height="450" fill="url(#p)"/>
  <rect x="10" y="10" width="280" height="430" rx="14" fill="none" stroke="#ffffff" stroke-opacity="0.5" stroke-width="2"/>
  <rect x="16" y="16" width="268" height="180" rx="10" fill="url(#g)"/>
  <circle cx="150" cy="180" r="58" fill="#ffffff" fill-opacity="0.12" stroke="#ffffff" stroke-opacity="0.35" stroke-width="2"/>
  <text x="150" y="196" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="42" font-weight="800" fill="#ffffff">AQUA</text>
  <text x="150" y="300" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="800" fill="#ffffff">${escapeXml(title)}</text>
  <text x="150" y="330" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="600" fill="#bfe4ff">${escapeXml(subtitle)}</text>
</svg>`;
}

function buildM3U(baseUrl) {
    const lines = ['#EXTM3U'];
    CHANNELS.forEach(ch => {
        lines.push(`#EXTINF:-1 tvg-id="${ch.slug}" tvg-name="${escapeXml(ch.name)}" tvg-logo="${baseUrl}/logos/${ch.slug}.svg" group-title="${escapeXml(CATEGORY_NAMES.get(String(ch.category_id)) || 'Geral')}",${escapeXml(ch.name)}`);
        lines.push(`${baseUrl}/live/${USER}/${PASS}/${ch.stream_id}.ts`);
    });
    return lines.join('\n');
}

function buildXmltv(nowMs) {
    const lines = ['<?xml version="1.0" encoding="UTF-8"?>', '<tv>'];
    CHANNELS.forEach(ch => {
        lines.push(`  <channel id="${ch.slug}"><display-name>${escapeXml(ch.name)}</display-name></channel>`);
    });
    CHANNELS.forEach(ch => {
        buildEpgForChannel(ch, nowMs).forEach(program => {
            const title = Buffer.from(program.title, 'base64').toString('utf8');
            const desc = Buffer.from(program.description, 'base64').toString('utf8');
            lines.push(`  <programme start="${formatXmltvDate(program.start_timestamp * 1000)}" stop="${formatXmltvDate(program.stop_timestamp * 1000)}" channel="${ch.slug}">`);
            lines.push(`    <title>${escapeXml(title)}</title>`);
            lines.push(`    <desc>${escapeXml(desc)}</desc>`);
            lines.push('  </programme>');
        });
    });
    lines.push('</tv>');
    return lines.join('\n');
}

function getBaseUrl(req) {
    const proto = (req.headers['x-forwarded-proto'] || 'http').toString().split(',')[0];
    const host = req.headers.host || `localhost:${PORT}`;
    return `${proto}://${host}`;
}

/* ------------------------------------------------------------------ *
 * Servidor
 * ------------------------------------------------------------------ */

const server = http.createServer((req, res) => {
    const url = new URL(req.url, HOST);
    const baseUrl = getBaseUrl(req);

    const send = (status, type, body, extraHeaders) => {
        res.writeHead(status, Object.assign({
            'Content-Type': type,
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Headers': '*',
            'Access-Control-Allow-Methods': 'GET, HEAD, OPTIONS',
            'Cache-Control': 'no-cache'
        }, extraHeaders || {}));
        res.end(body);
    };

    if (req.method === 'OPTIONS') {
        send(204, 'text/plain', '');
        return;
    }

    if (url.pathname === '/health') {
        send(200, 'application/json', JSON.stringify({ ok: true, user: USER, channels: CHANNELS.length }));
        return;
    }

    if (url.pathname === '/playlist.m3u') {
        send(200, 'audio/x-mpegurl', buildM3U(baseUrl));
        return;
    }

    if (url.pathname === '/epg.xml') {
        send(200, 'application/xml', buildXmltv(Date.now()));
        return;
    }

    if (url.pathname.startsWith('/logos/') && url.pathname.endsWith('.svg')) {
        const slug = url.pathname.slice('/logos/'.length, -4);
        const channel = CHANNELS.find(ch => ch.slug === slug);
        if (!channel) {
            send(404, 'text/plain', 'logo not found');
            return;
        }
        const initials = channel.name.split(/\s+/).map(part => part[0]).join('').slice(0, 3).toUpperCase();
        send(200, 'image/svg+xml', logoPlaceholder(initials, channel.name, channel.color));
        return;
    }

    if (url.pathname.startsWith('/posters/') && url.pathname.endsWith('.svg')) {
        const file = url.pathname.slice('/posters/'.length, -4);
        const movieMatch = file.match(/^movie-(\d+)$/);
        const seriesMatch = file.match(/^series-(\d+)$/);
        if (movieMatch) {
            const movie = MOVIES[Number(movieMatch[1]) - 1];
            if (!movie) {
                send(404, 'text/plain', 'poster not found');
                return;
            }
            send(200, 'image/svg+xml', posterPlaceholder(movie.name, 'FILME • AQUANET', movie.color));
            return;
        }
        if (seriesMatch) {
            const serie = SERIES[Number(seriesMatch[1]) - 1];
            if (!serie) {
                send(404, 'text/plain', 'poster not found');
                return;
            }
            send(200, 'image/svg+xml', posterPlaceholder(serie.name, 'SÉRIE • AQUANET', serie.color));
            return;
        }
        send(404, 'text/plain', 'poster not found');
        return;
    }

    // Streams: redireciona para vídeos públicos de exemplo para o player tocar de verdade.
    if (url.pathname.startsWith('/live/')) {
        const id = Number(url.pathname.split('/').pop().replace(/\.[^.]+$/, '')) || 1001;
        const target = SAMPLE_HLS[(id - 1001) % SAMPLE_HLS.length];
        send(302, 'text/plain', '', { Location: target });
        return;
    }

    if (url.pathname.startsWith('/movie/') || url.pathname.startsWith('/series/')) {
        const id = Number(url.pathname.split('/').pop().replace(/\.[^.]+$/, '')) || 5001;
        const target = SAMPLE_MP4[Math.abs(id) % SAMPLE_MP4.length];
        send(302, 'text/plain', '', { Location: target });
        return;
    }

    if (url.pathname !== '/player_api.php') {
        send(404, 'text/plain', 'not found');
        return;
    }

    const username = url.searchParams.get('username');
    const password = url.searchParams.get('password');
    const action = url.searchParams.get('action');

    if (username !== USER || password !== PASS) {
        send(200, 'application/json', JSON.stringify({
            user_info: { auth: 0, status: 'Disabled', message: 'Credenciais inválidas. Use usuario / 123.' }
        }));
        return;
    }

    let payload = {};

    if (!action) {
        payload = {
            user_info: {
                username: USER,
                password: PASS,
                auth: 1,
                status: 'Active',
                exp_date: String(Math.floor((Date.now() + 365 * 24 * 60 * 60 * 1000) / 1000)),
                max_connections: '4',
                active_cons: '1',
                created_at: '1704067200',
                is_trial: '0',
                allowed_output_formats: ['m3u8', 'ts', 'mp4']
            },
            server_info: {
                url: 'localhost',
                port: PORT,
                https_port: '',
                server_protocol: 'http',
                rtmp_port: '1935',
                timezone: 'America/Sao_Paulo'
            }
        };
    } else if (action === 'get_live_categories') {
        payload = liveCategories;
    } else if (action === 'get_live_streams') {
        payload = buildLiveStreams(baseUrl);
    } else if (action === 'get_vod_categories') {
        payload = vodCategories;
    } else if (action === 'get_vod_streams') {
        payload = buildVodStreams(baseUrl, url.searchParams.get('category_id'));
    } else if (action === 'get_series_categories') {
        payload = seriesCategories;
    } else if (action === 'get_series') {
        payload = buildSeries(baseUrl, url.searchParams.get('category_id'));
    } else if (action === 'get_series_info') {
        payload = buildSeriesInfo(url.searchParams.get('series_id'));
    } else if (action === 'get_vod_info') {
        const movie = MOVIES[Number(url.searchParams.get('vod_id')) - 5001];
        payload = movie ? { info: { name: movie.name, plot: `Filme ${movie.name}.` }, movie_data: {} } : {};
    } else if (action === 'get_short_epg' || action === 'get_simple_data_table') {
        const streamId = Number(url.searchParams.get('stream_id')) || 1001;
        const limit = Math.max(1, Math.min(48, Number(url.searchParams.get('limit')) || 24));
        const channel = CHANNELS.find(ch => ch.stream_id === streamId) || CHANNELS[0];
        const listings = buildEpgForChannel(channel, Date.now()).slice(0, limit);
        payload = { epg_listings: listings };
    } else {
        payload = [];
    }

    send(200, 'application/json', JSON.stringify(payload));
});

server.listen(PORT, '0.0.0.0', () => {
    console.log('');
    console.log('  AQUANET XTREAM MOCK');
    console.log('  -------------------');
    console.log(`  Usuário: ${USER}`);
    console.log(`  Senha:   ${PASS}`);
    console.log(`  Porta:   ${PORT}`);
    console.log('');
    console.log(`  Local:   ${HOST}`);
    const interfaces = os.networkInterfaces();
    Object.keys(interfaces).forEach(name => {
        (interfaces[name] || []).forEach(item => {
            if (item.family === 'IPv4' && !item.internal) {
                console.log(`  Rede:    http://${item.address}:${PORT}`);
            }
        });
    });
    console.log('');
    console.log(`  M3U:     ${HOST}/playlist.m3u`);
    console.log(`  EPG:     ${HOST}/epg.xml`);
    console.log(`  Canais:  ${CHANNELS.length} | Filmes: ${MOVIES.length} | Séries: ${SERIES.length}`);
    console.log('  Use a URL "Rede" no TV Box / Smart TV.');
    console.log('');
});

module.exports = { PORT, USER, PASS, HOST };

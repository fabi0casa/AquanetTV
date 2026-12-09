// Leitura e escrita de PNG RGBA de 8 bits, sem dependências.
// Usado apenas pelo build (scripts/bundle-web.js) para reduzir as imagens
// embutidas no bundle sem tocar nos arquivos originais de web/controles.

'use strict';

const zlib = require('zlib');

const SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

let crcTable = null;

function crc32(buffer) {
    if (!crcTable) {
        crcTable = new Int32Array(256);
        for (let n = 0; n < 256; n++) {
            let c = n;
            for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
            crcTable[n] = c;
        }
    }
    let crc = -1;
    for (let i = 0; i < buffer.length; i++) crc = crcTable[(crc ^ buffer[i]) & 0xff] ^ (crc >>> 8);
    return (crc ^ -1) >>> 0;
}

function makeChunk(type, data) {
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
    const out = Buffer.allocUnsafe(12 + data.length);
    out.writeUInt32BE(data.length, 0);
    body.copy(out, 4);
    out.writeUInt32BE(crc32(body), 8 + data.length);
    return out;
}

function paeth(a, b, c) {
    const p = a + b - c;
    const pa = Math.abs(p - a);
    const pb = Math.abs(p - b);
    const pc = Math.abs(p - c);
    if (pa <= pb && pa <= pc) return a;
    if (pb <= pc) return b;
    return c;
}

function decodePng(buffer) {
    if (!buffer || buffer.length < 8 || !buffer.subarray(0, 8).equals(SIGNATURE)) return null;

    let offset = 8;
    let width = 0;
    let height = 0;
    let bitDepth = 0;
    let colorType = -1;
    let interlace = 0;
    const idat = [];

    while (offset + 8 <= buffer.length) {
        const length = buffer.readUInt32BE(offset);
        const type = buffer.toString('ascii', offset + 4, offset + 8);
        const start = offset + 8;
        const end = start + length;
        if (end > buffer.length) return null;
        if (type === 'IHDR') {
            width = buffer.readUInt32BE(start);
            height = buffer.readUInt32BE(start + 4);
            bitDepth = buffer[start + 8];
            colorType = buffer[start + 9];
            interlace = buffer[start + 12];
        } else if (type === 'IDAT') {
            idat.push(buffer.subarray(start, end));
        } else if (type === 'IEND') {
            break;
        }
        offset = end + 4;
    }

    // Todos os assets do projeto são RGBA de 8 bits sem entrelace.
    if (colorType !== 6 || bitDepth !== 8 || interlace !== 0 || !width || !height) return null;
    if (!idat.length) return null;

    let raw;
    try {
        raw = zlib.inflateSync(Buffer.concat(idat));
    } catch (e) {
        return null;
    }

    const bpp = 4;
    const stride = width * bpp;
    if (raw.length < (stride + 1) * height) return null;

    const data = Buffer.allocUnsafe(stride * height);
    let pos = 0;
    for (let y = 0; y < height; y++) {
        const filter = raw[pos++];
        const rowStart = y * stride;
        const prevStart = rowStart - stride;
        for (let x = 0; x < stride; x++) {
            const value = raw[pos + x];
            const left = x >= bpp ? data[rowStart + x - bpp] : 0;
            const up = y > 0 ? data[prevStart + x] : 0;
            const upLeft = (y > 0 && x >= bpp) ? data[prevStart + x - bpp] : 0;
            let out;
            switch (filter) {
                case 0: out = value; break;
                case 1: out = value + left; break;
                case 2: out = value + up; break;
                case 3: out = value + ((left + up) >> 1); break;
                case 4: out = value + paeth(left, up, upLeft); break;
                default: return null;
            }
            data[rowStart + x] = out & 0xff;
        }
        pos += stride;
    }

    return { width, height, data };
}

function encodePng(width, height, data) {
    const bpp = 4;
    const stride = width * bpp;
    const rows = Buffer.allocUnsafe((stride + 1) * height);
    const attempts = [0, 1, 2, 3, 4].map(() => Buffer.allocUnsafe(stride));

    let pos = 0;
    for (let y = 0; y < height; y++) {
        const rowStart = y * stride;
        const prevStart = rowStart - stride;
        let bestFilter = 0;
        let bestScore = Infinity;

        for (let f = 0; f < 5; f++) {
            const target = attempts[f];
            let score = 0;
            for (let x = 0; x < stride; x++) {
                const value = data[rowStart + x];
                const left = x >= bpp ? data[rowStart + x - bpp] : 0;
                const up = y > 0 ? data[prevStart + x] : 0;
                const upLeft = (y > 0 && x >= bpp) ? data[prevStart + x - bpp] : 0;
                let filtered;
                switch (f) {
                    case 0: filtered = value; break;
                    case 1: filtered = value - left; break;
                    case 2: filtered = value - up; break;
                    case 3: filtered = value - ((left + up) >> 1); break;
                    default: filtered = value - paeth(left, up, upLeft); break;
                }
                const byte = filtered & 0xff;
                target[x] = byte;
                score += byte < 128 ? byte : 256 - byte;
            }
            if (score < bestScore) {
                bestScore = score;
                bestFilter = f;
            }
        }

        rows[pos++] = bestFilter;
        attempts[bestFilter].copy(rows, pos);
        pos += stride;
    }

    const header = Buffer.allocUnsafe(13);
    header.writeUInt32BE(width, 0);
    header.writeUInt32BE(height, 4);
    header[8] = 8;  // bit depth
    header[9] = 6;  // RGBA
    header[10] = 0;
    header[11] = 0;
    header[12] = 0;

    return Buffer.concat([
        SIGNATURE,
        makeChunk('IHDR', header),
        makeChunk('sRGB', Buffer.from([0])),
        makeChunk('IDAT', zlib.deflateSync(rows, { level: 9 })),
        makeChunk('IEND', Buffer.alloc(0))
    ]);
}

module.exports = { decodePng, encodePng };

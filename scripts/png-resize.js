// Redução de PNG RGBA no build. As fotos originais de web/controles continuam
// intactas no repositório; só a cópia embutida no bundle é reduzida.

'use strict';

const { decodePng, encodePng } = require('./png-codec');

// Média de área com alfa pré-multiplicado: evita halo claro nas bordas
// transparentes (as fotos têm fundo recortado).
function downscale(image, targetWidth, targetHeight) {
    const { width, height, data } = image;
    const out = Buffer.allocUnsafe(targetWidth * targetHeight * 4);
    const scaleX = width / targetWidth;
    const scaleY = height / targetHeight;

    for (let ty = 0; ty < targetHeight; ty++) {
        const sy0 = ty * scaleY;
        const sy1 = sy0 + scaleY;
        const yStart = Math.floor(sy0);
        const yEnd = Math.min(height, Math.ceil(sy1));

        for (let tx = 0; tx < targetWidth; tx++) {
            const sx0 = tx * scaleX;
            const sx1 = sx0 + scaleX;
            const xStart = Math.floor(sx0);
            const xEnd = Math.min(width, Math.ceil(sx1));

            let r = 0, g = 0, b = 0, a = 0, area = 0;
            for (let sy = yStart; sy < yEnd; sy++) {
                const wy = Math.min(sy + 1, sy1) - Math.max(sy, sy0);
                if (wy <= 0) continue;
                let rowOffset = sy * width * 4;
                for (let sx = xStart; sx < xEnd; sx++) {
                    const wx = Math.min(sx + 1, sx1) - Math.max(sx, sx0);
                    if (wx <= 0) continue;
                    const w = wy * wx;
                    const at = rowOffset + sx * 4;
                    const alpha = data[at + 3];
                    if (alpha === 0) continue;
                    const factor = w * alpha;
                    r += data[at] * factor;
                    g += data[at + 1] * factor;
                    b += data[at + 2] * factor;
                    a += factor;
                    area += w;
                }
            }

            const target = (ty * targetWidth + tx) * 4;
            if (a > 0) {
                out[target] = Math.round(r / a);
                out[target + 1] = Math.round(g / a);
                out[target + 2] = Math.round(b / a);
                out[target + 3] = Math.round(a / area);
            } else {
                out[target] = 0;
                out[target + 1] = 0;
                out[target + 2] = 0;
                out[target + 3] = 0;
            }
        }
    }

    return out;
}

/**
 * Reduz o PNG para caber em maxSide × maxSide. Devolve o buffer original
 * quando a imagem já é pequena, não é PNG ou o decode falha.
 */
function resizePng(buffer, maxSide) {
    const image = decodePng(buffer);
    if (!image) return buffer;

    const longest = Math.max(image.width, image.height);
    if (longest <= maxSide) return buffer;

    const ratio = maxSide / longest;
    const targetWidth = Math.max(1, Math.round(image.width * ratio));
    const targetHeight = Math.max(1, Math.round(image.height * ratio));

    const scaled = downscale(image, targetWidth, targetHeight);
    return encodePng(targetWidth, targetHeight, scaled);
}

module.exports = { resizePng };

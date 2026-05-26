const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const root = path.resolve(__dirname, '..');
const assetsDir = path.join(root, 'assets');

function makeCrcTable() {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[n] = c >>> 0;
  }
  return table;
}

const crcTable = makeCrcTable();

function crc32(buffer) {
  let c = 0xffffffff;
  for (let i = 0; i < buffer.length; i += 1) {
    c = crcTable[(c ^ buffer[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const typeBuffer = Buffer.from(type);
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  typeBuffer.copy(out, 4);
  data.copy(out, 8);
  out.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])), 8 + data.length);
  return out;
}

function writePng(filePath, width, height, rgb) {
  const header = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const raw = Buffer.alloc((width * 3 + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const rawRow = y * (width * 3 + 1);
    raw[rawRow] = 0;
    rgb.copy(raw, rawRow + 1, y * width * 3, (y + 1) * width * 3);
  }

  fs.writeFileSync(
    filePath,
    Buffer.concat([
      header,
      chunk('IHDR', ihdr),
      chunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
      chunk('IEND', Buffer.alloc(0))
    ])
  );
}

function mix(a, b, t) {
  return Math.round(a + (b - a) * t);
}

function setPixel(buffer, width, x, y, color) {
  if (x < 0 || y < 0 || x >= width || y >= width) {
    return;
  }
  const i = (y * width + x) * 3;
  buffer[i] = color[0];
  buffer[i + 1] = color[1];
  buffer[i + 2] = color[2];
}

function fillCircle(buffer, width, cx, cy, radius, color) {
  const x0 = Math.max(0, Math.floor(cx - radius));
  const x1 = Math.min(width - 1, Math.ceil(cx + radius));
  const y0 = Math.max(0, Math.floor(cy - radius));
  const y1 = Math.min(width - 1, Math.ceil(cy + radius));
  const r2 = radius * radius;
  for (let y = y0; y <= y1; y += 1) {
    for (let x = x0; x <= x1; x += 1) {
      const dx = x - cx;
      const dy = y - cy;
      if (dx * dx + dy * dy <= r2) {
        setPixel(buffer, width, x, y, color);
      }
    }
  }
}

function fillRoundedRect(buffer, width, x, y, w, h, radius, color) {
  const x0 = Math.max(0, Math.floor(x));
  const x1 = Math.min(width - 1, Math.ceil(x + w));
  const y0 = Math.max(0, Math.floor(y));
  const y1 = Math.min(width - 1, Math.ceil(y + h));
  for (let py = y0; py <= y1; py += 1) {
    for (let px = x0; px <= x1; px += 1) {
      const dx = px < x + radius ? x + radius - px : px > x + w - radius ? px - (x + w - radius) : 0;
      const dy = py < y + radius ? y + radius - py : py > y + h - radius ? py - (y + h - radius) : 0;
      if (dx * dx + dy * dy <= radius * radius) {
        setPixel(buffer, width, px, py, color);
      }
    }
  }
}

function pointInPolygon(x, y, points) {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i, i += 1) {
    const xi = points[i][0];
    const yi = points[i][1];
    const xj = points[j][0];
    const yj = points[j][1];
    const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi;
    if (intersect) {
      inside = !inside;
    }
  }
  return inside;
}

function fillPolygon(buffer, width, points, color) {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const x0 = Math.max(0, Math.floor(Math.min(...xs)));
  const x1 = Math.min(width - 1, Math.ceil(Math.max(...xs)));
  const y0 = Math.max(0, Math.floor(Math.min(...ys)));
  const y1 = Math.min(width - 1, Math.ceil(Math.max(...ys)));
  for (let y = y0; y <= y1; y += 1) {
    for (let x = x0; x <= x1; x += 1) {
      if (pointInPolygon(x + 0.5, y + 0.5, points)) {
        setPixel(buffer, width, x, y, color);
      }
    }
  }
}

function scalePoints(points, scale) {
  return points.map(([x, y]) => [x * scale, y * scale]);
}

function renderIcon(size) {
  const scale = 3;
  const large = size * scale;
  const buffer = Buffer.alloc(large * large * 3);

  for (let y = 0; y < large; y += 1) {
    for (let x = 0; x < large; x += 1) {
      const nx = x / (large - 1);
      const ny = y / (large - 1);
      const t = Math.min(1, Math.max(0, nx * 0.65 + ny * 0.35));
      const glow = Math.max(0, 1 - Math.hypot(nx - 0.34, ny - 0.2) * 1.7);
      const base = [
        mix(18, 14, t) + Math.round(glow * 14),
        mix(58, 132, t) + Math.round(glow * 18),
        mix(56, 126, t) + Math.round(glow * 14)
      ];
      setPixel(buffer, large, x, y, base.map((v) => Math.min(255, v)));
    }
  }

  const s = scale;
  const white = [247, 255, 250];
  const pale = [207, 239, 231];
  const mint = [159, 221, 210];
  const gold = [246, 197, 79];

  const corners = [
    [188, 188, 140, 34],
    [188, 188, 34, 140],
    [696, 188, 140, 34],
    [802, 188, 34, 140],
    [188, 802, 140, 34],
    [188, 696, 34, 140],
    [696, 802, 140, 34],
    [802, 696, 34, 140]
  ];
  for (const [x, y, w, h] of corners) {
    fillRoundedRect(buffer, large, x * s, y * s, w * s, h * s, 17 * s, white);
  }

  fillPolygon(buffer, large, scalePoints([[512, 255], [745, 395], [512, 535], [279, 395]], s), white);
  fillPolygon(buffer, large, scalePoints([[279, 395], [512, 535], [512, 790], [279, 650]], s), pale);
  fillPolygon(buffer, large, scalePoints([[745, 395], [512, 535], [512, 790], [745, 650]], s), mint);
  fillPolygon(buffer, large, scalePoints([[512, 535], [575, 497], [575, 750], [512, 790]], s), [128, 202, 191]);
  fillCircle(buffer, large, 512 * s, 648 * s, 58 * s, gold);
  fillCircle(buffer, large, 512 * s, 648 * s, 24 * s, [18, 58, 56]);

  const out = Buffer.alloc(size * size * 3);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      let r = 0;
      let g = 0;
      let b = 0;
      for (let yy = 0; yy < scale; yy += 1) {
        for (let xx = 0; xx < scale; xx += 1) {
          const i = (((y * scale + yy) * large + (x * scale + xx)) * 3);
          r += buffer[i];
          g += buffer[i + 1];
          b += buffer[i + 2];
        }
      }
      const o = (y * size + x) * 3;
      const samples = scale * scale;
      out[o] = Math.round(r / samples);
      out[o + 1] = Math.round(g / samples);
      out[o + 2] = Math.round(b / samples);
    }
  }
  return out;
}

fs.mkdirSync(assetsDir, { recursive: true });

const icon1024 = renderIcon(1024);
writePng(path.join(assetsDir, 'icon.png'), 1024, 1024, icon1024);
writePng(path.join(assetsDir, 'adaptive-icon.png'), 1024, 1024, icon1024);
writePng(path.join(assetsDir, 'splash-icon.png'), 1024, 1024, icon1024);
writePng(path.join(assetsDir, 'favicon.png'), 48, 48, renderIcon(48));

console.log('Generated StowCue app assets in assets/.');

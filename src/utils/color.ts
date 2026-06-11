/** Utilidades de color: hex ↔ hsl, nombres legibles y luminancia. */

export function normalizeHex(input: string): string | null {
  let h = input.trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(h)) h = h.split('').map((c) => c + c).join('');
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return null;
  return `#${h.toLowerCase()}`;
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const n = normalizeHex(hex) ?? '#000000';
  return {
    r: parseInt(n.slice(1, 3), 16),
    g: parseInt(n.slice(3, 5), 16),
    b: parseInt(n.slice(5, 7), 16),
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const c = (v: number) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0');
  return `#${c(r)}${c(g)}${c(b)}`;
}

export function hexToHsl(hex: string): { h: number; s: number; l: number } {
  const { r, g, b } = hexToRgb(hex);
  const rn = r / 255, gn = g / 255, bn = b / 255;
  const max = Math.max(rn, gn, bn), min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h: number;
  if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6;
  else if (max === gn) h = ((bn - rn) / d + 2) / 6;
  else h = ((rn - gn) / d + 4) / 6;
  return { h: h * 360, s, l };
}

export function hslToHex(h: number, s: number, l: number): string {
  const hue2rgb = (p: number, q: number, t: number) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  const hn = ((h % 360) + 360) % 360 / 360;
  if (s === 0) return rgbToHex(l * 255, l * 255, l * 255);
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return rgbToHex(hue2rgb(p, q, hn + 1 / 3) * 255, hue2rgb(p, q, hn) * 255, hue2rgb(p, q, hn - 1 / 3) * 255);
}

export function luminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

const COLOR_NAMES: Array<[string, string]> = [
  ['#ffffff', 'blanco'],
  ['#f5f2e9', 'crema'],
  ['#d3d3d8', 'gris claro'],
  ['#808089', 'gris'],
  ['#3a3a42', 'gris oscuro'],
  ['#0e0e13', 'negro'],
  ['#c1121f', 'rojo'],
  ['#8c1c2c', 'granate'],
  ['#6b2230', 'bordó'],
  ['#ff5a1f', 'naranja'],
  ['#ffb14d', 'naranja claro'],
  ['#f3c14b', 'amarillo'],
  ['#d4af37', 'dorado'],
  ['#84cc16', 'verde lima'],
  ['#0e7a3a', 'verde'],
  ['#0c4f2c', 'verde oscuro'],
  ['#14b8a6', 'turquesa'],
  ['#34b6f1', 'celeste'],
  ['#1a3e8c', 'azul'],
  ['#0e1c4a', 'azul marino'],
  ['#7c3aed', 'violeta'],
  ['#ec4899', 'rosa'],
  ['#8b5a2b', 'marrón'],
];

/** Nombre legible aproximado para un hex ("cuerpo azul (#1A3E8C)"). */
export function colorName(hex: string): string {
  const { r, g, b } = hexToRgb(hex);
  let best = COLOR_NAMES[0];
  let bestDist = Infinity;
  for (const entry of COLOR_NAMES) {
    const c = hexToRgb(entry[0]);
    const dist = (c.r - r) ** 2 + (c.g - g) ** 2 + (c.b - b) ** 2;
    if (dist < bestDist) {
      bestDist = dist;
      best = entry;
    }
  }
  return best[1];
}

/** Swatches sugeridos (del mockup del configurador). */
export const SUGGESTED_SWATCHES = [
  '#0e0e13',
  '#ffffff',
  '#34b6f1',
  '#c1121f',
  '#f3c14b',
  '#0e7a3a',
  '#6b2230',
  '#ff5a1f',
  '#1a3e8c',
  '#0e1c4a',
];

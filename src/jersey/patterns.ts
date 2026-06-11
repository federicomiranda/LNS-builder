/**
 * Patrones paramétricos (§3 del brief): generados por código a partir de 1–2
 * colores, nunca dibujados a mano. Todas las formas se renderizan dentro del
 * clipPath del torso, así que jamás desbordan la silueta ni pisan las mangas.
 * Fuente de la parametrización: Jersey.dc.html (patternShapes).
 */

import type { Pattern, PatternType } from '../types/design';

export interface PatternShape {
  d: string;
  fill: string;
  opacity: number;
}

export interface PatternMeta {
  type: PatternType | 'solid';
  label: string;
  /** cuántos colores configura el usuario */
  slots: 0 | 1 | 2;
  slotLabels: string[];
  /**
   * 'torso': clip al cuerpo (rayas clásicas, sash…).
   * 'garment': clip a cuerpo + mangas — como en spized/owayo, donde las
   * mangas son parte del diseño (hombros, chevrón, cruz…).
   */
  coverage: 'torso' | 'garment';
}

/*
 * Los primeros 8 (liso…jaspeado) son los del brief de LNS (§4 paso 3).
 * El resto son clásicos del fútbol sumados como extras paramétricos:
 * franja al pecho, rayas finas, banda central, mitad horizontal, diagonal
 * y damero. Agregar uno nuevo = un case en patternShapes() + una entrada acá.
 */
export const PATTERN_LIBRARY: PatternMeta[] = [
  { type: 'solid', label: 'Liso', slots: 0, slotLabels: [], coverage: 'torso' },
  { type: 'stripes-vertical', label: 'Rayas verticales', slots: 2, slotLabels: ['Base', 'Rayas'], coverage: 'torso' },
  { type: 'zigzag', label: 'Rayo', slots: 2, slotLabels: ['Base', 'Rayas'], coverage: 'torso' },
  { type: 'stripes-horizontal', label: 'Bandas / hoops', slots: 2, slotLabels: ['Base', 'Bandas'], coverage: 'torso' },
  { type: 'halves', label: 'Mitades', slots: 2, slotLabels: ['Mitad der.', 'Mitad izq.'], coverage: 'torso' },
  { type: 'sash', label: 'Banda / sash', slots: 2, slotLabels: ['Base', 'Banda'], coverage: 'torso' },
  { type: 'quarters', label: 'Cuartos', slots: 2, slotLabels: ['Base', 'Cuartos'], coverage: 'torso' },
  { type: 'chevron', label: 'Chevrón', slots: 2, slotLabels: ['Base', 'Chevrón'], coverage: 'garment' },
  { type: 'shoulders', label: 'Hombros', slots: 2, slotLabels: ['Base', 'Hombros'], coverage: 'garment' },
  { type: 'cross', label: 'Cruz', slots: 2, slotLabels: ['Base', 'Cruz'], coverage: 'garment' },
  { type: 'gradient', label: 'Degradé', slots: 2, slotLabels: ['Arriba', 'Abajo'], coverage: 'torso' },
  { type: 'heather', label: 'Jaspeado', slots: 1, slotLabels: ['Base'], coverage: 'torso' },
  { type: 'chest-band', label: 'Franja pecho', slots: 2, slotLabels: ['Base', 'Franja'], coverage: 'garment' },
  { type: 'pinstripes', label: 'Rayas finas', slots: 2, slotLabels: ['Base', 'Rayas'], coverage: 'torso' },
  { type: 'central-band', label: 'Banda central', slots: 2, slotLabels: ['Base', 'Banda'], coverage: 'torso' },
  { type: 'halves-horizontal', label: 'Mitades horiz.', slots: 2, slotLabels: ['Abajo', 'Arriba'], coverage: 'garment' },
  { type: 'diagonal-half', label: 'Diagonal', slots: 2, slotLabels: ['Abajo', 'Arriba'], coverage: 'garment' },
  { type: 'checkers', label: 'Damero', slots: 2, slotLabels: ['Base', 'Cuadros'], coverage: 'torso' },
];

export function patternMeta(type: PatternType | 'solid'): PatternMeta {
  return PATTERN_LIBRARY.find((p) => p.type === type) ?? PATTERN_LIBRARY[0];
}

function rect(x: number, y: number, w: number, h: number): string {
  return `M${x},${y} L${x + w},${y} L${x + w},${y + h} L${x},${y + h} Z`;
}

/**
 * Formas de acento del patrón (van sobre el color base del torso).
 * `gradient` no genera formas: el torso se pinta con un linearGradient.
 */
export function patternShapes(pattern: Pattern): PatternShape[] {
  const accent = pattern.colors[1] ?? '#16161c';
  const out: PatternShape[] = [];
  const acc = (d: string) => out.push({ d, fill: accent, opacity: 1 });
  // El torso va de x 92–308 (centro 200) e y 72–390; las formas se generan
  // generosas hacia afuera y el clipPath del cuerpo las recorta exacto, así
  // los diseños "nacen" en el hombro/costado y no flotan en el medio.
  switch (pattern.type) {
    case 'stripes-vertical':
      // 5 franjas de 26 u. simétricas respecto del eje central
      for (let c = 96; c <= 304; c += 52) acc(rect(c - 13, 40, 26, 420));
      break;
    case 'stripes-horizontal':
      for (let y = 104; y < 392; y += 52) acc(rect(80, y, 240, 26));
      break;
    case 'halves':
      acc(rect(40, 30, 160, 420));
      break;
    case 'sash':
      // banda de ~13 cm que nace en el hombro izquierdo y muere en el
      // costado derecho (los extremos quedan fuera de la silueta a propósito)
      acc('M84,27 L160,27 L410,277 L334,277 Z');
      break;
    case 'quarters':
      acc(rect(200, 30, 160, 205));
      acc(rect(40, 235, 160, 225));
      break;
    case 'heather':
      for (let y = 80; y < 392; y += 5) {
        out.push({ d: rect(80, y, 240, 2), fill: '#000000', opacity: 0.05 });
      }
      break;
    case 'gradient':
      break;
    case 'chest-band':
      acc(rect(40, 180, 320, 62));
      break;
    case 'pinstripes':
      for (let c = 90; c <= 310; c += 22) acc(rect(c - 3, 40, 6, 420));
      break;
    case 'central-band':
      acc(rect(174, 30, 52, 420));
      break;
    case 'halves-horizontal':
      acc(rect(40, 30, 320, 205));
      break;
    case 'diagonal-half':
      acc('M20,420 L380,60 L380,20 L20,20 Z');
      break;
    case 'checkers': {
      const size = 54;
      for (let r = 0; r < 6; r++) {
        for (let cIdx = 0; cIdx < 4; cIdx++) {
          if ((r + cIdx) % 2 === 0) acc(rect(92 + cIdx * size, 72 + r * size, size, size));
        }
      }
      break;
    }
    case 'zigzag':
      // franjas verticales quebradas estilo "rayo" (hero de spized)
      for (let c = 96; c <= 304; c += 52) acc(zigzagStripe(c));
      break;
    case 'chevron':
      // V ancha que cruza pecho y mangas
      acc('M10,108 L200,196 L390,108 L390,184 L200,272 L10,184 Z');
      break;
    case 'shoulders':
      // panel de hombros + parte alta de mangas
      acc('M10,20 L390,20 L390,152 C320,120 260,110 200,110 C140,110 80,120 10,152 Z');
      break;
    case 'cross':
      // banda vertical descentrada + banda horizontal que pisa las mangas
      acc(rect(230, 20, 56, 430));
      acc(rect(0, 148, 400, 56));
      break;
  }
  return out;
}

/** Franja vertical con quiebres en zigzag, de ~26 u. de ancho. */
function zigzagStripe(cx: number): string {
  const half = 13;
  const amp = 9;
  const step = 56;
  const pts: Array<[number, number]> = [];
  for (let y = 30, i = 0; y <= 430; y += step, i++) {
    pts.push([cx + (i % 2 === 0 ? -amp : amp), y]);
  }
  const left = pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x - half},${y}`).join(' ');
  const right = [...pts].reverse().map(([x, y]) => `L${x + half},${y}`).join(' ');
  return `${left} ${right} Z`;
}

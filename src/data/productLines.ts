import type { Pattern, ZoneId } from '../types/design';

export interface ProductLine {
  id: string;
  name: string;
  blurb: string;
  /** las líneas Subli son el camino principal full-color (v1) */
  featured?: boolean;
  preview: {
    collar?: 'crew' | 'v' | 'polo';
    colors?: Partial<Record<ZoneId, string>>;
    pattern?: Pattern | null;
  };
}

/**
 * Líneas de camisetas LNS (paso 1).
 * FUENTE DE DATOS: los NOMBRES de las 8 líneas son reales, vienen del brief de
 * LNS (EcoFast, Essentials, Sleeves, SubliFull, SubliPlus, SubliPro, Lite,
 * Plasma), igual que el destaque de las líneas Subli como camino full-color.
 * Las DESCRIPCIONES (blurb) y los presets visuales de cada card son copy
 * placeholder inventado para este build.
 * TODO: reemplazar los blurbs por las descripciones reales de catálogo de LNS.
 */
export const PRODUCT_LINES: ProductLine[] = [
  {
    id: 'SubliFull',
    name: 'SubliFull',
    blurb: 'Full color por sublimación. Sin límite de colores ni logos.',
    featured: true,
    preview: {
      pattern: { type: 'stripes-vertical', colors: ['#0e0e13', '#ff5a1f'] },
      colors: {
        'zone-sleeve-left': '#0e0e13',
        'zone-sleeve-right': '#0e0e13',
        'zone-collar': '#34b6f1',
        'zone-cuff-left': '#34b6f1',
        'zone-cuff-right': '#34b6f1',
      },
    },
  },
  {
    id: 'SubliPro',
    name: 'SubliPro',
    blurb: 'Tela premium dry-fit, para los que juegan en serio.',
    featured: true,
    preview: {
      collar: 'v',
      colors: {
        'zone-body': '#c1121f',
        'zone-sleeve-left': '#c1121f',
        'zone-sleeve-right': '#c1121f',
        'zone-side-left': '#c1121f',
        'zone-side-right': '#c1121f',
        'zone-collar': '#15151b',
        'zone-cuff-left': '#15151b',
        'zone-cuff-right': '#15151b',
      },
    },
  },
  {
    id: 'SubliPlus',
    name: 'SubliPlus',
    blurb: 'Más gramaje y terminaciones reforzadas, lista para el torneo largo.',
    featured: true,
    preview: {
      pattern: { type: 'sash', colors: ['#ffffff', '#0e7a3a'] },
      colors: {
        'zone-collar': '#0e7a3a',
        'zone-cuff-left': '#0e7a3a',
        'zone-cuff-right': '#0e7a3a',
      },
    },
  },
  {
    id: 'EcoFast',
    name: 'EcoFast',
    blurb: 'La opción rendidora: liviana, rápida y al mejor precio del vestuario.',
    preview: {
      pattern: { type: 'halves', colors: ['#34b6f1', '#0e1c4a'] },
      colors: {
        'zone-sleeve-left': '#34b6f1',
        'zone-sleeve-right': '#0e1c4a',
        'zone-collar': '#f5f2e9',
        'zone-cuff-left': '#f5f2e9',
        'zone-cuff-right': '#f5f2e9',
      },
    },
  },
  {
    id: 'Essentials',
    name: 'Essentials',
    blurb: 'Básica y noble: un lienzo limpio para tu escudo y tus colores.',
    preview: {
      colors: {
        'zone-collar': '#0e0e13',
        'zone-cuff-left': '#0e0e13',
        'zone-cuff-right': '#0e0e13',
      },
    },
  },
  {
    id: 'Sleeves',
    name: 'Sleeves',
    blurb: 'Las mangas en contraste hacen el trabajo: estilo clásico de copa.',
    preview: {
      colors: {
        'zone-body': '#f3c14b',
        'zone-side-left': '#f3c14b',
        'zone-side-right': '#f3c14b',
        'zone-sleeve-left': '#0e0e13',
        'zone-sleeve-right': '#0e0e13',
        'zone-collar': '#0e0e13',
        'zone-cuff-left': '#f3c14b',
        'zone-cuff-right': '#f3c14b',
      },
    },
  },
  {
    id: 'Lite',
    name: 'Lite',
    blurb: 'Ultraliviana y respirable, para correr los 90 y el alargue.',
    preview: {
      pattern: { type: 'heather', colors: ['#6b2230'] },
      colors: {
        'zone-sleeve-left': '#6b2230',
        'zone-sleeve-right': '#6b2230',
        'zone-collar': '#f5f2e9',
        'zone-cuff-left': '#f5f2e9',
        'zone-cuff-right': '#f5f2e9',
      },
    },
  },
  {
    id: 'Plasma',
    name: 'Plasma',
    blurb: 'Degradés y brillo de otra galaxia para un equipo que se hace notar.',
    preview: {
      pattern: { type: 'gradient', colors: ['#ff5a1f', '#7a1f00'] },
      colors: {
        'zone-sleeve-left': '#ff5a1f',
        'zone-sleeve-right': '#7a1f00',
        'zone-collar': '#15151b',
        'zone-cuff-left': '#15151b',
        'zone-cuff-right': '#15151b',
      },
    },
  },
];

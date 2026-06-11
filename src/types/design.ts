/**
 * Modelo de datos del diseño (§5 del brief).
 * Todo el diseño es un objeto serializable a JSON: se persiste en localStorage,
 * se reproduce al recargar y alimenta el resumen (WhatsApp + PDF).
 */

export type ApplicationType =
  | 'sublimado'
  | 'vinilo-flex'
  | 'sublibordado'
  | 'bordado'
  | 'vinilo-thermoflock'
  | 'vinilo-print-cut'
  | 'pro-badge';

export type Collar = 'crew' | 'v' | 'polo';
export type Sleeve = 'short' | 'long';
export type Side = 'front' | 'back';
export type Fabric = 'dry-fit-poliester' | 'algodon-peinado';

export type ZoneId =
  | 'zone-body'
  | 'zone-sleeve-left'
  | 'zone-sleeve-right'
  | 'zone-collar'
  | 'zone-cuff-left'
  | 'zone-cuff-right'
  | 'zone-side-left'
  | 'zone-side-right';

export type PatternType =
  | 'stripes-vertical'
  | 'stripes-horizontal'
  | 'halves'
  | 'sash'
  | 'quarters'
  | 'gradient'
  | 'heather'
  | 'pinstripes'
  | 'chest-band'
  | 'central-band'
  | 'halves-horizontal'
  | 'diagonal-half'
  | 'checkers'
  | 'zigzag'
  | 'chevron'
  | 'shoulders'
  | 'cross';

export interface Pattern {
  type: PatternType;
  /** 1–2 colores: [base, acento] */
  colors: string[];
}

/** Qué se está pintando: una zona del SVG o un slot de color del patrón. */
export type ColorTarget =
  | { kind: 'zone'; zone: ZoneId }
  | { kind: 'pattern'; index: 0 | 1 };

export interface JerseyNumber {
  value: string;
  application: Extract<ApplicationType, 'sublimado' | 'vinilo-flex'>;
  color?: string;
  /** posición del centro, en unidades del viewBox (400×460) */
  x?: number;
  y?: number;
  scale?: number;
}

export interface PlayerName {
  text: string;
  color?: string;
  x?: number;
  y?: number;
  scale?: number;
}

export interface Badge {
  /** dataURL de la imagen subida */
  src: string;
  x: number;
  y: number;
  scale: number;
  application: ApplicationType;
  side: Side;
}

export type SponsorPlacement = 'chest' | 'back' | 'sleeve';

export interface Sponsor {
  src: string;
  x: number;
  y: number;
  scale: number;
  placement: SponsorPlacement;
}

export type Sizes =
  | { mode: 'quick'; counts: Record<string, number> }
  | { mode: 'roster'; players: Array<{ name: string; number: string; size: string }> };

export interface Contact {
  name: string;
  phone: string;
  email: string;
  team?: string;
  notes?: string;
}

export interface DesignState {
  productLine: string;
  cut: { collar: Collar; sleeve: Sleeve };
  fabric: Fabric;
  /** color por zona, ej. { 'zone-body': '#1a3e8c' } */
  colors: Record<ZoneId, string>;
  pattern: Pattern | null;
  number?: JerseyNumber;
  playerName?: PlayerName;
  badges: Badge[];
  sponsors: Sponsor[];
  sizes: Sizes;
  contact: Contact;
  /** id corto de referencia para el pedido (se genera al confirmar) */
  designId?: string;
}

export const ZONES: ZoneId[] = [
  'zone-body',
  'zone-sleeve-left',
  'zone-sleeve-right',
  'zone-collar',
  'zone-cuff-left',
  'zone-cuff-right',
  'zone-side-left',
  'zone-side-right',
];

export const ZONE_LABELS: Record<ZoneId, string> = {
  'zone-body': 'Cuerpo',
  'zone-sleeve-left': 'Manga izq.',
  'zone-sleeve-right': 'Manga der.',
  'zone-collar': 'Cuello',
  'zone-cuff-left': 'Puño izq.',
  'zone-cuff-right': 'Puño der.',
  'zone-side-left': 'Lateral izq.',
  'zone-side-right': 'Lateral der.',
};

export const COLLAR_LABELS: Record<Collar, string> = {
  crew: 'cuello redondo',
  v: 'cuello en V',
  polo: 'cuello chomba',
};

export const SLEEVE_LABELS: Record<Sleeve, string> = {
  short: 'manga corta',
  long: 'manga larga',
};

export const FABRIC_LABELS: Record<Fabric, string> = {
  'dry-fit-poliester': 'Dry-fit poliéster',
  'algodon-peinado': 'Algodón peinado',
};

export const APPLICATION_LABELS: Record<ApplicationType, string> = {
  sublimado: 'Sublimado',
  'vinilo-flex': 'Vinilo flex',
  sublibordado: 'Sublibordado',
  bordado: 'Bordado',
  'vinilo-thermoflock': 'Vinilo thermoflock',
  'vinilo-print-cut': 'Vinilo print-cut',
  'pro-badge': 'Pro-badge (mín. 30 u.)',
};

export const SPONSOR_PLACEMENT_LABELS: Record<SponsorPlacement, string> = {
  chest: 'pecho',
  back: 'espalda',
  sleeve: 'manga',
};

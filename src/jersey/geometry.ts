/**
 * Constantes del lienzo del configurador.
 *
 * Histórico: hasta la v3 este módulo contenía la silueta dibujada a mano
 * (auditada del asset original roto). Desde la v4 la camiseta se renderiza
 * con el template vectorial licenciado adaptado en ./template.ts — ver ahí
 * la procedencia pieza por pieza. Las copias auditadas de cada versión
 * quedan en public/assets-audited/.
 *
 * Escala de referencia: la prenda renderizada ocupa ~333 u. de ancho del
 * viewBox y representa un talle M (~50 cm de pecho) → 1 cm ≈ 4.5 unidades.
 */

export const VIEW_W = 400;
export const VIEW_H = 460;

/** unidades del viewBox por centímetro real (para posicionar decoraciones) */
export const UNITS_PER_CM = 4.5;

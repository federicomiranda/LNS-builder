/**
 * Resumen estructurado del pedido — el corazón del producto (§6).
 * Una sola fuente de verdad consumida por el mensaje de WhatsApp, el PDF
 * y la card de resumen del paso 6.
 */
import type { DesignState, ZoneId } from '../types/design';
import {
  APPLICATION_LABELS,
  COLLAR_LABELS,
  FABRIC_LABELS,
  SLEEVE_LABELS,
  SPONSOR_PLACEMENT_LABELS,
  ZONE_LABELS,
} from '../types/design';
import { patternMeta } from '../jersey/patterns';
import { colorName } from '../utils/color';

export interface SummaryLine {
  label: string;
  value: string;
}

function fmtColor(hex: string): string {
  return `${colorName(hex)} (${hex.toUpperCase()})`;
}

/** Colores por zona, agrupando pares simétricos cuando coinciden. */
export function colorLines(d: DesignState): Array<{ label: string; hex: string }> {
  const out: Array<{ label: string; hex: string }> = [];
  const c = d.colors;

  if (d.pattern) {
    const meta = patternMeta(d.pattern.type);
    d.pattern.colors.forEach((hex, i) => {
      out.push({ label: `Torso · ${meta.slotLabels[i] ?? `color ${i + 1}`}`, hex });
    });
  } else {
    out.push({ label: 'Cuerpo', hex: c['zone-body'] });
    const sides: ZoneId[] = ['zone-side-left', 'zone-side-right'];
    for (const side of sides) {
      if (c[side].toLowerCase() !== c['zone-body'].toLowerCase()) {
        out.push({ label: ZONE_LABELS[side], hex: c[side] });
      }
    }
  }

  if (c['zone-sleeve-left'].toLowerCase() === c['zone-sleeve-right'].toLowerCase()) {
    out.push({ label: 'Mangas', hex: c['zone-sleeve-left'] });
  } else {
    out.push({ label: ZONE_LABELS['zone-sleeve-left'], hex: c['zone-sleeve-left'] });
    out.push({ label: ZONE_LABELS['zone-sleeve-right'], hex: c['zone-sleeve-right'] });
  }
  out.push({ label: 'Cuello', hex: c['zone-collar'] });
  if (c['zone-cuff-left'].toLowerCase() === c['zone-cuff-right'].toLowerCase()) {
    out.push({ label: 'Puños', hex: c['zone-cuff-left'] });
  } else {
    out.push({ label: ZONE_LABELS['zone-cuff-left'], hex: c['zone-cuff-left'] });
    out.push({ label: ZONE_LABELS['zone-cuff-right'], hex: c['zone-cuff-right'] });
  }
  return out;
}

export function sizesSummary(d: DesignState): string {
  if (d.sizes.mode === 'quick') {
    const entries = Object.entries(d.sizes.counts).filter(([, n]) => n > 0);
    const total = entries.reduce((a, [, n]) => a + n, 0);
    if (!total) return 'sin definir';
    return `${entries.map(([size, n]) => `${n} ${size}`).join(', ')} (total ${total})`;
  }
  const players = d.sizes.players;
  const bySize = new Map<string, number>();
  for (const p of players) bySize.set(p.size, (bySize.get(p.size) ?? 0) + 1);
  const breakdown = [...bySize.entries()].map(([size, n]) => `${n} ${size}`).join(', ');
  return `${breakdown} (total ${players.length}, roster con nombre y número en el PDF)`;
}

export function buildSummaryLines(d: DesignState): SummaryLine[] {
  const lines: SummaryLine[] = [];
  lines.push({ label: 'Línea', value: d.productLine || 'sin elegir' });
  lines.push({ label: 'Tela', value: FABRIC_LABELS[d.fabric] });
  lines.push({
    label: 'Corte',
    value: `${COLLAR_LABELS[d.cut.collar]}, ${SLEEVE_LABELS[d.cut.sleeve]}`,
  });
  lines.push({
    label: 'Colores',
    value: colorLines(d)
      .map((c) => `${c.label.toLowerCase()} ${fmtColor(c.hex)}`)
      .join(', '),
  });
  if (d.pattern) {
    const meta = patternMeta(d.pattern.type);
    lines.push({
      label: 'Patrón',
      value: `${meta.label.toLowerCase()} (${d.pattern.colors.map(colorName).join('/')})`,
    });
  } else {
    lines.push({ label: 'Patrón', value: 'liso' });
  }
  if (d.number?.value) {
    lines.push({
      label: 'Número',
      value: `${d.number.value} · ${APPLICATION_LABELS[d.number.application].toLowerCase()}${
        d.number.color ? ` · ${fmtColor(d.number.color)}` : ''
      }`,
    });
  }
  if (d.playerName?.text) {
    lines.push({ label: 'Nombre', value: d.playerName.text.toUpperCase() });
  }
  if (d.badges.length) {
    lines.push({
      label: d.badges.length > 1 ? 'Escudos' : 'Escudo',
      value: d.badges
        .map((b) => `${APPLICATION_LABELS[b.application].toLowerCase()} (adjunto)`)
        .join(', '),
    });
  }
  if (d.sponsors.length) {
    lines.push({
      label: d.sponsors.length > 1 ? 'Sponsors' : 'Sponsor',
      value: d.sponsors
        .map((s) => `${SPONSOR_PLACEMENT_LABELS[s.placement]} (adjunto)`)
        .join(', '),
    });
  }
  lines.push({ label: 'Cantidades', value: sizesSummary(d) });
  return lines;
}

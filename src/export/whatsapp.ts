/**
 * Deep link a WhatsApp con el resumen pre-armado (§6).
 *
 * LIMITACIÓN DOCUMENTADA: wa.me no permite adjuntar archivos por deep link.
 * Estrategia v1: el mensaje incluye el id de diseño y se le pide al usuario
 * descargar el PDF y adjuntarlo en el chat. Con backend (v2) el mensaje
 * incluiría un link reproducible /d/:id hosteado por LNS.
 */
import { WHATSAPP_URL } from '../data/lns';
import type { DesignState } from '../types/design';
import { buildSummaryLines } from './summary';

export function buildWhatsAppMessage(d: DesignState): string {
  const lines = buildSummaryLines(d);
  const body = lines.map((l) => `${l.label}: ${l.value}`).join('\n');

  const contactParts = [d.contact.name, d.contact.team ? `${d.contact.team}` : '']
    .filter(Boolean)
    .join(' — ');

  const parts: string[] = [
    'Hola LNS! Diseñé una camiseta y quiero presupuesto',
    '',
    body,
    '',
    `Contacto: ${contactParts || 'sin nombre'}`,
    `Tel: ${d.contact.phone}`,
  ];
  if (d.contact.email) parts.push(`Email: ${d.contact.email}`);
  if (d.contact.notes) parts.push(`Notas: ${d.contact.notes}`);
  parts.push('');
  if (d.designId) parts.push(`Ref. diseño: ${d.designId}`);
  parts.push('Ahí les adjunto el PDF con los previews y las specs 👕');

  return parts.join('\n');
}

export function whatsAppLink(d: DesignState): string {
  return WHATSAPP_URL(buildWhatsAppMessage(d));
}

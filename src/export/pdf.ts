/**
 * Hoja de especificaciones en PDF (pdf-lib): línea, tela, corte, colores por
 * zona (hex + nombre), patrón, personalización, talles y contacto, con los
 * previews frente/espalda embebidos y branding LNS.
 */
import { PDFDocument, PDFFont, PDFPage, StandardFonts, rgb, type RGB } from 'pdf-lib';
import { LNS } from '../data/lns';
import type { DesignState } from '../types/design';
import { APPLICATION_LABELS, COLLAR_LABELS, FABRIC_LABELS, SLEEVE_LABELS, SPONSOR_PLACEMENT_LABELS } from '../types/design';
import { colorName, hexToRgb } from '../utils/color';
import { patternMeta } from '../jersey/patterns';
import { colorLines, sizesSummary } from './summary';
import type { CapturedPreviews } from './capture';

const A4: [number, number] = [595.28, 841.89];
const MARGIN = 44;

const CARBON = rgb(0.055, 0.055, 0.07);
const BRASA = rgb(1, 0.353, 0.122);
const MUTED = rgb(0.45, 0.45, 0.49);
const INK = rgb(0.1, 0.1, 0.12);
const LINE = rgb(0.88, 0.88, 0.9);

/** WinAnsi no banca emojis ni caracteres fuera de latin-1. */
function sanitize(text: string): string {
  return text.replace(/[^ -ÿ]/g, '').trim();
}

function hexToRgbColor(hex: string): RGB {
  const { r, g, b } = hexToRgb(hex);
  return rgb(r / 255, g / 255, b / 255);
}

interface Ctx {
  doc: PDFDocument;
  page: PDFPage;
  y: number;
  font: PDFFont;
  bold: PDFFont;
}

function newPage(ctx: Ctx) {
  ctx.page = ctx.doc.addPage(A4);
  ctx.y = A4[1] - MARGIN;
}

function ensureSpace(ctx: Ctx, needed: number) {
  if (ctx.y - needed < MARGIN) newPage(ctx);
}

function label(ctx: Ctx, text: string) {
  ensureSpace(ctx, 26);
  ctx.page.drawText(sanitize(text).toUpperCase(), {
    x: MARGIN,
    y: ctx.y,
    size: 8,
    font: ctx.bold,
    color: MUTED,
  });
  ctx.y -= 13;
}

function value(ctx: Ctx, text: string, opts?: { size?: number; color?: RGB; x?: number }) {
  const size = opts?.size ?? 11;
  const maxWidth = A4[0] - MARGIN * 2 - ((opts?.x ?? MARGIN) - MARGIN);
  const words = sanitize(text).split(' ');
  let line = '';
  const lines: string[] = [];
  for (const w of words) {
    const probe = line ? `${line} ${w}` : w;
    if (ctx.font.widthOfTextAtSize(probe, size) > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = probe;
    }
  }
  if (line) lines.push(line);
  for (const l of lines) {
    ensureSpace(ctx, size + 6);
    ctx.page.drawText(l, {
      x: opts?.x ?? MARGIN,
      y: ctx.y,
      size,
      font: ctx.font,
      color: opts?.color ?? INK,
    });
    ctx.y -= size + 4;
  }
}

export async function buildSpecsPdf(d: DesignState, previews: CapturedPreviews): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const ctx: Ctx = { doc, page: doc.addPage(A4), y: 0, font, bold };
  const [W, H] = A4;

  // ── Header con branding LNS ──
  ctx.page.drawRectangle({ x: 0, y: H - 78, width: W, height: 78, color: CARBON });
  ctx.page.drawText('LNS', { x: MARGIN, y: H - 48, size: 26, font: bold, color: rgb(0.96, 0.95, 0.91) });
  ctx.page.drawRectangle({ x: MARGIN + 52, y: H - 46, width: 9, height: 9, color: BRASA });
  ctx.page.drawText('SPORT', { x: MARGIN + 67, y: H - 44, size: 10, font: bold, color: rgb(0.63, 0.63, 0.67) });
  ctx.page.drawText(sanitize(LNS.tagline), { x: MARGIN, y: H - 64, size: 9, font, color: rgb(0.63, 0.63, 0.67) });
  // TODO: reemplazar el wordmark dibujado por el asset real del logo cuando
  // esté disponible en la carpeta (LNS.logoWhiteUrl requiere CORS para embeber).

  const title = 'SOLICITUD DE COTIZACION';
  ctx.page.drawText(title, {
    x: W - MARGIN - bold.widthOfTextAtSize(title, 11),
    y: H - 42,
    size: 11,
    font: bold,
    color: BRASA,
  });
  const meta = `${d.designId ?? ''}  ·  ${new Date().toLocaleDateString('es-AR')}`.trim();
  ctx.page.drawText(sanitize(meta), {
    x: W - MARGIN - font.widthOfTextAtSize(sanitize(meta), 9),
    y: H - 58,
    size: 9,
    font,
    color: rgb(0.63, 0.63, 0.67),
  });

  // ── Previews frente y espalda ──
  const imgW = (W - MARGIN * 2 - 20) / 2;
  const imgH = imgW * (460 / 400);
  const imgY = H - 100 - imgH;
  const frontPng = await doc.embedPng(previews.front);
  const backPng = await doc.embedPng(previews.back);
  [
    { img: frontPng, cap: 'FRENTE' },
    { img: backPng, cap: 'ESPALDA' },
  ].forEach(({ img, cap }, i) => {
    const x = MARGIN + i * (imgW + 20);
    ctx.page.drawRectangle({
      x,
      y: imgY,
      width: imgW,
      height: imgH,
      color: rgb(0.985, 0.985, 0.99),
      borderColor: LINE,
      borderWidth: 1,
    });
    ctx.page.drawImage(img, { x: x + 8, y: imgY + 8, width: imgW - 16, height: imgH - 16 });
    ctx.page.drawText(cap, { x: x + 10, y: imgY + imgH - 18, size: 8, font: bold, color: MUTED });
  });
  ctx.y = imgY - 28;

  // ── Specs ──
  label(ctx, 'Linea  ·  Tela  ·  Corte');
  value(
    ctx,
    `${d.productLine || 'Sin elegir'}  ·  ${FABRIC_LABELS[d.fabric]}  ·  ${COLLAR_LABELS[d.cut.collar]}, ${SLEEVE_LABELS[d.cut.sleeve]}`,
  );
  ctx.y -= 8;

  label(ctx, 'Colores por zona');
  for (const c of colorLines(d)) {
    ensureSpace(ctx, 18);
    ctx.page.drawRectangle({
      x: MARGIN,
      y: ctx.y - 2,
      width: 11,
      height: 11,
      color: hexToRgbColor(c.hex),
      borderColor: LINE,
      borderWidth: 0.8,
    });
    ctx.page.drawText(sanitize(`${c.label}: ${colorName(c.hex)} (${c.hex.toUpperCase()})`), {
      x: MARGIN + 18,
      y: ctx.y,
      size: 10,
      font,
      color: INK,
    });
    ctx.y -= 16;
  }
  ctx.y -= 6;

  label(ctx, 'Patron');
  value(
    ctx,
    d.pattern
      ? `${patternMeta(d.pattern.type).label} (${d.pattern.colors.map(colorName).join(' / ')})`
      : 'Liso',
  );
  ctx.y -= 8;

  if (d.number?.value || d.playerName?.text) {
    label(ctx, 'Numero y nombre');
    if (d.number?.value) {
      value(
        ctx,
        `Numero ${d.number.value} - ${APPLICATION_LABELS[d.number.application]}${
          d.number.color ? ` - ${colorName(d.number.color)} (${d.number.color.toUpperCase()})` : ''
        }`,
      );
    }
    if (d.playerName?.text) value(ctx, `Nombre: ${d.playerName.text.toUpperCase()}`);
    ctx.y -= 8;
  }

  if (d.badges.length) {
    label(ctx, d.badges.length > 1 ? 'Escudos' : 'Escudo');
    d.badges.forEach((b, i) => {
      value(ctx, `Escudo ${i + 1}: ${APPLICATION_LABELS[b.application]} - lado ${b.side === 'front' ? 'frente' : 'espalda'} (imagen adjunta en el preview)`);
    });
    ctx.y -= 8;
  }
  if (d.sponsors.length) {
    label(ctx, d.sponsors.length > 1 ? 'Sponsors' : 'Sponsor');
    d.sponsors.forEach((s, i) => {
      value(ctx, `Sponsor ${i + 1}: ${SPONSOR_PLACEMENT_LABELS[s.placement]} (imagen adjunta en el preview)`);
    });
    ctx.y -= 8;
  }

  // ── Talles ──
  label(ctx, 'Talles y cantidades');
  if (d.sizes.mode === 'quick') {
    value(ctx, sizesSummary(d));
  } else {
    const colName = MARGIN;
    const colNum = MARGIN + 260;
    const colSize = MARGIN + 330;
    ensureSpace(ctx, 18);
    ctx.page.drawText('JUGADOR', { x: colName, y: ctx.y, size: 8, font: bold, color: MUTED });
    ctx.page.drawText('N°', { x: colNum, y: ctx.y, size: 8, font: bold, color: MUTED });
    ctx.page.drawText('TALLE', { x: colSize, y: ctx.y, size: 8, font: bold, color: MUTED });
    ctx.y -= 14;
    for (const p of d.sizes.players) {
      ensureSpace(ctx, 15);
      ctx.page.drawText(sanitize(p.name) || '-', { x: colName, y: ctx.y, size: 10, font, color: INK });
      ctx.page.drawText(sanitize(p.number) || '-', { x: colNum, y: ctx.y, size: 10, font, color: INK });
      ctx.page.drawText(sanitize(p.size) || '-', { x: colSize, y: ctx.y, size: 10, font, color: INK });
      ctx.y -= 14;
    }
    ctx.y -= 2;
    value(ctx, `Total: ${d.sizes.players.length} camisetas`, { color: INK });
  }
  ctx.y -= 8;

  // ── Contacto ──
  label(ctx, 'Contacto');
  value(ctx, `${d.contact.name}${d.contact.team ? ` - ${d.contact.team}` : ''}`);
  value(ctx, `Tel: ${d.contact.phone}${d.contact.email ? `  ·  Email: ${d.contact.email}` : ''}`);
  if (d.contact.notes) value(ctx, `Notas: ${d.contact.notes}`);

  // ── Footer en todas las páginas ──
  for (const page of doc.getPages()) {
    page.drawLine({
      start: { x: MARGIN, y: 40 },
      end: { x: W - MARGIN, y: 40 },
      color: LINE,
      thickness: 1,
    });
    page.drawText(sanitize(`LNS Sport · ${LNS.tagline} · WhatsApp ${LNS.whatsappDisplay} · ${LNS.email}`), {
      x: MARGIN,
      y: 28,
      size: 8,
      font,
      color: MUTED,
    });
  }

  return doc.save();
}

export function downloadPdf(bytes: Uint8Array, filename: string) {
  const blob = new Blob([bytes as BlobPart], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

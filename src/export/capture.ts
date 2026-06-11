/**
 * Captura de previews frente/espalda como PNG de alta resolución.
 *
 * Composición manual en canvas (la alternativa "canvas.toDataURL" del brief):
 * 1) se serializa el SVG de zonas/patrones y se rasteriza vía <img> — el
 *    clipPath nativo del torso se respeta perfecto, y
 * 2) se dibuja encima el canvas de Konva (decoraciones) en el mismo rect.
 * Se descartó html-to-image: al clonar el DOM resolvía los clip-path como
 * URL absoluta (http://…#id) y el recorte de patrones se perdía en el PNG.
 */
import { VIEW_H, VIEW_W } from '../jersey/geometry';
import type { Side } from '../types/design';

export interface CapturedPreviews {
  front: string;
  back: string;
}

const SCALE = 2.5;
const PAD = 20;

export async function capturePreviews(): Promise<CapturedPreviews> {
  await document.fonts.ready;
  // un frame extra para que Konva pinte la capa de decoraciones
  await new Promise((r) => setTimeout(r, 350));
  return {
    front: await captureSide('front'),
    back: await captureSide('back'),
  };
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('No se pudo rasterizar el SVG'));
    img.src = src;
  });
}

async function svgToImage(svgEl: SVGSVGElement): Promise<HTMLImageElement> {
  const clone = svgEl.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('width', String(VIEW_W));
  clone.setAttribute('height', String(VIEW_H));
  const xml = new XMLSerializer().serializeToString(clone);
  const url = URL.createObjectURL(new Blob([xml], { type: 'image/svg+xml;charset=utf-8' }));
  try {
    return await loadImage(url);
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function captureSide(side: Side): Promise<string> {
  const root = document.getElementById(`export-${side}`);
  const svgEl = root?.querySelector('svg');
  if (!root || !svgEl) throw new Error('Export stage no montado');

  const jersey = await svgToImage(svgEl);
  const canvas = document.createElement('canvas');
  canvas.width = (VIEW_W + PAD * 2) * SCALE;
  canvas.height = (VIEW_H + PAD * 2) * SCALE;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D no disponible');

  // fondo "lienzo" del design system: una camiseta blanca sobre blanco puro
  // sería invisible en el PNG/PDF
  ctx.fillStyle = '#e9e9ee';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  const x = PAD * SCALE;
  const y = PAD * SCALE;
  const w = VIEW_W * SCALE;
  const h = VIEW_H * SCALE;
  ctx.drawImage(jersey, x, y, w, h);
  // capas de Konva (el backing store está a pixelRatio ≥3: queda nítido)
  for (const layer of root.querySelectorAll('canvas')) {
    ctx.drawImage(layer, x, y, w, h);
  }
  return canvas.toDataURL('image/png');
}

export function downloadDataUrl(dataUrl: string, filename: string) {
  const a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  a.click();
}

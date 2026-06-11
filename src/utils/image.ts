/**
 * Procesa la imagen subida (escudo/sponsor): la reescala a un máximo razonable
 * y la convierte a dataURL PNG (conserva transparencia) para que el diseño
 * completo siga siendo un JSON serializable.
 */
const MAX_DIM = 600;

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer el archivo'));
    reader.onload = () => {
      const src = String(reader.result);
      // SVG: se conserva tal cual (vectorial, liviano)
      if (file.type === 'image/svg+xml') {
        resolve(src);
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error('Imagen inválida'));
      img.onload = () => {
        const ratio = Math.min(1, MAX_DIM / Math.max(img.width, img.height));
        const w = Math.round(img.width * ratio);
        const h = Math.round(img.height * ratio);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const c2d = canvas.getContext('2d');
        if (!c2d) {
          resolve(src);
          return;
        }
        c2d.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/png'));
      };
      img.src = src;
    };
    reader.readAsDataURL(file);
  });
}

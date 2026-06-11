# LNS Builder — Configurador de camisetas de LNS Sport

Configurador web **mobile-first** de camisetas de fútbol para **LNS Sport** (Buenos Aires).
El usuario diseña su camiseta en un wizard de 7 pasos y al confirmar se genera el paquete de
cotización: **2 PNG (frente/espalda) + PDF de especificaciones + mensaje de WhatsApp pre-armado**
hacia `wa.me/5491122788753`.

> **No es e-commerce.** No hay precios, carrito ni checkout: es una herramienta de cotización.
> El valor está en el resumen impecable que le llega a LNS para cotizar sin repreguntar.

## Cómo correr

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # type-check (tsc) + build a /dist
npm run preview    # sirve el build
```

### Deploy (Vercel, 0 config)

SPA 100 % estática, **sin variables de entorno ni `vercel.json`**: Vercel detecta el preset
Vite solo (`npm run build` → `/dist`). Los datos de LNS (WhatsApp, email, tagline) están
hardcodeados en `src/data/lns.ts` a propósito (el brief pide una herramienta self-contained);
si algún día se quieren parametrizar, ahí es el único lugar a tocar. Tampoco hace falta
rewrite de SPA: no hay routing client-side (el wizard vive en estado, no en la URL).
Apuntar un subdominio tipo `disena.lns-sport.com`; la web WordPress de LNS sólo linkea ahí.

## Stack

- **React 19 + TypeScript (strict)** sobre **Vite**
- **Zustand** (+ `persist`): el `DesignState` completo es un JSON serializable que se guarda en
  `localStorage` (`lns-design-v1`) — recargar reproduce el diseño tal cual
- **SVG + React** para zonas/patrones de la camiseta, **react-konva** para la capa interactiva
  de decoraciones arrastrables (escudo, sponsor, número, nombre)
- **TanStack Form + Zod** para roster de talles y datos de contacto
- **Tailwind CSS v4** consumiendo los design tokens de la carpeta (ver abajo)
- **PNGs por composición manual en canvas** (SVG serializado + capa Konva encima; se descartó
  html-to-image porque perdía los clipPath al clonar), **pdf-lib** (import dinámico) para el PDF

## Dónde quedaron los assets

| Ruta | Qué es |
|---|---|
| `src/jersey/template.ts` | **Fuente de verdad del render**: piezas vectoriales del template licenciado, normalizadas y con procedencia documentada pieza por pieza |
| `assets/candidates/*.svg` | Los 3 archivos de Freepik descargados por LNS (12 camisetas, mismo template base). **Fuera del repo** (gitignoreados), referencia local |
| `assets/jersey-front.svg`, `assets/jersey-back.svg` | Asset original del brief, intacto (con sus errores de generación). Gitignoreado |
| `public/assets-audited/jersey-*.svg` | Snapshot del template v4 renderizado con IDs de la convención (sí versionado) |
| `Jersey.dc.html`, `LNS Sport Configurador.dc.html`, `support.js` | Mockups/design-context de referencia, intactos y **gitignoreados** |

> **Licencia del template**: assets de Freepik (ids 33757601/33757603/33757616). Con licencia
> gratuita requieren **atribución visible**; con premium no. `// TODO` en `template.ts`:
> confirmar el plan de Freepik de LNS antes del lanzamiento.

Los design tokens (paleta Carbón/Brasa/Celeste/Cal, tipografías **Anton + Archivo**, radios
10/16/24/pill, sombras) salen de `LNS Sport Configurador.dc.html` y están declarados en
`src/index.css` (`@theme`) y consumidos como clases Tailwind.

No hay logo en la carpeta: el wordmark se dibuja en `src/components/Wordmark.tsx`
(`// TODO: reemplazar por asset real`; fallback oficial
`https://lns-sport.com/wp-content/uploads/2019/09/logo.png`).

## Auditoría de los SVG provistos (§3 del brief)

Los SVG de `assets/` venían con errores reales de generación, corregidos antes de integrar:

1. **Lado derecho corrupto** (`zone-sleeve-right`, `zone-cuff-right`, `zone-side-right`): la
   función `mirror()` que los generó sólo espejaba los pares `x,y` sueltos y **no** los tokens
   pegados a la letra de comando (`M120,84`, `C104,92`…), mezclando coordenadas de ambos lados
   (manga derecha "despegada"/flotante). Se re-derivaron con un espejado correcto alrededor de
   `x=200` (`mirrorPath()` en `src/jersey/geometry.ts`).
2. **IDs duplicados entre frente y espalda** (`#zone-body`, `#body-clip` en ambos archivos): se
   prefijan `front-`/`back-` por instancia. Frente y espalda comparten `viewBox 0 0 400 460`.
3. **Patrones**: todos parametrizados por código (1–2 colores) en `src/jersey/patterns.ts` y
   SIEMPRE clipeados a la prenda — jamás desbordan la silueta. Cada patrón declara su
   `coverage`: `'torso'` (clip al cuerpo: rayas, sash, damero…) o `'garment'` (clip a
   cuerpo + mangas, como en spized/owayo donde las mangas son parte del diseño: chevrón,
   hombros, cruz, franja, mitades horizontales, diagonal). Las formas se generan más grandes
   que la silueta a propósito para que el clip las corte exacto en hombros y costados.
   **Fuente**: los 8 patrones base vienen del brief de LNS (liso, rayas verticales, hoops,
   mitades, sash, cuartos, degradé, jaspeado); el resto son clásicos del fútbol agregados en
   iteración (rayo/zigzag, chevrón, hombros, cruz, franja pecho, rayas finas, banda central,
   mitades horizontales, diagonal, damero) — 18 en total. Agregar otro = 1 `case` en
   `patternShapes()` + 1 entrada en `PATTERN_LIBRARY`.
4. Cada zona recolorea de forma independiente vía `fill` por id (sin CSS heredado ni
   transforms raros).
5. **Silueta v4 = template vectorial profesional licenciado** (Freepik, elegido por LNS tras
   iterar 3 versiones dibujadas a mano contra referencias de spized/owayo). Auditoría del
   template: los 3 archivos comparten la misma base; cada camiseta tiene una **silueta
   completa debajo del diseño** (caso bueno), piezas separadas y cero degradés/raster. La
   cosecha por pieza está documentada en `src/jersey/template.ts`: base+laterales+pliegues de
   GHANA, mangas set-in y puños de COREA DEL SUR, cuello redondo de ESPAÑA, cuello V de
   GHANA, chomba = solapas de COREA + tapeta de PORTUGAL. Los **pliegues y brillos de tela**
   del asset se conservan como capa estática (la "textura" del look profesional). El render
   usa capas: base → patrón-torso → mangas → patrón-prenda → puños → sombreado → pliegues →
   cuello. Ajustes v4.1/v4.2 (feedback LNS): las mangas dejaron de ser piezas del asset (la
   de Corea traía el canesú del hombro pegado y generaba una separación visual) y ahora son
   **una región propia de una sola pieza** (`SLEEVE_REGIONS`) cuyo único borde real es la
   costura de la sisa — el resto del polígono se pasa de largo y el clip de la silueta lo
   recorta exacto; así los patrones de torso suben hasta el cuello y el hombro queda limpio.
   La abertura del cuello se cierra con un **tapón** (`NECK_PLUG`) — en la espalda la banda
   queda sólida y alta, y en el redondo el interior es suave (`CREW_UNDER` tapa el escote
   bajo la banda). **La manga larga se eliminó de v1** (decisión LNS). Escala: prenda ~333 u. = talle
   M (~50 cm pecho) → **1 cm ≈ 4.5 u.**; decoraciones: nombre ~10 cm bajo el cuello, número
   ~5 cm bajo el nombre, escudo ~8 cm en el pecho derecho del que mira.

### Cómo reemplazar la silueta de camiseta

1. Todo vive en `src/jersey/template.ts`: cada pieza es `{ d, src }` donde `src` indica de
   qué camiseta fuente sale (para alinearla restando su origen). Para un asset nuevo:
   sumá su origen a `ORIGINS`, pegá los `d` de sus piezas y ajustá `TPL_SCALE/TX/TY`.
2. El criterio para elegir asset está en este README (sección auditoría): vector plano,
   silueta base completa debajo del diseño, piezas separadas, frente+espalda o derivable.
3. Los patrones se clipean con la pieza `BASE` (prenda completa): los de cobertura `torso`
   se dibujan **debajo** de las mangas (que los tapan) y los `garment` **encima**.
4. Conservá la convención de IDs: `#zone-body`, `#zone-sleeve-left/right`, `#zone-collar`,
   `#zone-cuff-left/right`, `#zone-side-left/right`, `#pattern-layer-front/back`,
   `#decoration-layer-front/back` (prefijadas `front-`/`back-` en el DOM).

## Estructura

```
src/
  types/design.ts        # DesignState tipado (§5) + labels
  store/designStore.ts   # Zustand + persist; acciones del wizard
  jersey/
    geometry.ts          # paths auditados + mirrorPath()
    patterns.ts          # patrones paramétricos (1–2 colores, clip al torso)
    JerseySvg.tsx        # SVG puro de zonas (tap-to-select, highlight)
    DecorationLayer.tsx  # react-konva: número/nombre/escudos/sponsors arrastrables
    JerseyView.tsx       # SVG + Konva cableados al store
  steps/                 # los 7 pasos del wizard
  components/            # PreviewPanel, ui/ (Button, Segmented, ColorPicker…)
  export/
    summary.ts           # resumen estructurado (única fuente p/ WhatsApp+PDF+UI)
    whatsapp.ts          # deep link wa.me con el mensaje pre-armado
    capture.ts           # PNG frente/espalda (html-to-image, off-screen stage)
    pdf.ts               # hoja de especificaciones (pdf-lib, lazy)
  data/                  # líneas de producto, datos reales de LNS, talles
```

## Output de cotización

- **PNGs**: se componen en canvas desde un stage off-screen (fondo lienzo `#E9E9EE` para que
  una camiseta blanca no se pierda, 400 px @2.5x) al entrar al paso 7.
- **PDF**: branding LNS + previews embebidos + línea/tela/corte, colores por zona (swatch +
  nombre legible + hex), patrón, número/nombre y técnica, escudos/sponsors y técnica, tabla de
  talles (incluye roster con nombre y número) y contacto.
- **WhatsApp**: mensaje legible y url-encoded con todo el resumen + `Ref. LNS-XXXXXX`.

> **Limitación documentada**: `wa.me` no adjunta archivos por deep link. El mensaje lleva el
> resumen y la referencia; el usuario descarga el PDF y lo adjunta en el chat. Con backend, el
> mensaje incluiría un link reproducible `/d/:id`.

## Backend opcional (no incluido en v1)

El flujo v1 (WhatsApp + PDF descargable) funciona 100 % estático. Para persistir y emailear:

1. Serverless function (o Supabase) `POST /api/designs` que reciba
   `{ design: DesignState, pngFront, pngBack }` (el `DesignState` ya es JSON puro; las imágenes
   subidas viajan como dataURL adentro).
2. Guardar y devolver `{ id }`; servir `GET /d/:id` re-hidratando el store
   (`useDesignStore.setState(design)`).
3. Emailear el PDF a `indumentaria.LNS@gmail.com` (ej. Resend/SES). El PDF puede generarse
   client-side y subirse, o re-generarse server-side con los mismos módulos de `src/export/`.
4. Hook sugerido: en `Step7Confirm`, tras `capturePreviews()`.

## v1 vs v2

**v1 (este build)**: camiseta de fútbol, 8 líneas LNS, corte con preview que ya intercambia
el cuello (redondo/V/chomba; manga corta única), 18 patrones, color libre por zona, escudo +
sponsors + número/nombre con técnica de aplicación, talles rápido/roster, WhatsApp + PDF + PNGs,
persistencia local. Layout responsive: wizard mobile-first (preview arriba, bottom sheet) y
layout desktop del mockup (≥1024 px: barra de pasos arriba, preview grande a la izquierda,
panel de controles a la derecha). Sin precios, sin login, sin carrito.

> Las líneas de producto del paso 1 usan los **nombres reales** del catálogo LNS; las
> descripciones de cada card son placeholder (`TODO` en `src/data/productLines.ts`).

**v2+ (código preparado, no construido)**: backend de persistencia + email (arriba), conjunto
completo (short + medias), render 3D (R3F), panel admin. La geometría componible y el
`DesignState` serializable ya lo soportan.

## Datos reales LNS

WhatsApp `+54 9 11 2278-8753` · Email `indumentaria.LNS@gmail.com` · Tagline *"Vestimos tu
pasión"* · Sublimación digital full color sobre base blanca (sobre negro no sublima) ·
Numeración: sublimado / vinilo flex · Escudos: sublimado, sublibordado, bordado, vinilo
flex/thermoflock, vinilo print-cut, pro-badge (mín. 30 u.).

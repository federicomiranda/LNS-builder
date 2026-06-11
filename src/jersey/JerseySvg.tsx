import { useId } from 'react';
import type { ColorTarget, Pattern, Side, ZoneId, Collar, Sleeve } from '../types/design';
import { VIEW_H, VIEW_W } from './geometry';
import {
  ARMHOLE_SEAMS,
  BACK_COLLAR,
  BASE,
  COLLAR_PIECES,
  CREW_UNDER,
  NECK_PLUG,
  CUFFS,
  FOLDS,
  POLO_BUTTONS,
  SIDES,
  SLEEVE_REGIONS,
  clipTransform,
  groupTransform,
  pieceTransform,
  type TplPiece,
} from './template';
import { patternMeta, patternShapes } from './patterns';

export interface JerseySvgProps {
  side: Side;
  collar: Collar;
  /** la manga larga se eliminó de v1; se acepta el tipo por compat de datos */
  sleeve: Sleeve;
  colors: Record<ZoneId, string>;
  pattern: Pattern | null;
  seam?: string;
  /**
   * Emite los IDs de la convención (#zone-body, #pattern-layer-front…) con
   * prefijo front-/back- para que frente y espalda no dupliquen IDs.
   */
  withIds?: boolean;
  interactive?: boolean;
  selected?: ColorTarget | null;
  onTargetTap?: (target: ColorTarget) => void;
  className?: string;
}

function Piece({
  piece,
  ...rest
}: { piece: TplPiece } & React.SVGProps<SVGPathElement>) {
  return <path d={piece.d} transform={pieceTransform(piece.src)} {...rest} />;
}

export function JerseySvg({
  side,
  collar,
  colors,
  pattern,
  seam = 'rgba(16,16,22,0.16)',
  withIds = false,
  interactive = false,
  selected = null,
  onTargetTap,
  className,
}: JerseySvgProps) {
  const uid = useId().replace(/[^a-zA-Z0-9-]/g, '');
  const garmentClipId = `${uid}-garment-clip`;
  const gradId = `${uid}-grad`;
  const G = groupTransform();

  const isGradient = pattern?.type === 'gradient';
  const bodyFill = pattern
    ? isGradient
      ? `url(#${gradId})`
      : pattern.colors[0]
    : colors['zone-body'];

  const shapes = pattern ? patternShapes(pattern) : [];
  const meta = pattern ? patternMeta(pattern.type) : null;
  const accentSlots = meta?.slots ?? 0;
  // 'garment' pisa también las mangas → se dibuja SOBRE ellas; 'torso' va
  // debajo, así las piezas de manga lo tapan (efecto solo-torso)
  const overSleeves = meta?.coverage === 'garment';

  const zoneId = (zone: string) => (withIds ? `${side}-${zone}` : undefined);
  const tap = (target: ColorTarget) =>
    interactive && onTargetTap ? () => onTargetTap(target) : undefined;
  const zoneProps = (target: ColorTarget) => ({
    onClick: tap(target),
    style: interactive ? ({ cursor: 'pointer' } as const) : undefined,
  });

  const bodyTarget: ColorTarget = pattern
    ? { kind: 'pattern', index: 0 }
    : { kind: 'zone', zone: 'zone-body' };
  const accentTarget: ColorTarget = { kind: 'pattern', index: accentSlots === 2 ? 1 : 0 };

  // resaltado del target seleccionado (las mangas se resaltan aparte porque
  // son regiones del canvas clipeadas a la silueta, no piezas del template)
  let highlightPieces: TplPiece[] | null = null;
  let highlightSleeve: 'left' | 'right' | null = null;
  if (interactive && selected) {
    if (selected.kind === 'pattern') highlightPieces = [BASE];
    else if (selected.zone === 'zone-sleeve-left') highlightSleeve = 'left';
    else if (selected.zone === 'zone-sleeve-right') highlightSleeve = 'right';
    else {
      const map: Partial<Record<ZoneId, TplPiece[]>> = {
        'zone-body': [BASE],
        'zone-collar': side === 'front' ? COLLAR_PIECES[collar] : [BACK_COLLAR],
        'zone-cuff-left': [CUFFS.left],
        'zone-cuff-right': [CUFFS.right],
        'zone-side-left': [SIDES.left],
        'zone-side-right': [SIDES.right],
      };
      highlightPieces = map[selected.zone] ?? null;
    }
  }

  const seamProps = { stroke: seam, strokeWidth: 1.2 / 1.9, strokeLinejoin: 'round' as const };

  const patternGroup = (
    <g id={withIds ? `pattern-layer-${side}` : undefined} clipPath={`url(#${garmentClipId})`}>
      {shapes.map((s, i) => (
        <path key={i} d={s.d} fill={s.fill} opacity={s.opacity} {...zoneProps(accentTarget)} />
      ))}
    </g>
  );

  return (
    <svg
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      className={className}
      role="img"
      aria-label={`Camiseta LNS Sport — ${side === 'front' ? 'frente' : 'espalda'}`}
      style={{ display: 'block', width: '100%', height: 'auto' }}
    >
      <defs>
        <clipPath id={garmentClipId}>
          <path d={BASE.d} transform={clipTransform(BASE.src)} />
        </clipPath>
        {isGradient && pattern && (
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={pattern.colors[0]} />
            <stop offset="1" stopColor={pattern.colors[1] ?? pattern.colors[0]} />
          </linearGradient>
        )}
      </defs>

      {/* interior del cuello (se ve por la abertura; en la espalda ES el
          cuello: banda sólida y alta, sin "agujero") */}
      {(side === 'back' || collar === 'crew') && (
        <path
          d={NECK_PLUG}
          fill={colors['zone-collar']}
          {...zoneProps({ kind: 'zone', zone: 'zone-collar' })}
        />
      )}
      <g transform={G}>
        <Piece piece={BACK_COLLAR} fill={colors['zone-collar']} {...seamProps} {...zoneProps({ kind: 'zone', zone: 'zone-collar' })} />
      </g>
      {side === 'front' && (
        <g pointerEvents="none">
          {/* redondo: abertura chica, interior suave (que no parezca agujero) */}
          {collar === 'crew' && <path d={NECK_PLUG} fill="#000" opacity={0.14} />}
          <g transform={G}>
            <Piece piece={BACK_COLLAR} fill="#000" opacity={collar === 'crew' ? 0.14 : 0.28} />
          </g>
        </g>
      )}

      {/* base de la prenda (zona cuerpo) */}
      <g transform={G}>
        <Piece
          piece={BASE}
          id={zoneId('zone-body')}
          fill={bodyFill}
          {...seamProps}
          {...zoneProps(bodyTarget)}
        />
        {/* cuello redondo: la tela tapa el escote de la base ANTES de los
            patrones (así las rayas pintan encima y no queda "agujero") */}
        {side === 'front' && collar === 'crew' && (
          <>
            <Piece piece={CREW_UNDER} fill={bodyFill} pointerEvents="none" />
            <Piece piece={CREW_UNDER} fill="#000" opacity={0.06} pointerEvents="none" />
          </>
        )}
        {!pattern && (
          <>
            <Piece
              piece={SIDES.left}
              id={zoneId('zone-side-left')}
              fill={colors['zone-side-left']}
              {...zoneProps({ kind: 'zone', zone: 'zone-side-left' })}
            />
            <Piece
              piece={SIDES.right}
              id={zoneId('zone-side-right')}
              fill={colors['zone-side-right']}
              {...zoneProps({ kind: 'zone', zone: 'zone-side-right' })}
            />
          </>
        )}
      </g>

      {/* patrón solo-torso: debajo de las mangas */}
      {pattern && !overSleeves && patternGroup}

      {/* mangas: una sola pieza propia cuyo único borde real es la costura
          de la sisa; el clip de la silueta recorta el resto exacto */}
      <g clipPath={`url(#${garmentClipId})`}>
        <path
          d={SLEEVE_REGIONS.left}
          id={zoneId('zone-sleeve-left')}
          fill={colors['zone-sleeve-left']}
          {...zoneProps({ kind: 'zone', zone: 'zone-sleeve-left' })}
        />
        <path
          d={SLEEVE_REGIONS.right}
          id={zoneId('zone-sleeve-right')}
          fill={colors['zone-sleeve-right']}
          {...zoneProps({ kind: 'zone', zone: 'zone-sleeve-right' })}
        />
      </g>
      {/* costuras de la sisa */}
      <g pointerEvents="none" fill="none" stroke={seam} strokeWidth={1.2}>
        <path d={ARMHOLE_SEAMS.left} />
        <path d={ARMHOLE_SEAMS.right} />
      </g>

      {/* patrón prenda completa: sobre las mangas */}
      {pattern && overSleeves && patternGroup}

      <g transform={G}>
        <Piece
          piece={CUFFS.left}
          id={zoneId('zone-cuff-left')}
          fill={colors['zone-cuff-left']}
          {...seamProps}
          {...zoneProps({ kind: 'zone', zone: 'zone-cuff-left' })}
        />
        <Piece
          piece={CUFFS.right}
          id={zoneId('zone-cuff-right')}
          fill={colors['zone-cuff-right']}
          {...seamProps}
          {...zoneProps({ kind: 'zone', zone: 'zone-cuff-right' })}
        />
      </g>

      {/* sombreado lateral sutil (siempre, da profundidad sobre cualquier diseño) */}
      <g transform={G} style={{ mixBlendMode: 'multiply', pointerEvents: 'none' }} opacity={0.5}>
        <Piece piece={SIDES.left} fill="#cadee5" />
        <Piece piece={SIDES.right} fill="#cadee5" />
      </g>

      {/* pliegues y brillos de tela del asset */}
      <g transform={G} pointerEvents="none" opacity={0.8}>
        {FOLDS.map((p, i) => (
          <Piece key={i} piece={p} fill="#cadee5" />
        ))}
      </g>

      {/* cuello frontal */}
      {side === 'front' && (
        <g transform={G} id={zoneId('zone-collar')}>
          {COLLAR_PIECES[collar].map((p, i) => (
            <Piece
              key={i}
              piece={p}
              fill={colors['zone-collar']}
              {...seamProps}
              {...zoneProps({ kind: 'zone', zone: 'zone-collar' })}
            />
          ))}
        </g>
      )}
      {side === 'front' && collar === 'polo' && (
        <g pointerEvents="none">
          {POLO_BUTTONS.map((b, i) => (
            <circle key={i} cx={b.cx} cy={b.cy} r={b.r} fill="rgba(16,16,22,0.35)" />
          ))}
        </g>
      )}

      {/* punto de inyección estático de la convención */}
      <g id={withIds ? `decoration-layer-${side}` : undefined} />

      {highlightSleeve && (
        <g pointerEvents="none" clipPath={`url(#${garmentClipId})`}>
          <path
            d={SLEEVE_REGIONS[highlightSleeve]}
            fill="rgba(52,182,241,0.22)"
            stroke="#34b6f1"
            strokeWidth={2.5}
            strokeDasharray="7 5"
          />
        </g>
      )}
      {highlightPieces && (
        <g pointerEvents="none">
          <g transform={G}>
            {highlightPieces.map((p, i) => (
              <Piece
                key={i}
                piece={p}
                fill="none"
                stroke="#34b6f1"
                strokeWidth={2.5 / 1.9}
                strokeDasharray="4 2.6"
                strokeLinejoin="round"
              />
            ))}
          </g>
        </g>
      )}
    </svg>
  );
}

/** Miniatura no interactiva con props explícitas (cards de líneas, librería de patrones). */
export function MiniJersey(props: {
  collar?: Collar;
  sleeve?: Sleeve;
  colors?: Partial<Record<ZoneId, string>>;
  pattern?: Pattern | null;
  className?: string;
}) {
  const base: Record<ZoneId, string> = {
    'zone-body': '#ffffff',
    'zone-sleeve-left': '#ffffff',
    'zone-sleeve-right': '#ffffff',
    'zone-collar': '#16161c',
    'zone-cuff-left': '#16161c',
    'zone-cuff-right': '#16161c',
    'zone-side-left': '#ffffff',
    'zone-side-right': '#ffffff',
  };
  for (const [k, v] of Object.entries(props.colors ?? {})) {
    if (v) base[k as ZoneId] = v;
  }
  return (
    <JerseySvg
      side="front"
      collar={props.collar ?? 'crew'}
      sleeve={props.sleeve ?? 'short'}
      colors={base}
      pattern={props.pattern ?? null}
      className={props.className}
    />
  );
}

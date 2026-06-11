/**
 * Capa interactiva de decoraciones (react-konva) superpuesta al SVG:
 * número, nombre, escudos y sponsors arrastrables y escalables.
 * Las posiciones se guardan en unidades del viewBox (400×460), así el diseño
 * es independiente de la resolución y serializa sin pérdida.
 */
import { useEffect, useMemo, useState } from 'react';
import { Stage, Layer, Text, Image as KonvaImage } from 'react-konva';
import type Konva from 'konva';
import { useDesignStore } from '../store/designStore';
import type { Side } from '../types/design';
import { VIEW_H, VIEW_W } from './geometry';

/** id de selección: 'number' | 'name' | 'badge-N' | 'sponsor-N' */
export type DecoId = string;

/* Posiciones/tamaños por defecto en unidades del viewBox (1 cm ≈ 4.5 u.,
 * ver geometry.ts): nombre ~10 cm bajo la costura del cuello (y≈90),
 * número ~5 cm bajo el nombre (dorsal ~21 cm de alto),
 * escudo ~8 cm en el pecho derecho del que mira, sponsor ~23 cm centrado. */
export const NUMBER_DEFAULTS = { x: 200, y: 210, fontSize: 130 };
export const NAME_DEFAULTS = { x: 200, y: 131, fontSize: 26 };
export const BADGE_BASE_W = 36;
export const SPONSOR_BASE_W = 104;

export function sponsorSide(placement: 'chest' | 'back' | 'sleeve'): Side {
  return placement === 'back' ? 'back' : 'front';
}

function useImageEl(src: string): HTMLImageElement | null {
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  useEffect(() => {
    const el = new window.Image();
    el.onload = () => setImg(el);
    el.src = src;
    return () => {
      el.onload = null;
    };
  }, [src]);
  return img;
}

function useFontsReady(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let alive = true;
    Promise.all([
      document.fonts.load('130px Anton'),
      document.fonts.load('700 26px Archivo'),
    ])
      .catch(() => undefined)
      .then(() => {
        if (alive) setReady(true);
      });
    return () => {
      alive = false;
    };
  }, []);
  return ready;
}

interface DecorationLayerProps {
  side: Side;
  /** ancho renderizado en px; la escala del stage es width / 400 */
  width: number;
  interactive: boolean;
  selected?: DecoId | null;
  onSelect?: (id: DecoId | null) => void;
}

export function DecorationLayer({ side, width, interactive, selected, onSelect }: DecorationLayerProps) {
  const number = useDesignStore((s) => s.number);
  const playerName = useDesignStore((s) => s.playerName);
  const badges = useDesignStore((s) => s.badges);
  const sponsors = useDesignStore((s) => s.sponsors);
  const updateNumber = useDesignStore((s) => s.updateNumber);
  const updatePlayerName = useDesignStore((s) => s.updatePlayerName);
  const updateBadge = useDesignStore((s) => s.updateBadge);
  const updateSponsor = useDesignStore((s) => s.updateSponsor);

  const fontsReady = useFontsReady();
  const scale = width / VIEW_W;
  const height = (width * VIEW_H) / VIEW_W;

  const visibleBadges = useMemo(
    () => badges.map((b, index) => ({ ...b, index })).filter((b) => b.side === side),
    [badges, side],
  );
  const visibleSponsors = useMemo(
    () => sponsors.map((sp, index) => ({ ...sp, index })).filter((sp) => sponsorSide(sp.placement) === side),
    [sponsors, side],
  );

  if (width <= 0) return null;

  const halo = (id: DecoId) =>
    selected === id
      ? { shadowColor: '#34b6f1', shadowBlur: 14, shadowOpacity: 0.95 }
      : {};

  const common = (id: DecoId) => ({
    draggable: interactive,
    onClick: () => onSelect?.(id),
    onTap: () => onSelect?.(id),
    onDragStart: () => onSelect?.(id),
    ...halo(id),
  });

  const dragEnd =
    (apply: (x: number, y: number) => void) => (e: Konva.KonvaEventObject<DragEvent>) => {
      apply(Math.round(e.target.x()), Math.round(e.target.y()));
    };

  return (
    <Stage
      width={width}
      height={height}
      scaleX={scale}
      scaleY={scale}
      onClick={(e) => {
        if (e.target === e.target.getStage()) onSelect?.(null);
      }}
      onTap={(e) => {
        if (e.target === e.target.getStage()) onSelect?.(null);
      }}
    >
      <Layer key={fontsReady ? 'fonts' : 'nofonts'}>
        {side === 'back' && playerName?.text && (
          <Text
            text={playerName.text.toUpperCase()}
            x={playerName.x ?? NAME_DEFAULTS.x}
            y={playerName.y ?? NAME_DEFAULTS.y}
            scaleX={playerName.scale ?? 1}
            scaleY={playerName.scale ?? 1}
            fontSize={NAME_DEFAULTS.fontSize}
            fontFamily="Anton"
            fill={playerName.color ?? '#15151b'}
            letterSpacing={3}
            align="center"
            width={320}
            offsetX={160}
            offsetY={NAME_DEFAULTS.fontSize * 0.62}
            {...common('name')}
            onDragEnd={dragEnd((x, y) => updatePlayerName({ x, y }))}
          />
        )}
        {side === 'back' && number?.value && (
          <Text
            text={number.value}
            x={number.x ?? NUMBER_DEFAULTS.x}
            y={number.y ?? NUMBER_DEFAULTS.y}
            scaleX={number.scale ?? 1}
            scaleY={number.scale ?? 1}
            fontSize={NUMBER_DEFAULTS.fontSize}
            fontFamily="Anton"
            fill={number.color ?? '#15151b'}
            align="center"
            width={320}
            offsetX={160}
            offsetY={NUMBER_DEFAULTS.fontSize * 0.55}
            {...common('number')}
            onDragEnd={dragEnd((x, y) => updateNumber({ x, y }))}
          />
        )}
        {visibleBadges.map((b) => (
          <DecoImage
            key={`badge-${b.index}`}
            id={`badge-${b.index}`}
            src={b.src}
            x={b.x}
            y={b.y}
            scale={b.scale}
            baseW={BADGE_BASE_W}
            common={common}
            onDragEnd={dragEnd((x, y) => updateBadge(b.index, { x, y }))}
          />
        ))}
        {visibleSponsors.map((sp) => (
          <DecoImage
            key={`sponsor-${sp.index}`}
            id={`sponsor-${sp.index}`}
            src={sp.src}
            x={sp.x}
            y={sp.y}
            scale={sp.scale}
            baseW={SPONSOR_BASE_W}
            common={common}
            onDragEnd={dragEnd((x, y) => updateSponsor(sp.index, { x, y }))}
          />
        ))}
      </Layer>
    </Stage>
  );
}

function DecoImage({
  id,
  src,
  x,
  y,
  scale,
  baseW,
  common,
  onDragEnd,
}: {
  id: DecoId;
  src: string;
  x: number;
  y: number;
  scale: number;
  baseW: number;
  common: (id: DecoId) => Record<string, unknown>;
  onDragEnd: (e: Konva.KonvaEventObject<DragEvent>) => void;
}) {
  const img = useImageEl(src);
  if (!img) return null;
  const h = (baseW * img.height) / img.width;
  return (
    <KonvaImage
      image={img}
      x={x}
      y={y}
      width={baseW}
      height={h}
      offsetX={baseW / 2}
      offsetY={h / 2}
      scaleX={scale}
      scaleY={scale}
      {...common(id)}
      onDragEnd={onDragEnd}
    />
  );
}

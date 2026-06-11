/**
 * Vista completa de la camiseta: SVG de zonas + capa Konva de decoraciones,
 * cableada al store. `mode` define qué capa es interactiva:
 *  - 'zones': tocar una zona la selecciona para pintar (paso 3)
 *  - 'deco' : escudos/número/nombre/sponsors arrastrables (paso 4)
 *  - 'static': sólo visual (export, resumen)
 */
import { useLayoutEffect, useRef, useState } from 'react';
import { useDesignStore } from '../store/designStore';
import type { Side } from '../types/design';
import { luminance } from '../utils/color';
import { DecorationLayer, type DecoId } from './DecorationLayer';
import { JerseySvg } from './JerseySvg';

interface JerseyViewProps {
  side: Side;
  mode: 'static' | 'zones' | 'deco';
  /** ancho fijo en px (export); si no, se mide el contenedor */
  fixedWidth?: number;
  withIds?: boolean;
  selectedDeco?: DecoId | null;
  onSelectDeco?: (id: DecoId | null) => void;
  className?: string;
}

export function JerseyView({
  side,
  mode,
  fixedWidth,
  withIds = false,
  selectedDeco,
  onSelectDeco,
  className,
}: JerseyViewProps) {
  const collar = useDesignStore((s) => s.cut.collar);
  const sleeve = useDesignStore((s) => s.cut.sleeve);
  const colors = useDesignStore((s) => s.colors);
  const pattern = useDesignStore((s) => s.pattern);
  const colorTarget = useDesignStore((s) => s.colorTarget);
  const setColorTarget = useDesignStore((s) => s.setColorTarget);

  const ref = useRef<HTMLDivElement>(null);
  const [measured, setMeasured] = useState(0);

  useLayoutEffect(() => {
    if (fixedWidth || !ref.current) return;
    const el = ref.current;
    const update = () => setMeasured(el.clientWidth);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [fixedWidth]);

  const width = fixedWidth ?? measured;

  // Costura adaptativa: clara sobre diseños oscuros, oscura sobre claros.
  const baseHex = pattern ? pattern.colors[0] : colors['zone-body'];
  const avgLum = (luminance(baseHex) + luminance(colors['zone-sleeve-left'])) / 2;
  const seam = avgLum < 0.4 ? 'rgba(255,255,255,0.30)' : 'rgba(16,16,22,0.22)';

  return (
    <div
      ref={ref}
      className={className}
      style={{ position: 'relative', width: fixedWidth ? `${fixedWidth}px` : '100%' }}
    >
      <JerseySvg
        side={side}
        collar={collar}
        sleeve={sleeve}
        colors={colors}
        pattern={pattern}
        seam={seam}
        withIds={withIds}
        interactive={mode === 'zones'}
        selected={mode === 'zones' ? colorTarget : null}
        onTargetTap={setColorTarget}
      />
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: mode === 'deco' ? 'auto' : 'none',
        }}
      >
        <DecorationLayer
          side={side}
          width={width}
          interactive={mode === 'deco'}
          selected={selectedDeco}
          onSelect={onSelectDeco}
        />
      </div>
    </div>
  );
}

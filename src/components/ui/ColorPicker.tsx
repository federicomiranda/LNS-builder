/**
 * Picker libre estilo mockup: swatches sugeridos + slider de tono +
 * slider de luminosidad + campo hex. Sin restricciones de paleta.
 */
import { useEffect, useState } from 'react';
import { SUGGESTED_SWATCHES, hexToHsl, hslToHex, normalizeHex } from '../../utils/color';

interface ColorPickerProps {
  value: string;
  onChange: (hex: string) => void;
}

export function ColorPicker({ value, onChange }: ColorPickerProps) {
  const hsl = hexToHsl(value);
  const [hexInput, setHexInput] = useState(value);

  useEffect(() => {
    setHexInput(value);
  }, [value]);

  const setHue = (h: number) => onChange(hslToHex(h, Math.max(hsl.s, 0.15), hsl.l === 0 || hsl.l === 1 ? 0.5 : hsl.l));
  const setLight = (l: number) => onChange(hslToHex(hsl.h, hsl.s, l));

  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex flex-wrap gap-2.5" role="listbox" aria-label="Colores sugeridos">
        {SUGGESTED_SWATCHES.map((sw) => {
          const selected = sw.toLowerCase() === value.toLowerCase();
          return (
            <button
              key={sw}
              type="button"
              role="option"
              aria-selected={selected}
              aria-label={sw}
              onClick={() => onChange(sw)}
              className={`h-9 w-9 rounded-full border border-line-strong transition-transform active:scale-90 ${
                selected ? 'outline-2 outline-offset-2 outline-brasa' : ''
              }`}
              style={{ background: sw }}
            />
          );
        })}
      </div>

      <div className="rounded-(--radius-card) border border-line bg-carbon p-3.5">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-[11px] font-semibold text-muted">Color libre</span>
          <label className="flex items-center gap-1.5">
            <span className="font-display text-[13px] tracking-wider text-muted-2">HEX</span>
            <input
              name="color-hex"
              value={hexInput}
              onChange={(e) => {
                setHexInput(e.target.value);
                const ok = normalizeHex(e.target.value);
                if (ok) onChange(ok);
              }}
              spellCheck={false}
              autoComplete="off"
              aria-label="Color en hexadecimal"
              className="w-[92px] rounded-(--radius-input) border border-line-strong bg-cancha-deep px-2 py-1.5 text-center font-display text-[13px] tracking-wider text-cal uppercase outline-none focus:border-celeste"
            />
          </label>
        </div>
        <input
          type="range"
          name="color-hue"
          min={0}
          max={360}
          step={1}
          value={Math.round(hsl.h)}
          onChange={(e) => setHue(Number(e.target.value))}
          aria-label="Tono"
          className="lns-slider mb-3"
          style={{
            background:
              'linear-gradient(90deg,#ff0000,#ffea00,#28e000,#00e0d0,#0066ff,#c000ff,#ff0000)',
            ['--thumb-color' as string]: value,
          }}
        />
        <input
          type="range"
          name="color-lightness"
          min={0}
          max={100}
          step={1}
          value={Math.round(hsl.l * 100)}
          onChange={(e) => setLight(Number(e.target.value) / 100)}
          aria-label="Luminosidad"
          className="lns-slider"
          style={{
            background: `linear-gradient(90deg,#000,${hslToHex(hsl.h, Math.max(hsl.s, 0.15), 0.5)},#fff)`,
            ['--thumb-color' as string]: value,
          }}
        />
      </div>
    </div>
  );
}

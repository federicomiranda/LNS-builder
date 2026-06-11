import { useState } from 'react';
import { useDesignStore } from '../store/designStore';
import { Button } from '../components/ui/Button';
import { StepFooter } from '../components/StepFooter';
import { SectionLabel } from '../components/ui/SectionLabel';
import { ColorPicker } from '../components/ui/ColorPicker';
import { MiniJersey } from '../jersey/JerseySvg';
import { PATTERN_LIBRARY, patternMeta } from '../jersey/patterns';
import type { ColorTarget, Pattern, PatternType } from '../types/design';
import { ZONE_LABELS, type ZoneId } from '../types/design';

function sameTarget(a: ColorTarget, b: ColorTarget): boolean {
  if (a.kind === 'zone' && b.kind === 'zone') return a.zone === b.zone;
  if (a.kind === 'pattern' && b.kind === 'pattern') return a.index === b.index;
  return false;
}

export function Step3Design() {
  const [tab, setTab] = useState<'pattern' | 'colors'>('pattern');
  const colors = useDesignStore((s) => s.colors);
  const pattern = useDesignStore((s) => s.pattern);
  const colorTarget = useDesignStore((s) => s.colorTarget);
  const setColorTarget = useDesignStore((s) => s.setColorTarget);
  const applyColor = useDesignStore((s) => s.applyColor);
  const setPatternType = useDesignStore((s) => s.setPatternType);
  const setStep = useDesignStore((s) => s.setStep);

  // ── chips de target (zona o slot de patrón) ──
  const targets: Array<{ target: ColorTarget; label: string; hex: string }> = [];
  if (pattern) {
    const meta = patternMeta(pattern.type);
    pattern.colors.forEach((hex, i) => {
      targets.push({
        target: { kind: 'pattern', index: i as 0 | 1 },
        label: `Torso · ${meta.slotLabels[i] ?? `color ${i + 1}`}`,
        hex,
      });
    });
  } else {
    (['zone-body', 'zone-side-left', 'zone-side-right'] as ZoneId[]).forEach((z) =>
      targets.push({ target: { kind: 'zone', zone: z }, label: ZONE_LABELS[z], hex: colors[z] }),
    );
  }
  (
    ['zone-sleeve-left', 'zone-sleeve-right', 'zone-collar', 'zone-cuff-left', 'zone-cuff-right'] as ZoneId[]
  ).forEach((z) =>
    targets.push({ target: { kind: 'zone', zone: z }, label: ZONE_LABELS[z], hex: colors[z] }),
  );

  const current =
    colorTarget.kind === 'pattern'
      ? (pattern?.colors[colorTarget.index] ?? '#ffffff')
      : colors[colorTarget.zone];

  // miniaturas: cada patrón con los colores actuales del diseño
  const thumbBase = pattern?.colors[0] ?? colors['zone-body'];
  const thumbAccent = pattern?.colors[1] ?? '#0e0e13';

  return (
    <div className="flex flex-1 flex-col rounded-t-(--radius-sheet) border-t border-line bg-cancha px-4 lg:rounded-none lg:border-t-0 lg:bg-transparent lg:pt-2">
      <div className="mx-auto mt-2.5 mb-2 h-1 w-10 rounded-full bg-line-strong lg:hidden" />

      <div role="tablist" className="mb-4 flex gap-5 border-b border-line">
        {(
          [
            { id: 'pattern', label: 'Patrón' },
            { id: 'colors', label: 'Colores' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            role="tab"
            type="button"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`min-h-[44px] pb-1 text-[14px] transition-colors ${
              tab === t.id
                ? 'border-b-2 border-brasa font-extrabold text-cal'
                : 'font-bold text-muted'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'pattern' ? (
        <div className="grid grid-cols-4 gap-2.5 pb-4">
          {PATTERN_LIBRARY.map((p) => {
            const selected = (pattern?.type ?? 'solid') === p.type;
            const thumbPattern: Pattern | null =
              p.type === 'solid'
                ? null
                : { type: p.type as PatternType, colors: p.slots === 1 ? [thumbBase] : [thumbBase, thumbAccent] };
            return (
              <button
                key={p.type}
                type="button"
                onClick={() => setPatternType(p.type)}
                aria-pressed={selected}
                className={`rounded-[13px] border p-1.5 pb-1 transition-colors ${
                  selected ? 'border-[1.5px] border-celeste bg-carbon' : 'border-line bg-carbon'
                }`}
              >
                <div className="overflow-hidden rounded-[8px] bg-lienzo p-1">
                  <MiniJersey
                    colors={{
                      'zone-body': p.type === 'solid' ? thumbBase : undefined,
                      'zone-side-left': p.type === 'solid' ? thumbBase : undefined,
                      'zone-side-right': p.type === 'solid' ? thumbBase : undefined,
                      'zone-sleeve-left': colors['zone-sleeve-left'],
                      'zone-sleeve-right': colors['zone-sleeve-right'],
                      'zone-collar': colors['zone-collar'],
                      'zone-cuff-left': colors['zone-cuff-left'],
                      'zone-cuff-right': colors['zone-cuff-right'],
                    }}
                    pattern={thumbPattern}
                  />
                </div>
                <div
                  className={`mt-1 text-center text-[10px] leading-tight font-bold ${
                    selected ? 'text-cal' : 'text-muted'
                  }`}
                >
                  {p.label}
                </div>
              </button>
            );
          })}
          <p className="col-span-4 mt-1 text-[11px] leading-snug text-muted-2">
            Los patrones quedan recortados al torso: nunca pisan las mangas. Después pintá cada
            color desde la pestaña <span className="font-bold text-muted">Colores</span>.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-4 pb-4">
          <div>
            <SectionLabel>Zona — tocala acá o en la camiseta</SectionLabel>
            <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
              {targets.map((t) => {
                const selected = sameTarget(t.target, colorTarget);
                return (
                  <button
                    key={t.label}
                    type="button"
                    onClick={() => setColorTarget(t.target)}
                    aria-pressed={selected}
                    className={`flex flex-none items-center gap-1.5 rounded-full border py-1.5 pr-3 pl-2 ${
                      selected ? 'border-[1.5px] border-celeste bg-carbon' : 'border-line bg-carbon'
                    }`}
                  >
                    <span
                      className="h-[18px] w-[18px] rounded-full border border-line-strong"
                      style={{ background: t.hex }}
                    />
                    <span
                      className={`text-[12px] font-bold whitespace-nowrap ${selected ? 'text-cal' : 'text-muted'}`}
                    >
                      {t.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
          <ColorPicker value={current} onChange={applyColor} />
        </div>
      )}

      <StepFooter>
        <Button onClick={() => setStep(4)}>Personalizar</Button>
      </StepFooter>
    </div>
  );
}

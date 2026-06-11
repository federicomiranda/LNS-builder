import { PRODUCT_LINES } from '../data/productLines';
import { MiniJersey } from '../jersey/JerseySvg';
import { useDesignStore } from '../store/designStore';
import { Button } from '../components/ui/Button';
import { StepFooter } from '../components/StepFooter';

export function Step1Line() {
  const productLine = useDesignStore((s) => s.productLine);
  const setProductLine = useDesignStore((s) => s.setProductLine);
  const setStep = useDesignStore((s) => s.setStep);

  return (
    <div className="flex flex-1 flex-col px-4">
      <h2 className="font-display mt-2 mb-1 text-[26px] leading-[1.1] uppercase">
        ¿Con qué arrancás?
      </h2>
      <p className="mb-4 text-[13px] leading-snug text-muted">
        Elegí la línea LNS, después la hacés tuya: corte, patrón, colores, escudo, nombre y número.
      </p>

      <div className="flex flex-col gap-3 pb-4">
        {PRODUCT_LINES.map((line) => {
          const selected = productLine === line.id;
          return (
            <button
              key={line.id}
              type="button"
              onClick={() => setProductLine(line.id)}
              aria-pressed={selected}
              className={`flex items-center gap-3 rounded-(--radius-card) border p-3 text-left transition-colors ${
                selected
                  ? 'border-[1.5px] border-brasa bg-cancha shadow-[0_8px_24px_rgba(255,90,31,0.14)]'
                  : 'border-line bg-cancha-deep active:bg-cancha'
              }`}
            >
              <div className="h-[76px] w-[58px] flex-none overflow-hidden rounded-[9px] bg-lienzo p-1.5">
                <MiniJersey
                  collar={line.preview.collar}
                  colors={line.preview.colors}
                  pattern={line.preview.pattern}
                />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-display text-[17px] tracking-[0.3px] uppercase">
                    {line.name}
                  </span>
                  {line.featured && (
                    <span className="rounded-full bg-celeste/15 px-2 py-0.5 text-[9px] font-extrabold tracking-wider text-celeste-soft uppercase">
                      Full color
                    </span>
                  )}
                </div>
                <div className="mt-0.5 text-[12px] leading-snug text-muted">{line.blurb}</div>
              </div>
              <div
                className={`flex h-[22px] w-[22px] flex-none items-center justify-center rounded-full ${
                  selected ? 'bg-brasa' : 'border-[1.5px] border-line-strong'
                }`}
              >
                {selected && (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12l5 5 9-11" />
                  </svg>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <StepFooter>
        <Button disabled={!productLine} onClick={() => setStep(2)}>
          Continuar
        </Button>
      </StepFooter>
    </div>
  );
}

import { useDesignStore } from '../store/designStore';
import { Button } from '../components/ui/Button';
import { StepFooter } from '../components/StepFooter';
import { SectionLabel } from '../components/ui/SectionLabel';
import type { Collar, Fabric } from '../types/design';

const COLLAR_ICONS: Record<Collar, string> = {
  crew: 'M12 4 Q20 14 28 4',
  v: 'M12 4 L20 16 L28 4',
  polo: 'M11 5 L17 11 L20 7 L23 11 L29 5',
};

function OptionCard({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`min-h-[64px] flex-1 rounded-[13px] border bg-carbon px-2 py-3 text-center transition-colors ${
        selected ? 'border-[1.5px] border-celeste' : 'border-line-strong active:border-line-strong'
      }`}
    >
      {children}
    </button>
  );
}

export function Step2Cut() {
  const cut = useDesignStore((s) => s.cut);
  const fabric = useDesignStore((s) => s.fabric);
  const setCollar = useDesignStore((s) => s.setCollar);
  const setFabric = useDesignStore((s) => s.setFabric);
  const setStep = useDesignStore((s) => s.setStep);

  const collars: Array<{ id: Collar; label: string }> = [
    { id: 'crew', label: 'Redondo' },
    { id: 'v', label: 'En V' },
    { id: 'polo', label: 'Chomba' },
  ];
  const fabrics: Array<{ id: Fabric; label: string; hint: string }> = [
    { id: 'dry-fit-poliester', label: 'Dry-fit poliéster', hint: 'Liviana, transpirable, secado rápido. La deportiva.' },
    { id: 'algodon-peinado', label: 'Algodón peinado', hint: 'Fresca, para el paseo y el tercer tiempo.' },
  ];

  return (
    <div className="flex flex-1 flex-col rounded-t-(--radius-sheet) border-t border-line bg-cancha px-4 lg:rounded-none lg:border-t-0 lg:bg-transparent lg:pt-4">
      <div className="mx-auto mt-2.5 mb-3 h-1 w-10 rounded-full bg-line-strong lg:hidden" />

      <SectionLabel>Cuello</SectionLabel>
      <div className="mb-5 flex gap-2">
        {collars.map((c) => (
          <OptionCard key={c.id} selected={cut.collar === c.id} onClick={() => setCollar(c.id)}>
            <svg width="28" height="20" viewBox="0 0 40 30" className="mx-auto mb-1">
              <path
                d={COLLAR_ICONS[c.id]}
                fill="none"
                stroke={cut.collar === c.id ? '#34b6f1' : '#9a9aa6'}
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div className={`text-[12px] font-bold ${cut.collar === c.id ? 'text-cal' : 'text-muted'}`}>
              {c.label}
            </div>
          </OptionCard>
        ))}
      </div>

      {/* manga larga eliminada de v1 a pedido de LNS: todas van manga corta */}
      <SectionLabel>Tela</SectionLabel>
      <div className="mb-4 flex flex-col gap-2 pb-2">
        {fabrics.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFabric(f.id)}
            aria-pressed={fabric === f.id}
            className={`rounded-[13px] border bg-carbon px-3.5 py-3 text-left ${
              fabric === f.id ? 'border-[1.5px] border-celeste' : 'border-line-strong'
            }`}
          >
            <div className={`text-[13px] font-bold ${fabric === f.id ? 'text-cal' : 'text-muted'}`}>
              {f.label}
            </div>
            <div className="mt-0.5 text-[11px] text-muted-2">{f.hint}</div>
          </button>
        ))}
      </div>

      <StepFooter>
        <Button onClick={() => setStep(3)}>Seguir con el diseño</Button>
      </StepFooter>
    </div>
  );
}

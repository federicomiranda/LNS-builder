import { useRef } from 'react';
import { useForm } from '@tanstack/react-form';
import { z } from 'zod';
import { useDesignStore, totalUnits } from '../store/designStore';
import { Button } from '../components/ui/Button';
import { StepFooter } from '../components/StepFooter';
import { SectionLabel } from '../components/ui/SectionLabel';
import { Segmented } from '../components/ui/Segmented';
import { FieldErrors, fieldClass } from '../components/ui/Field';
import { ADULT_SIZES, ALL_SIZES, KID_SIZES } from '../data/lns';

const playerSchema = z.object({
  name: z.string().trim().min(1, 'Falta el nombre'),
  number: z.string().regex(/^\d{0,2}$/, 'Hasta 2 dígitos'),
  size: z.string().min(1, 'Elegí el talle'),
});

type Player = z.infer<typeof playerSchema>;

const EMPTY_PLAYER: Player = { name: '', number: '', size: 'M' };

export function Step5Sizes() {
  const sizes = useDesignStore((s) => s.sizes);
  const setSizes = useDesignStore((s) => s.setSizes);
  const bumpQuickCount = useDesignStore((s) => s.bumpQuickCount);
  const setStep = useDesignStore((s) => s.setStep);

  // el store es la única fuente de verdad; cacheamos el modo inactivo para
  // que alternar roster ⇄ rápida no pierda lo cargado
  const mode = sizes.mode;
  const counts = sizes.mode === 'quick' ? sizes.counts : {};
  const lastQuick = useRef<Record<string, number>>({});
  const lastRoster = useRef<Player[]>([]);
  if (sizes.mode === 'quick') lastQuick.current = sizes.counts;
  else lastRoster.current = sizes.players;

  const initialPlayers = lastRoster.current.length
    ? lastRoster.current
    : [{ ...EMPTY_PLAYER }];

  const total = totalUnits(sizes);

  const switchMode = (m: 'roster' | 'quick') => {
    if (m === mode) return;
    if (m === 'quick') setSizes({ mode: 'quick', counts: lastQuick.current });
    else setSizes({ mode: 'roster', players: initialPlayers });
  };

  const setCount = (size: string, delta: number) => bumpQuickCount(size, delta);

  return (
    <div className="flex flex-1 flex-col px-4">
      <h2 className="font-display mt-2 mb-1 text-[22px] leading-tight uppercase">
        Talles y cantidades
      </h2>
      <p className="mb-4 text-[13px] text-muted">
        Cargá el plantel con nombre y número, o directamente cuántas por talle.
      </p>

      <Segmented
        className="mb-4 !rounded-(--radius-input)"
        options={[
          { value: 'roster', label: 'Por jugador' },
          { value: 'quick', label: 'Carga rápida' },
        ]}
        value={mode}
        onChange={switchMode}
      />

      {mode === 'quick' ? (
        <div className="flex flex-col gap-4 pb-3">
          {(
            [
              { label: 'Adultos', items: ADULT_SIZES },
              { label: 'Niños', items: KID_SIZES },
            ] as const
          ).map((group) => (
            <div key={group.label}>
              <SectionLabel>{group.label}</SectionLabel>
              <div className="grid grid-cols-2 gap-2">
                {group.items.map((size) => {
                  const n = counts[size] ?? 0;
                  return (
                    <div
                      key={size}
                      className={`flex items-center justify-between rounded-(--radius-input) border px-2.5 py-2 ${
                        n > 0 ? 'border-celeste/60 bg-cancha-deep' : 'border-line bg-cancha-deep'
                      }`}
                    >
                      <span className="font-display w-8 text-[15px] text-cal">{size}</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          aria-label={`Restar talle ${size}`}
                          onClick={() => setCount(size, -1)}
                          className="flex h-9 w-9 items-center justify-center rounded-[8px] bg-cancha-raised text-[18px] text-muted active:text-cal"
                        >
                          –
                        </button>
                        <span className="font-display w-7 text-center text-[17px] text-cal">{n}</span>
                        <button
                          type="button"
                          aria-label={`Sumar talle ${size}`}
                          onClick={() => setCount(size, 1)}
                          className="flex h-9 w-9 items-center justify-center rounded-[8px] bg-cancha-raised text-[18px] text-cal"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
          <p className="text-[11px] text-muted-2">
            ¿Talles dama u otros especiales? Aclaralo en las notas del paso siguiente.
          </p>
        </div>
      ) : (
        <RosterForm initialPlayers={initialPlayers} />
      )}

      <StepFooter>
        <div className="mb-2.5 flex items-center justify-between px-1">
          <span className="text-[12px] font-semibold text-muted">Total del pedido</span>
          <span className="font-display text-[18px] text-cal">
            {total} {total === 1 ? 'camiseta' : 'camisetas'}
          </span>
        </div>
        <Button disabled={total === 0} onClick={() => setStep(6)}>
          Continuar
        </Button>
      </StepFooter>
    </div>
  );
}

function RosterForm({ initialPlayers }: { initialPlayers: Player[] }) {
  const setSizes = useDesignStore((s) => s.setSizes);

  const form = useForm({
    defaultValues: { players: initialPlayers },
    listeners: {
      onChange: ({ formApi }) => {
        setSizes({ mode: 'roster', players: formApi.state.values.players });
      },
    },
  });

  return (
    <div className="flex flex-col gap-2 pb-3">
      <div className="flex px-1 text-[9px] font-extrabold tracking-wider text-muted-2 uppercase">
        <span className="flex-1">Jugador</span>
        <span className="w-[52px] text-center">N°</span>
        <span className="w-[64px] text-center">Talle</span>
        <span className="w-[36px]" />
      </div>
      <form.Field name="players" mode="array">
        {(playersField) => (
          <>
            {playersField.state.value.map((_, i) => (
              <div
                key={i}
                className="flex items-start gap-1.5 rounded-[11px] border border-line bg-cancha-deep p-2"
              >
                <form.Field
                  name={`players[${i}].name`}
                  validators={{ onChange: playerSchema.shape.name }}
                >
                  {(field) => (
                    <div className="flex-1">
                      <input
                        name={`player-${i}-name`}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={(e) => field.handleChange(e.target.value)}
                        placeholder="Nombre"
                        aria-label={`Nombre jugador ${i + 1}`}
                        className={`${fieldClass(field.state.meta.errors.length > 0)} !py-2 text-[13px]`}
                      />
                      <FieldErrors errors={field.state.meta.errors.map((e) => e?.message ?? '')} />
                    </div>
                  )}
                </form.Field>
                <form.Field
                  name={`players[${i}].number`}
                  validators={{ onChange: playerSchema.shape.number }}
                >
                  {(field) => (
                    <input
                      name={`player-${i}-number`}
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value.replace(/\D/g, '').slice(0, 2))}
                      inputMode="numeric"
                      placeholder="–"
                      aria-label={`Número jugador ${i + 1}`}
                      className={`${fieldClass(false)} !w-[52px] !px-1 !py-2 text-center font-display text-[14px]`}
                    />
                  )}
                </form.Field>
                <form.Field name={`players[${i}].size`}>
                  {(field) => (
                    <select
                      name={`player-${i}-size`}
                      value={field.state.value}
                      onChange={(e) => field.handleChange(e.target.value)}
                      aria-label={`Talle jugador ${i + 1}`}
                      className={`${fieldClass(false)} !w-[64px] !px-1 !py-2 text-center text-[13px]`}
                    >
                      {ALL_SIZES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  )}
                </form.Field>
                <button
                  type="button"
                  aria-label={`Quitar jugador ${i + 1}`}
                  onClick={() => playersField.removeValue(i)}
                  className="mt-1 flex h-9 w-9 flex-none items-center justify-center rounded-[8px] bg-cancha-raised text-[14px] text-muted"
                >
                  ✕
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => playersField.pushValue({ ...EMPTY_PLAYER })}
              className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-[11px] border-[1.5px] border-dashed border-line-strong text-[13px] font-bold text-celeste"
            >
              <span className="text-[17px] leading-none">+</span> Agregar jugador
            </button>
          </>
        )}
      </form.Field>
    </div>
  );
}

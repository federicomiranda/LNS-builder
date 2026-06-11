import { useForm } from '@tanstack/react-form';
import { z } from 'zod';
import { designStateOf, totalUnits, useDesignStore } from '../store/designStore';
import { Button } from '../components/ui/Button';
import { StepFooter } from '../components/StepFooter';
import { SectionLabel } from '../components/ui/SectionLabel';
import { TextField, TextAreaField } from '../components/ui/Field';
import { JerseyView } from '../jersey/JerseyView';
import { COLLAR_LABELS, SLEEVE_LABELS } from '../types/design';
import { patternMeta } from '../jersey/patterns';

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Contanos tu nombre'),
  phone: z
    .string()
    .trim()
    .regex(/^[\d\s+\-()]{8,}$/, 'Pasanos un teléfono válido (mín. 8 dígitos)'),
  email: z.union([z.literal(''), z.string().email('Ese email no parece válido')]),
  team: z.string(),
  notes: z.string().max(500, 'Máximo 500 caracteres'),
});

function errs(errors: Array<{ message?: string } | string | undefined>): string[] {
  return errors.map((e) => (typeof e === 'string' ? e : (e?.message ?? ''))).filter(Boolean);
}

export function Step6Contact() {
  const store = useDesignStore();
  const design = designStateOf(store);
  const total = totalUnits(design.sizes);

  const form = useForm({
    defaultValues: {
      name: design.contact.name,
      phone: design.contact.phone,
      email: design.contact.email,
      team: design.contact.team ?? '',
      notes: design.contact.notes ?? '',
    },
    validators: { onSubmit: contactSchema },
    onSubmit: ({ value }) => {
      store.setContact(value);
      store.setStep(7);
    },
  });

  return (
    <form
      className="flex flex-1 flex-col px-4"
      onSubmit={(e) => {
        e.preventDefault();
        void form.handleSubmit();
      }}
    >
      {/* resumen del diseño */}
      <div className="mt-2 mb-4 flex items-center gap-3 rounded-(--radius-card) border border-line bg-linear-to-br from-cancha-raised to-cancha-deep p-3">
        <div className="h-[72px] w-[56px] flex-none overflow-hidden rounded-[10px] bg-lienzo p-1.5">
          <JerseyView side="front" mode="static" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="font-display text-[16px] uppercase">Tu diseño</div>
          <div className="mt-0.5 text-[11px] leading-relaxed text-muted">
            {design.productLine || 'Camiseta'} · {COLLAR_LABELS[design.cut.collar]} ·{' '}
            {SLEEVE_LABELS[design.cut.sleeve]}
            <br />
            {design.pattern ? patternMeta(design.pattern.type).label : 'Liso'} ·{' '}
            <span className="font-bold text-celeste">
              {total} {total === 1 ? 'camiseta' : 'camisetas'}
            </span>
          </div>
        </div>
      </div>

      <SectionLabel>Tus datos</SectionLabel>
      <div className="flex flex-col gap-3 pb-3">
        <form.Field name="name" validators={{ onBlur: contactSchema.shape.name }}>
          {(f) => (
            <TextField
              label="Nombre *"
              name="name"
              value={f.state.value}
              onBlur={f.handleBlur}
              onChange={(e) => f.handleChange(e.target.value)}
              placeholder="Martín Rojas"
              autoComplete="name"
              errors={errs(f.state.meta.errors)}
            />
          )}
        </form.Field>
        <form.Field name="team">
          {(f) => (
            <TextField
              label="Equipo / club"
              name="team"
              value={f.state.value}
              onChange={(e) => f.handleChange(e.target.value)}
              placeholder="Los Pibes FC"
            />
          )}
        </form.Field>
        <div className="grid grid-cols-2 gap-2.5">
          <form.Field name="phone" validators={{ onBlur: contactSchema.shape.phone }}>
            {(f) => (
              <TextField
                label="Teléfono *"
                name="phone"
                value={f.state.value}
                onBlur={f.handleBlur}
                onChange={(e) => f.handleChange(e.target.value)}
                placeholder="11 5555-5555"
                inputMode="tel"
                autoComplete="tel"
                errors={errs(f.state.meta.errors)}
              />
            )}
          </form.Field>
          <form.Field name="email" validators={{ onBlur: contactSchema.shape.email }}>
            {(f) => (
              <TextField
                label="Email (opcional)"
                name="email"
                value={f.state.value}
                onBlur={f.handleBlur}
                onChange={(e) => f.handleChange(e.target.value)}
                placeholder="vos@mail.com"
                inputMode="email"
                autoComplete="email"
                errors={errs(f.state.meta.errors)}
              />
            )}
          </form.Field>
        </div>
        <form.Field name="notes" validators={{ onChange: contactSchema.shape.notes }}>
          {(f) => (
            <TextAreaField
              label="Notas para LNS"
              name="notes"
              value={f.state.value}
              onChange={(e) => f.handleChange(e.target.value)}
              placeholder="Fechas, talles especiales, arquero distinto, lo que sumes…"
              errors={errs(f.state.meta.errors)}
            />
          )}
        </form.Field>
      </div>

      <StepFooter>
        <form.Subscribe selector={(s) => s.isSubmitting}>
          {(isSubmitting) => (
            <Button type="submit" disabled={isSubmitting}>
              Revisar y enviar
            </Button>
          )}
        </form.Subscribe>
      </StepFooter>
    </form>
  );
}

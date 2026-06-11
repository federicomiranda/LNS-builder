import { useRef } from 'react';
import { useDesignStore } from '../store/designStore';
import { Button } from '../components/ui/Button';
import { StepFooter } from '../components/StepFooter';
import { SectionLabel } from '../components/ui/SectionLabel';
import { fileToDataUrl } from '../utils/image';
import { normalizeHex } from '../utils/color';
import type { ApplicationType, SponsorPlacement } from '../types/design';
import { APPLICATION_LABELS } from '../types/design';

const BADGE_APPLICATIONS: ApplicationType[] = [
  'sublimado',
  'sublibordado',
  'bordado',
  'vinilo-flex',
  'vinilo-thermoflock',
  'vinilo-print-cut',
  'pro-badge',
];

const NUMBER_SWATCHES = ['#15151b', '#ffffff', '#ff5a1f', '#34b6f1', '#c1121f', '#f3c14b'];

const SPONSOR_DEFAULTS: Record<SponsorPlacement, { x: number; y: number }> = {
  chest: { x: 200, y: 248 },
  back: { x: 200, y: 372 },
  sleeve: { x: 102, y: 134 },
};

function selectClass() {
  return 'w-full rounded-(--radius-input) border border-line-strong bg-carbon px-2.5 py-2.5 text-[13px] font-bold text-cal outline-none focus:border-celeste';
}

function MiniColorRow({ value, onChange }: { value: string; onChange: (hex: string) => void }) {
  return (
    <div className="flex items-center gap-2">
      {NUMBER_SWATCHES.map((sw) => (
        <button
          key={sw}
          type="button"
          aria-label={`Color ${sw}`}
          onClick={() => onChange(sw)}
          className={`h-7 w-7 flex-none rounded-full border border-line-strong active:scale-90 ${
            sw.toLowerCase() === value.toLowerCase() ? 'outline-2 outline-offset-2 outline-celeste' : ''
          }`}
          style={{ background: sw }}
        />
      ))}
      <input
        name="deco-color-hex"
        defaultValue={value}
        key={value}
        onBlur={(e) => {
          const ok = normalizeHex(e.target.value);
          if (ok) onChange(ok);
        }}
        aria-label="Color hex"
        className="w-[78px] rounded-(--radius-input) border border-line-strong bg-carbon px-2 py-1.5 text-center font-display text-[12px] tracking-wider text-cal uppercase outline-none focus:border-celeste"
      />
    </div>
  );
}

function UploadTile({ label, hint, onFile }: { label: string; hint: string; onFile: (f: File) => void }) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div className="flex-1">
      <SectionLabel>{label}</SectionLabel>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="w-full rounded-(--radius-input) border-[1.5px] border-dashed border-line-strong bg-carbon px-2 py-4 text-center active:border-celeste"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#9a9aa6" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="mx-auto mb-1">
          <path d="M12 16V4M8 8l4-4 4 4" />
          <path d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2" />
        </svg>
        <div className="text-[11px] leading-tight text-muted">{hint}</div>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/svg+xml"
        className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (f) onFile(f);
          e.target.value = '';
        }}
      />
    </div>
  );
}

function ScaleSlider({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <label className="flex items-center gap-2">
      <span className="text-[10px] font-extrabold tracking-wider text-muted-2 uppercase">Tamaño</span>
      <input
        type="range"
        name="deco-scale"
        min={0.4}
        max={2.5}
        step={0.05}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="lns-slider flex-1"
        style={{ background: '#26262e' }}
      />
    </label>
  );
}

export function Step4Custom() {
  const number = useDesignStore((s) => s.number);
  const playerName = useDesignStore((s) => s.playerName);
  const badges = useDesignStore((s) => s.badges);
  const sponsors = useDesignStore((s) => s.sponsors);
  const setNumber = useDesignStore((s) => s.setNumber);
  const updateNumber = useDesignStore((s) => s.updateNumber);
  const setPlayerName = useDesignStore((s) => s.setPlayerName);
  const updatePlayerName = useDesignStore((s) => s.updatePlayerName);
  const addBadge = useDesignStore((s) => s.addBadge);
  const updateBadge = useDesignStore((s) => s.updateBadge);
  const removeBadge = useDesignStore((s) => s.removeBadge);
  const addSponsor = useDesignStore((s) => s.addSponsor);
  const updateSponsor = useDesignStore((s) => s.updateSponsor);
  const removeSponsor = useDesignStore((s) => s.removeSponsor);
  const setPreviewSide = useDesignStore((s) => s.setPreviewSide);
  const setSelectedDeco = useDesignStore((s) => s.setSelectedDeco);
  const selectedDeco = useDesignStore((s) => s.selectedDeco);
  const setStep = useDesignStore((s) => s.setStep);

  const handleBadgeFile = async (f: File) => {
    const src = await fileToDataUrl(f);
    // sobre el corazón: izquierda del jugador = derecha del que mira
    addBadge({ src, x: 252, y: 152, scale: 1, application: 'sublimado', side: 'front' });
    setPreviewSide('front');
    setSelectedDeco(`badge-${badges.length}`);
  };

  const handleSponsorFile = async (f: File) => {
    const src = await fileToDataUrl(f);
    addSponsor({ src, ...SPONSOR_DEFAULTS.chest, scale: 1, placement: 'chest' });
    setPreviewSide('front');
    setSelectedDeco(`sponsor-${sponsors.length}`);
  };

  return (
    <div className="flex flex-1 flex-col rounded-t-(--radius-sheet) border-t border-line bg-cancha px-4 lg:rounded-none lg:border-t-0 lg:bg-transparent lg:pt-2">
      <div className="mx-auto mt-2.5 mb-3 h-1 w-10 rounded-full bg-line-strong lg:hidden" />
      <p className="mb-4 text-[12px] leading-snug text-muted-2">
        Arrastrá el escudo, el sponsor, el número y el nombre directo sobre la camiseta para
        ubicarlos donde quieras.
      </p>

      {/* ── Número ── */}
      <SectionLabel>Número en la espalda</SectionLabel>
      <div className="mb-3 flex gap-2.5">
        <input
          name="jersey-number"
          inputMode="numeric"
          maxLength={2}
          placeholder="10"
          value={number?.value ?? ''}
          onFocus={() => setPreviewSide('back')}
          onChange={(e) => {
            const v = e.target.value.replace(/\D/g, '').slice(0, 2);
            if (!v) setNumber(undefined);
            else if (number) updateNumber({ value: v });
            else setNumber({ value: v, application: 'sublimado', color: '#15151b' });
          }}
          aria-label="Número"
          className="w-[88px] rounded-(--radius-input) border border-line-strong bg-carbon px-3 py-2.5 text-center font-display text-[22px] text-cal outline-none focus:border-celeste"
        />
        <select
          name="number-application"
          value={number?.application ?? 'sublimado'}
          onChange={(e) => updateNumber({ application: e.target.value as 'sublimado' | 'vinilo-flex' })}
          disabled={!number}
          aria-label="Técnica del número"
          className={selectClass()}
        >
          <option value="sublimado">Sublimado</option>
          <option value="vinilo-flex">Vinilo flex</option>
        </select>
      </div>
      {number && (
        <div className="mb-4 flex flex-col gap-2.5">
          <MiniColorRow value={number.color ?? '#15151b'} onChange={(c) => updateNumber({ color: c })} />
          <ScaleSlider value={number.scale ?? 1} onChange={(v) => updateNumber({ scale: v })} />
        </div>
      )}

      {/* ── Nombre ── */}
      <SectionLabel>Nombre en la espalda (opcional)</SectionLabel>
      <input
        name="player-name"
        placeholder="ROJAS"
        value={playerName?.text ?? ''}
        maxLength={14}
        onFocus={() => setPreviewSide('back')}
        onChange={(e) => {
          const v = e.target.value;
          if (!v) setPlayerName(undefined);
          else if (playerName) updatePlayerName({ text: v });
          else setPlayerName({ text: v, color: '#15151b' });
        }}
        aria-label="Nombre en la espalda"
        className="mb-3 w-full rounded-(--radius-input) border border-line-strong bg-carbon px-3.5 py-3 font-display text-[16px] tracking-[1.5px] text-cal uppercase outline-none placeholder:text-[#5a5a64] focus:border-celeste"
      />
      {playerName && (
        <div className="mb-4">
          <MiniColorRow
            value={playerName.color ?? '#15151b'}
            onChange={(c) => updatePlayerName({ color: c })}
          />
        </div>
      )}

      {/* ── Uploads ── */}
      <div className="mb-4 flex gap-2.5">
        <UploadTile label="Escudo" hint="Subí tu escudo (PNG/SVG)" onFile={handleBadgeFile} />
        <UploadTile label="Sponsor" hint="Subí tu logo (PNG/SVG)" onFile={handleSponsorFile} />
      </div>

      {badges.map((b, i) => (
        <div
          key={`badge-${i}`}
          onClick={() => setSelectedDeco(`badge-${i}`)}
          className={`mb-2.5 rounded-(--radius-card) border bg-carbon p-3 ${
            selectedDeco === `badge-${i}` ? 'border-celeste' : 'border-line'
          }`}
        >
          <div className="flex items-center gap-3">
            <img src={b.src} alt={`Escudo ${i + 1}`} className="h-11 w-11 flex-none rounded-[8px] bg-lienzo object-contain p-1" />
            <div className="min-w-0 flex-1">
              <div className="mb-1.5 text-[12px] font-extrabold text-cal">Escudo {i + 1}</div>
              <div className="flex gap-1.5">
                {(['front', 'back'] as const).map((side) => (
                  <button
                    key={side}
                    type="button"
                    onClick={() => {
                      updateBadge(i, { side });
                      setPreviewSide(side);
                    }}
                    className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                      b.side === side ? 'bg-celeste text-celeste-ink' : 'bg-cancha-raised text-muted'
                    }`}
                  >
                    {side === 'front' ? 'Frente' : 'Espalda'}
                  </button>
                ))}
              </div>
            </div>
            <button
              type="button"
              aria-label={`Eliminar escudo ${i + 1}`}
              onClick={() => removeBadge(i)}
              className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-cancha-raised text-[16px] text-muted"
            >
              ✕
            </button>
          </div>
          <div className="mt-2.5 flex flex-col gap-2">
            <select
              name={`badge-${i}-application`}
              value={b.application}
              onChange={(e) => updateBadge(i, { application: e.target.value as ApplicationType })}
              aria-label="Técnica del escudo"
              className={selectClass()}
            >
              {BADGE_APPLICATIONS.map((a) => (
                <option key={a} value={a}>
                  {APPLICATION_LABELS[a]}
                </option>
              ))}
            </select>
            {b.application === 'pro-badge' && (
              <p className="text-[11px] font-semibold text-brasa-soft">
                Pro-badge requiere un pedido mínimo de 30 unidades.
              </p>
            )}
            <ScaleSlider value={b.scale} onChange={(v) => updateBadge(i, { scale: v })} />
          </div>
        </div>
      ))}

      {sponsors.map((sp, i) => (
        <div
          key={`sponsor-${i}`}
          onClick={() => setSelectedDeco(`sponsor-${i}`)}
          className={`mb-2.5 rounded-(--radius-card) border bg-carbon p-3 ${
            selectedDeco === `sponsor-${i}` ? 'border-celeste' : 'border-line'
          }`}
        >
          <div className="flex items-center gap-3">
            <img src={sp.src} alt={`Sponsor ${i + 1}`} className="h-11 w-11 flex-none rounded-[8px] bg-lienzo object-contain p-1" />
            <div className="min-w-0 flex-1">
              <div className="mb-1.5 text-[12px] font-extrabold text-cal">Sponsor {i + 1}</div>
              <select
                name={`sponsor-${i}-placement`}
                value={sp.placement}
                onChange={(e) => {
                  const placement = e.target.value as SponsorPlacement;
                  updateSponsor(i, { placement, ...SPONSOR_DEFAULTS[placement] });
                  setPreviewSide(placement === 'back' ? 'back' : 'front');
                }}
                aria-label="Ubicación del sponsor"
                className={selectClass()}
              >
                <option value="chest">Pecho</option>
                <option value="back">Espalda</option>
                <option value="sleeve">Manga</option>
              </select>
            </div>
            <button
              type="button"
              aria-label={`Eliminar sponsor ${i + 1}`}
              onClick={() => removeSponsor(i)}
              className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-cancha-raised text-[16px] text-muted"
            >
              ✕
            </button>
          </div>
          <div className="mt-2.5">
            <ScaleSlider value={sp.scale} onChange={(v) => updateSponsor(i, { scale: v })} />
          </div>
        </div>
      ))}

      <div className="pb-2" />
      <StepFooter>
        <Button onClick={() => setStep(5)}>Cargar talles</Button>
      </StepFooter>
    </div>
  );
}

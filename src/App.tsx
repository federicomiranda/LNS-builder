import { useDesignStore } from './store/designStore';
import { PreviewPanel } from './components/PreviewPanel';
import { Wordmark } from './components/Wordmark';
import { LNS } from './data/lns';
import { Step1Line } from './steps/Step1Line';
import { Step2Cut } from './steps/Step2Cut';
import { Step3Design } from './steps/Step3Design';
import { Step4Custom } from './steps/Step4Custom';
import { Step5Sizes } from './steps/Step5Sizes';
import { Step6Contact } from './steps/Step6Contact';
import { Step7Confirm } from './steps/Step7Confirm';

const STEP_TITLES: Record<number, string> = {
  1: 'Inicio',
  2: 'El corte',
  3: 'El diseño',
  4: 'Personalización',
  5: 'Talles y cantidades',
  6: 'Tu pedido',
  7: 'Confirmación',
};

/** Pills de navegación del layout desktop (mockup "La misma magia, en grande"). */
const DESKTOP_STEPS = ['Línea', 'Corte', 'Diseño', 'Personalizar', 'Talles', 'Resumen'];

export default function App() {
  const step = useDesignStore((s) => s.step);
  const setStep = useDesignStore((s) => s.setStep);

  const previewMode = step === 3 ? 'zones' : step === 4 ? 'deco' : 'static';
  // pasos 1 y 5 traen su propio título dentro del contenido
  const showAsideTitle = step === 2 || step === 3 || step === 4 || step === 6;

  return (
    <div className="flex min-h-dvh flex-col lg:h-dvh lg:overflow-hidden">
      {/* ── Barra superior desktop ── */}
      <header className="hidden h-[60px] flex-none items-center justify-between border-b border-line px-6 select-none lg:flex">
        <Wordmark />
        <nav className="flex items-center gap-1" aria-label="Pasos del configurador">
          {DESKTOP_STEPS.map((label, i) => {
            const n = i + 1;
            const active = n === step;
            const done = n < step;
            return (
              <button
                key={label}
                type="button"
                disabled={!done && !active}
                onClick={() => done && setStep(n)}
                aria-current={active ? 'step' : undefined}
                className={`rounded-full px-4 py-2 text-[12.5px] transition-colors ${
                  active
                    ? 'bg-brasa font-extrabold text-white'
                    : done
                      ? 'font-semibold text-muted hover:text-cal'
                      : 'font-semibold text-muted-3'
                }`}
              >
                {n} · {label}
              </button>
            );
          })}
        </nav>
        <span className="w-[150px] text-right text-[12px] font-semibold text-muted-3">
          {LNS.tagline}
        </span>
      </header>

      {step < 7 ? (
        <>
          {/* ── Headers mobile ── */}
          <div className="mx-auto w-full max-w-[480px] lg:hidden">
            {step === 1 ? (
              <header className="flex items-center justify-between px-4 pt-[max(12px,env(safe-area-inset-top))] pb-1">
                <Wordmark />
                <span className="text-[10px] font-extrabold tracking-[2px] text-brasa uppercase">
                  Paso 1 de 7
                </span>
              </header>
            ) : (
              <header className="flex items-center justify-between px-3 pt-[max(10px,env(safe-area-inset-top))] pb-2">
                <button
                  type="button"
                  aria-label="Volver"
                  onClick={() => setStep(step - 1)}
                  className="flex h-11 w-11 items-center justify-center rounded-full bg-cancha-raised/80"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f5f2e9" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M15 5l-7 7 7 7" />
                  </svg>
                </button>
                <div className="text-center">
                  <div className="text-[9px] font-extrabold tracking-[2px] text-muted-2">
                    PASO {step} DE 7
                  </div>
                  <div className="font-display text-[15px] tracking-[0.5px] uppercase">
                    {STEP_TITLES[step]}
                  </div>
                </div>
                <div className="h-11 w-11" />
              </header>
            )}
            <div
              className="mx-4 h-[3px] rounded-full bg-line"
              role="progressbar"
              aria-valuemin={1}
              aria-valuemax={7}
              aria-valuenow={step}
              aria-label={`Paso ${step} de 7`}
            >
              <div
                className="h-full rounded-full bg-brasa transition-all duration-300"
                style={{ width: `${Math.round((step / 7) * 100)}%` }}
              />
            </div>
          </div>

          {/* ── Cuerpo: columna mobile / grid desktop (preview + panel) ── */}
          <div className="mx-auto flex w-full max-w-[480px] flex-1 flex-col lg:grid lg:max-w-none lg:grid-cols-[minmax(0,1fr)_440px] lg:overflow-hidden">
            <div
              className={`${step >= 2 && step <= 4 ? '' : 'hidden'} lg:block lg:h-full lg:overflow-hidden`}
            >
              <PreviewPanel mode={previewMode} />
            </div>
            <aside className="flex flex-1 flex-col lg:overflow-y-auto lg:border-l lg:border-line lg:bg-cancha">
              {showAsideTitle && (
                <div className="hidden px-4 pt-5 lg:block">
                  <div className="text-[10px] font-extrabold tracking-[2px] text-brasa uppercase">
                    Paso {step} de 7
                  </div>
                  <h2 className="font-display text-[22px] uppercase">{STEP_TITLES[step]}</h2>
                </div>
              )}
              {step === 1 && <Step1Line />}
              {step === 2 && <Step2Cut />}
              {step === 3 && <Step3Design />}
              {step === 4 && <Step4Custom />}
              {step === 5 && <Step5Sizes />}
              {step === 6 && <Step6Contact />}
            </aside>
          </div>
        </>
      ) : (
        <div className="flex flex-1 flex-col bg-[radial-gradient(120%_70%_at_50%_8%,rgba(37,211,102,0.14),#0e0e12_55%)] lg:overflow-y-auto">
          <div className="mx-auto flex w-full max-w-[480px] flex-1 flex-col lg:max-w-[600px]">
            <Step7Confirm />
          </div>
        </div>
      )}
    </div>
  );
}

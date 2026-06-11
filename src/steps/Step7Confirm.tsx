import { useEffect, useState } from 'react';
import { designStateOf, useDesignStore } from '../store/designStore';
import { Button } from '../components/ui/Button';
import { JerseyView } from '../jersey/JerseyView';
import { capturePreviews, downloadDataUrl, type CapturedPreviews } from '../export/capture';
import { whatsAppLink } from '../export/whatsapp';
import { buildSummaryLines } from '../export/summary';

type Status = 'generating' | 'ready' | 'error';

export function Step7Confirm() {
  const store = useDesignStore();
  const design = designStateOf(store);
  const [previews, setPreviews] = useState<CapturedPreviews | null>(null);
  const [status, setStatus] = useState<Status>('generating');
  const [busyPdf, setBusyPdf] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const ensureDesignId = useDesignStore((s) => s.ensureDesignId);
  const resetDesign = useDesignStore((s) => s.resetDesign);

  useEffect(() => {
    ensureDesignId();
  }, [ensureDesignId]);

  useEffect(() => {
    let alive = true;
    setStatus('generating');
    capturePreviews()
      .then((p) => {
        if (!alive) return;
        setPreviews(p);
        setStatus('ready');
      })
      .catch(() => {
        if (alive) setStatus('error');
      });
    return () => {
      alive = false;
    };
  }, []);

  const handlePdf = async () => {
    if (!previews) return;
    setBusyPdf(true);
    try {
      // pdf-lib se carga on-demand para no engordar el bundle inicial
      const { buildSpecsPdf, downloadPdf } = await import('../export/pdf');
      const bytes = await buildSpecsPdf(design, previews);
      downloadPdf(bytes, `${design.designId ?? 'lns-diseno'}-especificaciones.pdf`);
    } finally {
      setBusyPdf(false);
    }
  };

  const handleJson = () => {
    const blob = new Blob([JSON.stringify(design, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    downloadDataUrl(url, `${design.designId ?? 'lns-diseno'}.json`);
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  };

  return (
    // el fondo radial verde vive en App (full-bleed); acá sólo la columna
    <div className="relative flex flex-1 flex-col px-5">
      {/* stage off-screen para capturar los PNG frente/espalda en alta resolución */}
      <div aria-hidden style={{ position: 'fixed', left: -9999, top: 0, pointerEvents: 'none' }}>
        <div id="export-front" style={{ width: 440, padding: 20, background: '#ffffff' }}>
          <JerseyView side="front" mode="static" fixedWidth={400} />
        </div>
        <div id="export-back" style={{ width: 440, padding: 20, background: '#ffffff' }}>
          <JerseyView side="back" mode="static" fixedWidth={400} />
        </div>
      </div>

      <button
        type="button"
        aria-label="Volver a editar"
        onClick={() => useDesignStore.getState().setStep(6)}
        className="absolute top-[max(12px,env(safe-area-inset-top))] left-3 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-cancha-raised/80"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f5f2e9" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M15 5l-7 7 7 7" />
        </svg>
      </button>

      <div className="flex flex-col items-center pt-7 text-center">
        <div className="mb-4 flex h-[58px] w-[58px] items-center justify-center rounded-full bg-wsp shadow-[0_12px_30px_rgba(37,211,102,0.35)]">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#04210f" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12l5 5 9-11" />
          </svg>
        </div>
        <div className="mb-1.5 text-[10px] font-extrabold tracking-[2px] text-wsp-soft uppercase">
          Listo, crack
        </div>
        <h2 className="font-display mb-2 text-[26px] leading-[1.1] uppercase">
          Tu diseño está listo
        </h2>
        <p className="mb-5 max-w-[260px] text-[13px] leading-relaxed text-muted">
          Tocá el botón y se abre el chat con el resumen cargado. Descargá el PDF y adjuntalo en la
          conversación así cotizamos al toque.
        </p>

        <div className="mb-5 flex items-start justify-center gap-3">
          {previews ? (
            <>
              <img
                src={previews.front}
                alt="Preview frente"
                className="w-[118px] rounded-[14px] shadow-(--shadow-sheet)"
              />
              <img
                src={previews.back}
                alt="Preview espalda"
                className="w-[118px] rounded-[14px] shadow-(--shadow-sheet)"
              />
            </>
          ) : (
            <div className="flex h-[150px] w-[248px] items-center justify-center rounded-[14px] bg-cancha text-[12px] font-semibold text-muted">
              {status === 'error' ? 'No pudimos generar los previews' : 'Generando previews…'}
            </div>
          )}
        </div>

        {design.designId && (
          <div className="mb-4 text-[11px] font-bold tracking-wider text-muted-2">
            Ref. <span className="font-display text-cal">{design.designId}</span>
          </div>
        )}
      </div>

      {/* resumen colapsado */}
      <details className="mb-5 rounded-(--radius-card) border border-line bg-cancha-deep/80 px-4 py-3">
        <summary className="cursor-pointer text-[12px] font-extrabold tracking-wider text-muted uppercase">
          Ver resumen del pedido
        </summary>
        <dl className="mt-2 flex flex-col gap-1.5">
          {buildSummaryLines(design).map((l) => (
            <div key={l.label} className="text-[12px] leading-snug">
              <dt className="inline font-extrabold text-muted-2">{l.label}: </dt>
              <dd className="inline text-cal">{l.value}</dd>
            </div>
          ))}
        </dl>
      </details>

      <div className="mt-auto flex flex-col gap-2.5 pb-[max(20px,env(safe-area-inset-bottom))]">
        <Button
          variant="whatsapp"
          onClick={() => window.open(whatsAppLink(design), '_blank', 'noopener')}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2a10 10 0 00-8.6 15l-1.3 4.7 4.8-1.3A10 10 0 1012 2zm0 2a8 8 0 11-4.2 14.8l-.3-.2-2.6.7.7-2.6-.2-.3A8 8 0 0112 4zm4.3 9.7c-.2-.1-1.4-.7-1.6-.8s-.4-.1-.5.1-.6.8-.7.9-.3.2-.5 0a6.5 6.5 0 01-1.9-1.2 7.2 7.2 0 01-1.3-1.7c-.1-.2 0-.4.1-.5l.4-.4.2-.4v-.4l-.7-1.7c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 00-.7.3 2.8 2.8 0 00-.9 2.1 4.9 4.9 0 001 2.6 11.2 11.2 0 004.3 3.8c2 .8 2 .5 2.4.5a2.5 2.5 0 001.6-1.1 2 2 0 00.2-1.1c-.1-.1-.3-.2-.5-.3z" />
          </svg>
          Enviar a WhatsApp
        </Button>
        <Button variant="outline" disabled={!previews || busyPdf} onClick={handlePdf}>
          {busyPdf ? 'Armando PDF…' : 'Descargar PDF de especificaciones'}
        </Button>
        <div className="flex justify-center gap-5 pt-1 text-[12px] font-semibold text-muted-2">
          <button
            type="button"
            disabled={!previews}
            onClick={() => {
              if (!previews) return;
              downloadDataUrl(previews.front, `${design.designId ?? 'lns'}-frente.png`);
              downloadDataUrl(previews.back, `${design.designId ?? 'lns'}-espalda.png`);
            }}
            className="underline-offset-2 active:underline disabled:opacity-40"
          >
            Descargar PNGs
          </button>
          <button type="button" onClick={handleJson} className="underline-offset-2 active:underline">
            Guardar diseño
          </button>
          <button
            type="button"
            onClick={() => {
              if (confirmReset) resetDesign();
              else setConfirmReset(true);
            }}
            className={confirmReset ? 'font-bold text-brasa-soft' : 'underline-offset-2 active:underline'}
          >
            {confirmReset ? '¿Seguro? Tocá de nuevo' : 'Empezar otro'}
          </button>
        </div>
        <p className="pt-1 text-center text-[10px] leading-relaxed text-muted-3">
          WhatsApp no permite adjuntar archivos desde un link: el mensaje lleva el resumen y la
          referencia, y el PDF lo adjuntás vos en el chat.
        </p>
      </div>
    </div>
  );
}

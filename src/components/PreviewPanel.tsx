/**
 * Preview persistente arriba del wizard (pasos 2–4) con toggle frente/espalda.
 */
import { useDesignStore } from '../store/designStore';
import { JerseyView } from '../jersey/JerseyView';
import { Segmented } from './ui/Segmented';

export function PreviewPanel({ mode }: { mode: 'static' | 'zones' | 'deco' }) {
  const previewSide = useDesignStore((s) => s.previewSide);
  const setPreviewSide = useDesignStore((s) => s.setPreviewSide);
  const selectedDeco = useDesignStore((s) => s.selectedDeco);
  const setSelectedDeco = useDesignStore((s) => s.setSelectedDeco);

  return (
    <div className="relative flex flex-col items-center bg-[radial-gradient(120%_90%_at_50%_25%,#20202a,#0e0e12_70%)] pb-3 lg:h-full lg:justify-center lg:pb-8">
      <div className="absolute top-5 left-6 hidden text-[11px] font-bold tracking-[1.5px] text-muted-2 uppercase lg:block">
        Vista previa
      </div>
      <div className="w-full max-w-[210px] px-2 pt-1 lg:max-w-[390px]">
        {/* ambas vistas montadas para alternar sin re-medir; ids según convención */}
        <div className={previewSide === 'front' ? '' : 'hidden'}>
          <JerseyView
            side="front"
            mode={mode}
            withIds
            selectedDeco={selectedDeco}
            onSelectDeco={setSelectedDeco}
          />
        </div>
        <div className={previewSide === 'back' ? '' : 'hidden'}>
          <JerseyView
            side="back"
            mode={mode}
            withIds
            selectedDeco={selectedDeco}
            onSelectDeco={setSelectedDeco}
          />
        </div>
      </div>
      <Segmented
        className="mt-2 lg:mt-5"
        options={[
          { value: 'front', label: 'Frente' },
          { value: 'back', label: 'Espalda' },
        ]}
        value={previewSide}
        onChange={setPreviewSide}
      />
    </div>
  );
}

import type { ReactNode } from 'react';

/** CTA pegada al pulgar: fondo con degradé para que el contenido no la pise. */
export function StepFooter({ children }: { children: ReactNode }) {
  return (
    <div className="sticky bottom-0 z-20 -mx-4 mt-auto bg-linear-to-b from-transparent via-carbon/90 to-carbon px-4 pt-5 pb-[max(16px,env(safe-area-inset-bottom))] lg:via-cancha/90 lg:to-cancha">
      {children}
    </div>
  );
}

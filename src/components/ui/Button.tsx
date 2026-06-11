import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'outline' | 'whatsapp' | 'ghost';

const styles: Record<Variant, string> = {
  primary:
    'bg-brasa text-white font-bold active:bg-brasa-press hover:bg-brasa-hover disabled:bg-[#26262e] disabled:text-[#5a5a64]',
  outline:
    'bg-transparent border-[1.5px] border-line-strong text-cal font-bold active:bg-cancha',
  whatsapp:
    'bg-wsp text-wsp-ink font-extrabold shadow-[0_12px_30px_rgba(37,211,102,0.3)] active:brightness-95',
  ghost: 'bg-transparent text-muted font-semibold',
};

export function Button({
  variant = 'primary',
  className = '',
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; children: ReactNode }) {
  return (
    <button
      type="button"
      className={`flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full px-6 text-[15px] transition-colors ${styles[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}

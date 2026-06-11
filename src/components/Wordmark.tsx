/**
 * Wordmark LNS según el sistema de diseño del mockup (skew -7°, cubo brasa).
 * TODO: reemplazar por asset real del logo si se suma a la carpeta
 * (fallback oficial: https://lns-sport.com/wp-content/uploads/2019/09/logo.png).
 */
export function Wordmark({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const big = size === 'md';
  return (
    <div className="flex items-baseline gap-1.5 -skew-x-7">
      <span className={`font-display text-cal ${big ? 'text-[24px]' : 'text-[20px]'} leading-none`}>
        LNS
      </span>
      <span
        className={`inline-block skew-x-7 rounded-[2px] bg-brasa ${big ? 'h-2 w-2' : 'h-[7px] w-[7px]'}`}
      />
      <span className="skew-x-7 text-[10px] font-extrabold tracking-[4px] text-[#a0a0ac]">
        SPORT
      </span>
    </div>
  );
}

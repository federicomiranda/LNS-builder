interface SegmentedProps<T extends string> {
  options: Array<{ value: T; label: string }>;
  value: T;
  onChange: (value: T) => void;
  accent?: 'brasa' | 'celeste';
  className?: string;
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  accent = 'brasa',
  className = '',
}: SegmentedProps<T>) {
  const active =
    accent === 'brasa' ? 'bg-brasa text-white' : 'bg-celeste text-celeste-ink';
  return (
    <div
      role="tablist"
      className={`flex gap-0.5 rounded-full border border-line-strong bg-carbon p-[3px] ${className}`}
    >
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          role="tab"
          aria-selected={opt.value === value}
          onClick={() => onChange(opt.value)}
          className={`min-h-[38px] flex-1 rounded-full px-4 text-[13px] font-bold transition-colors ${
            opt.value === value ? active : 'text-muted'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

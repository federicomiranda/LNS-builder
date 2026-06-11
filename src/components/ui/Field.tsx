import type { InputHTMLAttributes, TextareaHTMLAttributes } from 'react';

interface FieldShellProps {
  label: string;
  errors?: string[];
}

export function fieldClass(hasError: boolean): string {
  return `w-full rounded-(--radius-input) border bg-carbon px-3.5 py-3 text-[15px] font-semibold text-cal outline-none transition-colors placeholder:font-medium placeholder:text-[#5a5a64] focus:border-celeste ${
    hasError ? 'border-[#e5484d]' : 'border-line-strong'
  }`;
}

export function FieldErrors({ errors }: { errors?: string[] }) {
  if (!errors?.length) return null;
  return <p className="mt-1 text-[12px] font-semibold text-[#ff8a8d]">{errors[0]}</p>;
}

export function TextField({
  label,
  errors,
  ...rest
}: FieldShellProps & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[10px] font-extrabold tracking-[1.5px] text-muted-2 uppercase">
        {label}
      </span>
      <input className={fieldClass(!!errors?.length)} {...rest} />
      <FieldErrors errors={errors} />
    </label>
  );
}

export function TextAreaField({
  label,
  errors,
  ...rest
}: FieldShellProps & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[10px] font-extrabold tracking-[1.5px] text-muted-2 uppercase">
        {label}
      </span>
      <textarea className={`${fieldClass(!!errors?.length)} min-h-[88px] resize-y`} {...rest} />
      <FieldErrors errors={errors} />
    </label>
  );
}

import type { ReactNode } from "react";

interface FormGroupProps {
  label: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
}

export function FormGroup({ label, required, error, children }: FormGroupProps) {
  return (
    <div className="flex flex-col gap-1.5 w-full">
      <label className="text-label-md text-on-surface font-semibold">
        {label}
        {required && <span className="text-error ml-0.5">*</span>}
      </label>
      {children}
      {error && <p className="text-body-sm text-error">{error}</p>}
    </div>
  );
}

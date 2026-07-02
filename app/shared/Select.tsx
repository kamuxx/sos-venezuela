import { type SelectHTMLAttributes, forwardRef } from "react";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, children, className = "", ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1 w-full">
        {label && (
          <label className="text-label-md text-on-surface font-medium">
            {label}
          </label>
        )}
        <select
          ref={ref}
          className={`px-3 py-2 rounded-lg border bg-surface text-on-surface focus:outline-2 focus:outline-primary transition-colors ${
            error ? "border-error" : "border-outline/30"
          } ${className}`}
          {...props}
        >
          {children}
        </select>
        {error && <p className="text-body-sm text-error">{error}</p>}
      </div>
    );
  }
);
Select.displayName = "Select";

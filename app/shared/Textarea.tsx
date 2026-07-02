import { type TextareaHTMLAttributes, forwardRef } from "react";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, className = "", ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1 w-full">
        {label && (
          <label className="text-label-md text-on-surface font-medium">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          className={`px-3 py-2 rounded-lg border bg-surface text-on-surface placeholder:text-on-surface-variant/50 focus:outline-2 focus:outline-primary transition-colors resize-y ${
            error ? "border-error" : "border-outline/30"
          } ${className}`}
          {...props}
        />
        {error && <p className="text-body-sm text-error">{error}</p>}
      </div>
    );
  }
);
Textarea.displayName = "Textarea";

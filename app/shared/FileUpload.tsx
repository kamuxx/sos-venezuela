import { type InputHTMLAttributes, forwardRef, useRef, useState } from "react";

interface FileUploadProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "value" | "onChange"> {
  label?: string;
  error?: string;
  value?: File | null;
  onChange?: (file: File | null) => void;
  previewUrl?: string;
}

export const FileUpload = forwardRef<HTMLInputElement, FileUploadProps>(
  ({ label, error, value, onChange, previewUrl, className = "", accept = "image/*", ...props }, ref) => {
    const inputRef = useRef<HTMLInputElement | null>(null);
    const [preview, setPreview] = useState<string | null>(previewUrl ?? null);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0] ?? null;
      if (file) {
        const url = URL.createObjectURL(file);
        setPreview(url);
        onChange?.(file);
      } else {
        setPreview(null);
        onChange?.(null);
      }
    };

    const handleRemove = () => {
      setPreview(null);
      onChange?.(null);
      if (inputRef.current) inputRef.current.value = "";
    };

    return (
      <div className="flex flex-col gap-1.5 w-full">
        {label && (
          <label className="text-label-md text-on-surface font-medium">
            {label}
          </label>
        )}

        <div
          className={`relative flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-4 transition-colors cursor-pointer hover:border-primary/50 ${
            error ? "border-error" : "border-outline/20"
          } ${className}`}
          onClick={() => inputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
        >
          {preview ? (
            <div className="relative w-full">
              <img
                src={preview}
                alt="Vista previa"
                className="w-full max-h-48 object-cover rounded-lg"
              />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleRemove();
                }}
                className="absolute top-2 right-2 w-8 h-8 flex items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80 transition-colors"
                title="Eliminar foto"
              >
                <span className="material-icons text-sm">close</span>
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 py-4 text-on-surface-variant">
              <span className="material-icons text-3xl">add_photo_alternate</span>
              <p className="text-body-sm">Haz clic para subir una foto</p>
              <p className="text-body-xs text-on-surface-variant/60">
                PNG, JPG hasta 5MB
              </p>
            </div>
          )}

          <input
            ref={(el) => {
              inputRef.current = el;
              if (typeof ref === "function") ref(el);
              else if (ref) ref.current = el;
            }}
            type="file"
            accept={accept}
            onChange={handleChange}
            className="sr-only"
            {...props}
          />
        </div>

        {error && <p className="text-body-sm text-error">{error}</p>}
      </div>
    );
  }
);
FileUpload.displayName = "FileUpload";

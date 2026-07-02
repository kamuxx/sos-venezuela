# Shared Commons — Componentes Reutilizables SOSVenezuela

Carpeta destino: `app/shared/`

Cada componente debe ser puramente visual y desacoplado de la lógica de negocio.

---

## 1. Button

```tsx
// app/shared/Button.tsx
import { type ButtonHTMLAttributes, forwardRef } from "react";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  icon?: string;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary: "bg-primary text-on-primary hover:bg-primary/90",
  secondary: "bg-secondary text-on-secondary hover:bg-secondary/90",
  outline: "border-2 border-primary text-primary hover:bg-primary/5",
  ghost: "text-on-surface hover:bg-surface-container-high",
};

const sizeStyles: Record<ButtonSize, string> = {
  sm: "px-3 py-1.5 text-body-sm",
  md: "px-4 py-2 text-body-md",
  lg: "px-6 py-3 text-body-lg",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", size = "md", loading, icon, children, className = "", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all focus-visible:outline-2 focus-visible:outline-primary disabled:opacity-50 ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
        disabled={loading || props.disabled}
        {...props}
      >
        {loading ? (
          <span className="material-icons animate-spin">refresh</span>
        ) : icon ? (
          <span className="material-icons text-current">{icon}</span>
        ) : null}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
```

---

## 2. Input

```tsx
// app/shared/Input.tsx
import { type InputHTMLAttributes, forwardRef } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className = "", ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1">
        {label && <label className="text-label-md text-on-surface">{label}</label>}
        <input
          ref={ref}
          className={`px-3 py-2 rounded-lg border bg-surface text-on-surface placeholder:text-on-surface-variant/50 focus:outline-2 focus:outline-primary transition-colors ${error ? "border-error" : "border-outline"} ${className}`}
          {...props}
        />
        {error && <p className="text-body-sm text-error">{error}</p>}
      </div>
    );
  }
);
Input.displayName = "Input";
```

---

## 3. Select

```tsx
// app/shared/Select.tsx
import { type SelectHTMLAttributes, forwardRef } from "react";

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, children, className = "", ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1">
        {label && <label className="text-label-md text-on-surface">{label}</label>}
        <select
          ref={ref}
          className={`px-3 py-2 rounded-lg border bg-surface text-on-surface focus:outline-2 focus:outline-primary transition-colors ${error ? "border-error" : "border-outline"} ${className}`}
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
```

---

## 4. Textarea

```tsx
// app/shared/Textarea.tsx
import { type TextareaHTMLAttributes, forwardRef } from "react";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, className = "", ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1">
        {label && <label className="text-label-md text-on-surface">{label}</label>}
        <textarea
          ref={ref}
          className={`px-3 py-2 rounded-lg border bg-surface text-on-surface placeholder:text-on-surface-variant/50 focus:outline-2 focus:outline-primary transition-colors resize-y ${error ? "border-error" : "border-outline"} ${className}`}
          {...props}
        />
        {error && <p className="text-body-sm text-error">{error}</p>}
      </div>
    );
  }
);
Textarea.displayName = "Textarea";
```

---

## 5. FormGroup

```tsx
// app/shared/FormGroup.tsx
import type { ReactNode } from "react";

interface FormGroupProps {
  label: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
}

export function FormGroup({ label, required, error, children }: FormGroupProps) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-label-md text-on-surface font-medium">
        {label}
        {required && <span className="text-error ml-0.5">*</span>}
      </label>
      {children}
      {error && <p className="text-body-sm text-error">{error}</p>}
    </div>
  );
}
```

---

## 6. Card

```tsx
// app/shared/Card.tsx
import type { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  padding?: "sm" | "md" | "lg";
  className?: string;
  onClick?: () => void;
}

const paddings = {
  sm: "p-4",
  md: "p-6",
  lg: "p-8",
};

export function Card({ children, padding = "md", className = "", onClick }: CardProps) {
  return (
    <div
      className={`rounded-lg bg-surface-container-lowest shadow-sm transition-all hover:shadow-md ${onClick ? "cursor-pointer" : ""} ${paddings[padding]} ${className}`}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      {children}
    </div>
  );
}
```

---

## 7. Icon

```tsx
// app/shared/Icon.tsx
interface IconProps {
  name: string;
  size?: number;
  className?: string;
}

export function Icon({ name, size = 24, className = "" }: IconProps) {
  return (
    <span
      className={`material-icons inline-block leading-none ${className}`}
      style={{ fontSize: size }}
      aria-hidden
    >
      {name}
    </span>
  );
}
```

---

## 8. Avatar

```tsx
// app/shared/Avatar.tsx
interface AvatarProps {
  src?: string;
  alt?: string;
  name?: string;
  size?: "sm" | "md" | "lg";
}

const sizeMap = {
  sm: "w-8 h-8 text-body-sm",
  md: "w-10 h-10 text-body-md",
  lg: "w-14 h-14 text-body-lg",
};

export function Avatar({ src, alt, name, size = "md" }: AvatarProps) {
  if (src) {
    return (
      <img
        src={src}
        alt={alt ?? name ?? ""}
        className={`rounded-full object-cover ${sizeMap[size]}`}
      />
    );
  }

  const initials = name
    ? name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2)
    : "?";

  return (
    <div
      className={`rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-bold ${sizeMap[size]}`}
      aria-label={alt ?? name}
    >
      {initials}
    </div>
  );
}
```

---

## 9. Dropdown

```tsx
// app/shared/Dropdown.tsx
import { useState, useRef, useEffect, type ReactNode } from "react";

interface DropdownProps {
  trigger: ReactNode;
  children: ReactNode;
  align?: "left" | "right";
}

export function Dropdown({ trigger, children, align = "left" }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  return (
    <div ref={ref} className="relative inline-block">
      <button onClick={() => setOpen(!open)} className="cursor-pointer">
        {trigger}
      </button>
      {open && (
        <div
          className={`absolute mt-1 min-w-[160px] rounded-lg bg-surface shadow-lg border border-outline/10 z-50 ${align === "right" ? "right-0" : "left-0"}`}
        >
          {children}
        </div>
      )}
    </div>
  );
}
```

---

## 10. Tooltip

```tsx
// app/shared/Tooltip.tsx
import type { ReactNode } from "react";

interface TooltipProps {
  content: string;
  children: ReactNode;
  position?: "top" | "bottom" | "left" | "right";
}

export function Tooltip({ content, children, position = "top" }: TooltipProps) {
  const positionStyles: Record<string, string> = {
    top: "bottom-full left-1/2 -translate-x-1/2 mb-2",
    bottom: "top-full left-1/2 -translate-x-1/2 mt-2",
    left: "right-full top-1/2 -translate-y-1/2 mr-2",
    right: "left-full top-1/2 -translate-y-1/2 ml-2",
  };

  return (
    <div className="relative group inline-flex">
      {children}
      <div
        className={`absolute ${positionStyles[position]} px-2 py-1 rounded text-body-sm bg-on-surface text-surface whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50`}
      >
        {content}
      </div>
    </div>
  );
}
```

---

## 11. Spinner

```tsx
// app/shared/Spinner.tsx
interface SpinnerProps {
  size?: number;
  className?: string;
}

export function Spinner({ size = 24, className = "" }: SpinnerProps) {
  return (
    <span
      className={`material-icons animate-spin inline-block leading-none ${className}`}
      style={{ fontSize: size }}
      aria-label="Cargando"
    >
      refresh
    </span>
  );
}
```

---

## 12. Badge

```tsx
// app/shared/Badge.tsx
import type { ReactNode } from "react";

type BadgeVariant = "default" | "success" | "warning" | "error" | "info";

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
}

const variantStyles: Record<BadgeVariant, string> = {
  default: "bg-surface-container-high text-on-surface",
  success: "bg-success/10 text-success",
  warning: "bg-secondary/10 text-secondary",
  error: "bg-error/10 text-error",
  info: "bg-info/10 text-info",
};

export function Badge({ children, variant = "default" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-label-sm font-medium ${variantStyles[variant]}`}
    >
      {children}
    </span>
  );
}
```

---

## 13. Modal

```tsx
// app/shared/Modal.tsx
import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
}

export function Modal({ open, onClose, title, children }: ModalProps) {
  useEffect(() => {
    if (open) {
      const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
      document.addEventListener("keydown", handler);
      return () => document.removeEventListener("keydown", handler);
    }
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-surface rounded-xl shadow-xl max-w-lg w-full mx-4 p-6 z-10">
        {title && (
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-heading-md font-heading font-semibold">{title}</h2>
            <button onClick={onClose} className="p-1 rounded hover:bg-surface-container-high transition-colors">
              <span className="material-icons">close</span>
            </button>
          </div>
        )}
        {children}
      </div>
    </div>,
    document.body
  );
}
```

---

## Uso

Todos los componentes se importan desde `app/shared/` con nombre exportado:

```tsx
import { Button, Input, Select, Textarea, FormGroup, Card, Icon, Avatar, Dropdown, Tooltip, Spinner, Badge, Modal } from "~/shared";
```

> Nota: Si usas path alias `~/shared` configúralo en `tsconfig.json`.

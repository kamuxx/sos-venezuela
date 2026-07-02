# DESIGN.md

# SOSVenezuela Design System

Este documento define el **sistema de diseño** que será usado por Google Stitch para generar los mockups de alta fidelidad (desktop 1440 px y mobile 375 px) y los componentes reutilizables del proyecto.

---

## 1. Paleta de colores

| Nombre               | Hex       | Uso principal |
|----------------------|-----------|----------------|
| **Primary‑Blue**     | `#0033A0` | Cabeceras, botones primarios |
| **Primary‑Yellow**    | `#FFCC00` | Accentos, CTA |
| **Primary‑Red**       | `#E00000` | Alertas, iconos críticos |
| **Neutral‑Light**     | `#F8F9FA` | Fondo de páginas, tarjetas |
| **Neutral‑Dark**      | `#212529` | Texto principal, iconos |
| **Success‑Green**    | `#28A745` | Mensajes de éxito |
| **Info‑Cyan**        | `#17A2B8` | Información adicional |

### 1.1. Tokens de color

```scss
$color-primary-blue: #0033a0;
$color-primary-yellow: #ffcc00;
$color-primary-red: #e00000;
$color-neutral-light: #f8f9fa;
$color-neutral-dark: #212529;
$color-success: #28a745;
$color-info: #17a2b8;
```

---

## 2. Tipografía

| Token          | Fuente                         | Peso | Tamaño base |
|----------------|--------------------------------|------|------------|
| **Heading**    | `Inter, sans-serif`            | 700  | 2rem (32 px) |
| **Subheading**| `Inter, sans-serif`            | 600  | 1.5rem (24 px) |
| **Body**       | `Source Sans Pro, sans-serif`  | 400  | 1rem (16 px) |
| **Small**      | `Source Sans Pro`              | 400  | 0.875rem (14 px) |

```scss
$font-family-heading: 'Inter', sans-serif;
$font-family-body: 'Source Sans Pro', sans-serif;
$font-weight-bold: 700;
$font-weight-medium: 600;
$font-weight-regular: 400;
```

---

## 3. Espaciado y layout

| Escala | px |
|--------|----|
| xs     | 4  |
| sm     | 8  |
| md     | 16 |
| lg     | 24 |
| xl     | 32 |

```scss
$spacing-xs: 0.25rem;
$spacing-sm: 0.5rem;
$spacing-md: 1rem;
$spacing-lg: 1.5rem;
$spacing-xl: 2rem;
```

---

## 4. Tailwind CSS v4 Integration

El proyecto utilizará **Tailwind CSS v4** (beta) como motor de estilos. Todos los tokens definidos en este documento se mapearán al tema de Tailwind mediante la configuración `tailwind.config.cjs`.

### 4.1. Instalación

```bash
npm install -D tailwindcss@npm:tailwindcss@^4.0.0 postcss autoprefixer
npx tailwindcss init -p
```

### 4.2. Configuración del tema (`tailwind.config.cjs`)

```js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{tsx,ts,jsx,js}",
    "./index.html",
  ],
  theme: {
    extend: {
      colors: {
        primaryBlue: "#0033A0",
        primaryYellow: "#FFCC00",
        primaryRed: "#E00000",
        neutralLight: "#F8F9FA",
        neutralDark: "#212529",
        successGreen: "#28A745",
        infoCyan: "#17A2B8",
      },
      fontFamily: {
        heading: ["Inter", "sans-serif"],
        body: ["Source Sans Pro", "sans-serif"],
      },
      spacing: {
        xs: "0.25rem",
        sm: "0.5rem",
        md: "1rem",
        lg: "1.5rem",
        xl: "2rem",
      },
    },
  },
  plugins: [],
};
```

### 4.3. Uso en componentes

Los componentes reutilizables deben usar clases Tailwind siempre que sea posible. Ejemplo para `CardCentro`:

```tsx
<article className="bg-white rounded-lg shadow-md p-4">
  {/* contenido */}
</article>
```

---

## 5. Componentes reutilizables (especificaciones breves)

- **Header**: barra superior con logo y navegación, fondo `primaryBlue`, texto `neutralLight`.
- **Footer**: fondo `neutralDark`, enlaces en `primaryYellow`.
- **CardCentro**: tarjeta con borde redondeado `8px`, sombra `0 2px 4px rgba(0,0,0,0.1)`, padding `md`.
- **StatCard**: muestra estadísticas, colores según tipo (success, info, warning).
- **StepCard**: pasos del proceso, numeración en círculo con `primaryBlue`.
- **QuickVictimForm**: formulario inline, inputs con borde `neutralDark`, foco `primaryYellow`.
- **Map**: contenedor con altura `lg`, interacción hover en marcadores.
- **TestimonialCard**: cita con fondo `neutralLight`, tipografía `body`.
- **FAQAccordion**: acordeón con transición suave, icono rotado al abrir.

---

## 6. Interactividad y animaciones

- **Hover**: escala `1.05` y sombra ligera en tarjetas.
- **CTA Pulse**: animación `pulse` en botones principales.
- **Modal Fade‑in**: transición `opacity` 0→1 en 200 ms.
- **Map Zoom**: `transform: scale(1.2)` al hacer hover sobre marcadores.
- **Heat‑map**: transición de color de `neutralLight` a `primaryRed` según intensidad.

---

## 7. Storybook (mínimo)

Crear carpeta `.storybook` con `main.js` y `preview.js` que cargue Tailwind y los componentes de `app/components`. Añadir una historia básica para cada componente listado arriba.

---

*Generado para uso con Google Stitch.*
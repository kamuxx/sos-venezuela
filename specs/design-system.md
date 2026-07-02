# Design System — Sistema de diseño

Ver [`DESIGN.md`](../DESIGN.md) para la especificación completa con tokens, paleta y fundamentos de diseño Stitch.

## Resumen

| Token | Hex/Valor | Uso |
|-------|----------|-----|
| `primaryBlue` | `#0033A0` | Cabeceras, botones primarios |
| `primaryYellow` | `#FFCC00` | Acentos, CTAs |
| `primaryRed` | `#E00000` | Alertas, iconos críticos |
| `surface` | `#F8F9FA` | Fondo de página |
| `neutralDark` | `#212529` | Texto principal |
| Tipografía heading | Inter 700 | Encabezados |
| Tipografía body | Source Sans Pro 400 | Cuerpo de texto |
| Border radius | 12px | Cards, botones |
| Sombra | `0 4px 24px rgba(0,0,0,0.06)` | Elevación suave |

## Integración Tailwind v4

Los tokens se definen como variables CSS en `app/app.css` mediante `@theme`:

```css
@theme {
  --color-primary-blue: #0033A0;
  --color-primary-yellow: #FFCC00;
  --color-primary-red: #E00000;
  --color-surface: #F8F9FA;
  --color-neutral-dark: #212529;
}
```

Uso en componentes:
```tsx
<div className="bg-primary-blue text-white rounded-xl shadow-lg p-6">
  <h2 className="font-heading text-2xl">Título</h2>
</div>
```

## Principios visuales

- **Contraste fuerte**: Azul + amarillo sobre fondos claros
- **Jerarquía clara**: Cabeceras con tracking más amplio (letter-spacing)
- **Espacio generoso**: Padding 6-8 en componentes principales
- **Micro-interacciones**: Hover states con transiciones suaves (150-200ms)
- **Responsive**: Mobile-first con breakpoints Tailwind estándar

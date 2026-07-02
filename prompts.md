# Prompt para Google Stitch — SOSVenezuela

## Objetivo del proyecto

Construir la UI de **SOSVenezuela**, una plataforma publica (sin autenticacion) que permita registrar victimas y visualizar los centros de ayuda (hospitales, puntos de acopio y refugios) en la actual crisis venezolana.

## Requisitos de diseno

- **Responsive mobile-first**: la mayor parte del trafico sera desde telefonos.
- **Accesibilidad**: contraste suficiente, lectura clara, foco visible.
- **Paleta de colores**: tonos suaves inspirados en la bandera venezolana (azul, amarillo, rojo) combinados con neutros #f8f9fa y #212529 para lograr legibilidad.
- **Tipografia**: fuente sans-serif moderna (p.ej. Inter, Source Sans Pro) con tamanos legibles; encabezados en peso 700, cuerpo en 400.
- **Estilo visual**: "empatia + urgencia"; usar iconografia simple (silueta para victima, cruz para hospital, caja para acopio, casa para refugio) y micro-animaciones sutiles al pasar el cursor o al cargar el mapa.
- **Componentes reutilizables**: Header, Footer, CardCentro, StatCard, StepCard, QuickVictimForm, Map, TestimonialCard, FAQAccordion.
- **Interaccion rapida**: el Home debe ofrecer un "registro rapido" inline y un boton grande que abra el formulario completo.

## Estructura de paginas (todos los enlaces deben estar en la barra de navegacion)

1. **Home** — Hero con CTA "Registrar victima ahora", estadisticas en tiempo real, pasos del proceso, mapa mini-integrado, formulario rapido, testimonios y FAQ.
2. **Registro de victima** — Formulario completo (nombre, edad, condicion, foto opcional, ubicacion con autocomplete + mapa, observaciones). Boton "Enviar" que muestra mensaje de exito.
3. **Centros de ayuda** — Lista/galeria de tarjetas con filtro por tipo (hospital, acopio, refugio) y busqueda por nombre o ubicacion. Cada tarjeta muestra nombre, tipo, capacidad restante, distancia al usuario y boton "Ver detalle".
4. **Detalle del centro** — Informacion completa del centro (direccion, horarios, contactos, mapa con pin, capacidad actual, boton "Asignar victima").
5. **Mapa de ayuda** — Vista a pantalla completa con todos los centros marcados, capa de calor que indica densidad de victimas cercanas; al hacer click muestra una mini-tarjeta del centro.
6. **Acerca de** — Breve descripcion del proyecto, objetivo social, equipo y enlaces a colaboraciones.
7. **Contacto** — Formulario de contacto (nombre, email, mensaje) y numero de WhatsApp.

## Jerarquia de componentes (estructura de carpetas `app/`)

```
app/
├── layout/
│   ├── Header.tsx
│   ├── Footer.tsx
│   └── MainLayout.tsx       // <Header/> + <Outlet/> + <Footer/>
├── routes/
│   ├── home.tsx
│   ├── registro-victima.tsx
│   ├── centros.tsx
│   ├── centro-detalle.tsx
│   ├── mapa.tsx
│   ├── acerca-de.tsx
│   └── contacto.tsx
├── components/
│   ├── CardCentro.tsx
│   ├── StatCard.tsx
│   ├── StepCard.tsx
│   ├── QuickVictimForm.tsx
│   ├── Map.tsx
│   ├── TestimonialCard.tsx
│   └── FAQAccordion.tsx
└── services/
    └── apiClient.ts          // wrapper para fetch/axios
```

## Indicaciones para Stitch

- Genera un **mockup de alta fidelidad** para desktop + mobile en una sola entrega (usa artboards Desktop 1440px y Mobile 375px).
- Incluye los **estilos globales** (colores, tipografia, spacing) y exporta una hoja de estilo (CSS/SCSS).
- Cada componente listado debe aparecer en la libreria de simbolos (Header, Footer, CardCentro, etc.).
- Anade **anotaciones de interactividad** (hover en tarjetas, apertura del modal de registro, zoom del mapa).
- Provee los **assets SVG** de los iconos de tipos de centro (hospital, acopio, refugio).
- Entrega un **storybook** minimo (o equivalentes) con los componentes reutilizables.

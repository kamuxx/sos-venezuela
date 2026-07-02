# SOSVenezuela

Plataforma pública de registro de personas desaparecidas, avistamientos y coordinación de asistencia hospitalaria y centros de acopio para la crisis humanitaria en Venezuela (terremoto junio 2026).

## Stack

| Capa | Tecnología |
|------|-----------|
| Framework | React 19 + React Router 8 (SSR) |
| Lenguaje | TypeScript 5.9 (strict) |
| Estilos | Tailwind CSS v4 |
| Build | Vite 8 |
| Servidor | React Router (Node) |
| Persistencia | localStorage (4 claves) |
| Contenedor | Docker |

## Stack Features

| Decisión | Opción |
|----------|--------|
| Path alias | `@/*` → `./app/*` |
| Routing | Flat file routes en `app/routes.ts` |
| Componentes | Contenedor/presentacional con `DataContext` |
| SSR | React Router server-rendered + hidratación client |

## Requisitos

- [Bun](https://bun.sh) v1.x (recomendado) o Node.js 20+
- Docker (opcional, para despliegue)

## Desarrollo

```bash
bun install
bun run dev              # HMR en http://localhost:5173
bun run typecheck        # Verificar tipos + generación de tipos
```

## Build producción

```bash
bun run build            # Build SSR (client + server)
bun run start            # Sirve en http://localhost:3000
```

## Docker

```bash
docker build -t sosvenezuela .
docker run -p 3000:3000 sosvenezuela
```

## Estructura del proyecto

```
app/
├── layout/
│   ├── Header.tsx          # Sticky nav con backdrop-blur
│   ├── Footer.tsx          # Pie de página
│   └── Layout.tsx          # Layout SSR (Header + Outlet + Footer)
├── components/
│   ├── Navbar.tsx          # Navegación responsive
│   ├── Hero.tsx            # Hero home dinámico con stats
│   ├── Stats.tsx           # Contadores animados
│   ├── ReportForm.tsx      # Formulario rápido de reporte
│   ├── MissingPersonForm.tsx # Formulario completo de desaparición
│   ├── MissingListSection.tsx # Lista pública de desaparecidos
│   ├── BodyVisualization.tsx  # Avatar SVG dinámico
│   ├── QuickMarks.tsx         # Marcas de estado rápido
│   ├── BodyPartSelector.tsx   # SVG interactivo zonas corporales
│   ├── EncounterRegistrationModal.tsx # Modal registro encuentro clínico
│   ├── SightingReportModal.tsx   # Modal reporte avistamiento
│   ├── HeroSection.tsx       # Hero reusable para landing pages
│   ├── CenterCard.tsx        # Card para centros de acopio
│   ├── CentrosAcopioHero.tsx # Hero específico centros de acopio
│   ├── HospitalCases.tsx     # Tabla de casos por hospital
│   ├── LinkedCases.tsx       # Panel pacientes vinculados
│   ├── MapSection.tsx        # Mapa OSM placeholder
│   ├── LocationSelect.tsx    # Selector estado/municipio
│   ├── HowItWorks.tsx        # Sección "cómo funciona"
│   ├── Testimonials.tsx      # Testimonios
│   ├── FAQ.tsx               # Preguntas frecuentes
│   └── Faq.tsx               # (deprecated — alias)
├── hooks/
│   └── usePatientLookup.ts   # Búsqueda cross-source por cédula
├── context/
│   └── DataContext.tsx       # Estado global + persistencia + consultas
├── data/
│   ├── hospitales.json       # ~300 hospitales/centros (estáticos)
│   ├── centros-de-acopio.json # Centros de acopio
│   ├── venezuela-locations.json # 24 estados + municipios
│   └── seed-reports.json     # Datos semilla para testing
├── routes/
│   ├── home.tsx              # `/` Landing page
│   ├── personas.tsx          # `/personas` Buscador + listado
│   ├── persona-detail.tsx    # `/personas/:id` Perfil + avistamientos + encuentros
│   ├── sighting-detail.tsx   # `/avistamiento/:id` Detalle avistamiento
│   ├── hospitales.tsx        # `/hospitales` Listado con filtros
│   ├── hospital-detail.tsx   # `/hospitales/:id` Perfil hospital
│   ├── hospital-casos.tsx    # `/hospitales/:id/casos` Pacientes vinculados
│   ├── hospital-registro.tsx # `/hospitales/registro` Registro pacientes
│   ├── centros-de-acopio.tsx # `/centros-de-acopio` Listado
│   ├── centro-detail.tsx     # `/centros-de-acopio/:uuid` Detalle
│   └── centro-donar.tsx      # `/centros-de-acopio/:uuid/donar` Donación
├── shared/
│   ├── index.ts              # Barrel exports
│   ├── Button.tsx            # Botón reusable
│   ├── Input.tsx             # Input reusable
│   ├── Select.tsx            # Select reusable
│   ├── Textarea.tsx          # Textarea reusable
│   ├── FormGroup.tsx         # Grupo de formulario
│   ├── FileUpload.tsx        # Subida de foto
│   ├── AddressAutocomplete.tsx # Autocompletado de direcciones
│   ├── address-service.ts    # Servicio de geocodificación
│   ├── id-service.ts         # API pública de cédula venezolana
│   ├── api-cedula.service.ts # Multi-proveedor consulta cédula
│   └── donation-form/        # Registry de tipos de donante
│       ├── types.ts
│       └── ...
├── routes.ts                 # Definición de rutas
├── root.tsx                  # Root SSR con providers
└── app.css                   # Tailwind v4 entry + tokens
```

## Rutas

| Ruta | Descripción | Estado |
|------|-------------|--------|
| `/` | Home + hero + stats + reporte rápido | ✅ |
| `/personas` | Buscador y listado de desaparecidos | ✅ |
| `/personas/:id` | Perfil completo + avistamientos + encuentros | ✅ |
| `/avistamiento/:id` | Detalle de avistamiento | ✅ |
| `/hospitales` | Listado con filtros por estado, tipo, búsqueda | ✅ |
| `/hospitales/:id` | Perfil de hospital + mapa OSM | ✅ |
| `/hospitales/:id/casos` | Pacientes vinculados al hospital | ✅ |
| `/hospitales/registro` | Registro de pacientes + encuentros | ✅ |
| `/centros-de-acopio` | Listado con filtro por estado y status | ✅ |
| `/centros-de-acopio/:uuid` | Detalle + mapa + CTA donar | ✅ |
| `/centros-de-acopio/:uuid/donar` | Formulario de donación multi-tipo | ✅ |

## Features clave

| Feature | Descripción |
|---------|-------------|
| **Búsqueda cross-source** | Una cédula busca en desaparecidos + avistamientos + pacientes + encuentros |
| **Registro hospitalario** | Paciente + encuentro clínico en un paso, con auto-fill por cédula |
| **Selector corporal SVG** | 17 zonas del cuerpo seleccionables para marcar lesiones |
| **Encuentro clínico** | Trazabilidad paciente↔hospital con condiciones y ubicación anatómica |
| **Autocomplete en cascada** | Estado → Municipio → Hospital filtrado geográficamente |
| **Multi-proveedor cédula** | Consulta de datos por cédula con 3 proveedores intercambiables |
| **Donaciones multi-tipo** | 4 tipos de donante con campos dinámicos y validación por regex |
| **Modo offline-ready** | Toda la data persiste en localStorage, sin backend requerido |

## Arquitectura de datos

### Modelo

```
┌─────────────────────────────────────────────────────────┐
│                    MissingReport                         │
│  (reporte de persona desaparecida)                       │
└────────────────────────┬────────────────────────────────┘
                         │ cédula
                         ▼
┌─────────────────────────────────────────────────────────┐
│                  PatientRecord (1)                       │
│  (identidad estable del paciente)                        │
└────────────────────────┬────────────────────────────────┘
                         │ 1:N
                         ▼
┌─────────────────────────────────────────────────────────┐
│                PatientEncounter (*)                      │
│  (encuentro clínico: hospital + condiciones + lesiones)  │
└────────────────────────┬────────────────────────────────┘
                         │
              ┌──────────┴──────────┐
              ▼                     ▼
       SightingReport           Hospital
    (avistamiento en calle)   (centro médico)
```

**Principios:**

- `PatientRecord` = identidad (1 por cédula). `PatientEncounter` = evento (N por paciente).
- `injuredParts` separado de `conditions`: uno es ubicación anatómica, otro es diagnóstico.
- `source: "quick" | "care_center"` distingue triage de campo vs. atención formal.

### Persistencia

| Clave localStorage | Contenido |
|-------------------|-----------|
| `sv_search_reports` | `MissingReport[]` |
| `sv_sighting_reports` | `SightingReport[]` |
| `sv_hospital_patients` | `PatientRecord[]` |
| `sv_hospital_encounters` | `PatientEncounter[]` |

### Consultas cross-source

`searchByCedula(cedula)` devuelve `SearchResult` con `UnifiedPerson[]` agrupando:
1. Personas desaparecidas que coinciden con la cédula
2. Avistamientos donde se reportó esa cédula
3. Pacientes registrados con esa cédula
4. Encuentros clínicos asociados

## Sistema de diseño

Ver [`DESIGN.md`](./DESIGN.md) para tokens de color, tipografía y espaciado.
Las especificaciones del proyecto están en [`specs/`](./specs/).

## Scripts disponibles

| Comando | Descripción |
|---------|-------------|
| `bun run dev` | Servidor de desarrollo con HMR |
| `bun run build` | Build de producción (client + SSR) |
| `bun run start` | Servir build de producción |
| `bun run typecheck` | `react-router typegen` + `tsc --noEmit` |

## Licencia

Private — uso humanitario.

# Arquitectura — SOSVenezuela

## Stack

| Capa | Tecnología | Versión |
|------|-----------|---------|
| Lenguaje | TypeScript | 5.9 (strict mode) |
| UI Framework | React | 19.x |
| Meta-framework | React Router | 8.0 (SSR) |
| Bundler | Vite | 8.x |
| CSS | Tailwind CSS | 4.x |
| Runtime (dev) | Bun | 1.x |
| Runtime (prod) | Node.js | 20+ |
| Persistencia | localStorage | — |

## Decisiones arquitectónicas

### SSR con React Router 8

Se eligió React Router 8 (antes Remix) por su modelo SSR nativo con hidratación client-side. Esto permite:
- Tiempo de carga inicial rápido (HTML servido directamente)
- SEO sin configuración extra
- Zero config para loading states, errores y revalidación

**Tradeoff**: Mayor complejidad que un SPA puro para el caching en cliente.

### Path alias `@/*`

Configurado via `tsconfig.json` `paths` y Vite `resolve.tsconfigPaths: true`. Todos los imports usan `@/` en lugar de rutas relativas.

```ts
import { useData } from "@/context/DataContext";  // ✅
import { useData } from "../../context/DataContext";  // ❌
```

### DataContext como estado global

`DataContext.tsx` es un Provider que centraliza:
- **Lectura**: 4 arrays de datos (missingPersons, sightings, hospitalPatients, encounters)
- **Escritura**: Mutaciones que persisten a localStorage automáticamente
- **Consultas**: Búsqueda cross-source por cédula, linkages paciente↔hospital

No se usa Redux, Zustand ni similar. `useState` + `useCallback` + persistencia manual es suficiente para el alcance actual.

### localStorage como único backend

La app funciona 100% offline-ready. Los datos persisten en 4 claves de localStorage:
- `sv_search_reports` → `MissingReport[]`
- `sv_sighting_reports` → `SightingReport[]`
- `sv_hospital_patients` → `PatientRecord[]`
- `sv_hospital_encounters` → `PatientEncounter[]`

**Implicación**: Los datos semilla (`seed.json`) se cargan una vez y luego cada usuario tiene su propia copia. No hay servidor ni base de datos central.

### Rutas flat

Todas las rutas se definen en `app/routes.ts` con el sistema flat de React Router 8. No hay directorios anidados como en Next.js.

```ts
route("hospitales", "routes/hospitales.tsx")
route("hospitales/:id", "routes/hospital-detail.tsx")
route("hospitales/:id/casos", "routes/hospital-casos.tsx")
```

### Componentes reusables en `shared/`

Componentes de UI pura (sin lógica de negocio) viven en `app/shared/`: Button, Input, Select, etc. Componentes con lógica específica del dominio viven en `app/components/`.

## Flujo de datos

```
                   ┌──────────────┐
                   │   Usuario    │
                   └──────┬───────┘
                          │
              ┌───────────▼───────────┐
              │   React Router SSR    │
              │   (server + client)   │
              └───────────┬───────────┘
                          │
              ┌───────────▼───────────┐
              │     DataContext       │
              │  (Provider + hooks)   │
              └───────────┬───────────┘
                          │
              ┌───────────▼───────────┐
              │     localStorage      │
              │  4 claves JSON        │
              └───────────────────────┘
```

## Convenciones de código

| Regla | Estándar |
|-------|----------|
| Nombres de archivo | PascalCase para componentes, camelCase para hooks/servicios |
| Imports | `@/` alias. Sin imports relativos largos |
| Tipos | Interfaces exportadas desde `DataContext.tsx`. Tipos locales en cada archivo |
| Estado | `useState` + `useCallback`. Sin mutaciones directas |
| Persistencia | Las mutaciones persisten automáticamente via helper `saveJSON` |
<!--Revision notes: ensure every external library import is verified for availability in the project's dependency tree before writing import statements.-->

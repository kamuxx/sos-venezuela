# Missing Persons — Reporte y búsqueda

## Propósito

Permitir reportar personas desaparecidas y buscar coincidencias entre reportes, avistamientos y registros hospitalarios.

## Rutas

| Ruta | Componente | Descripción |
|------|-----------|-------------|
| `/personas` | `routes/personas.tsx` | Buscador + listado de desaparecidos |
| `/personas/:id` | `routes/persona-detail.tsx` | Perfil completo + timeline |
| `/avistamiento/:id` | `routes/sighting-detail.tsx` | Detalle de avistamiento |

## Componentes clave

### ReportForm

Formulario rápido en home para reportar una persona. Campos mínimos: nombre, apellido, cédula, ubicación, contacto.

### MissingPersonForm

Formulario completo en página de personas. Agrega: edad, altura, complexión, color de piel, género, nacionalidad, señas particulares, foto.

Flujo:
1. Cédula → búsqueda cross-source vía `usePatientLookup`
2. Si existe → auto-fill de nombre/apellido
3. Si no → formulario completo

### BodyVisualization

Avatar SVG determinista generado a partir de los datos del reporte (género, color de piel, señas particulares). No es interactivo — es visualización.

## Consultas

### Búsqueda cross-source

`searchByCedula(cedula)` busca en 4 fuentes:
1. `MissingReport[]` — personas desaparecidas
2. `SightingReport[]` — avistamientos reportados
3. `PatientRecord[]` — pacientes registrados
4. `PatientEncounter[]` — encuentros clínicos

Devuelve `SearchResult` con `UnifiedPerson[]` ordenado por fecha descendente.

### Timeline en perfil

`persona-detail.tsx` muestra:
- Datos del reporte original
- Avistamientos vinculados (por cédula)
- Encuentros clínicos vinculados (por cédula)
- Mapa con últimas ubicaciones conocidas

## Reglas de negocio

- Una búsqueda por cédula normalizada (solo números)
- Cada persona puede tener múltiples avistamientos y encuentros
- El perfil agrupa todas las fuentes en una timeline unificada
- No se requiere login para reportar o buscar

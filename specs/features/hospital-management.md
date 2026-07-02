# Hospital Management — Gestión de hospitales

## Propósito

Centralizar la información de hospitales/centros médicos, permitir el registro de pacientes, y vincular casos entre avistamientos y atención hospitalaria.

## Rutas

| Ruta | Componente | Descripción |
|------|-----------|-------------|
| `/hospitales` | `routes/hospitales.tsx` | Listado con filtros |
| `/hospitales/:id` | `routes/hospital-detail.tsx` | Perfil del hospital |
| `/hospitales/:id/casos` | `routes/hospital-casos.tsx` | Pacientes vinculados |
| `/hospitales/registro` | `routes/hospital-registro.tsx` | Registro de paciente + encuentro |

## Datos

~300 hospitales/centros desde `app/data/hospitales.json`. Cada hospital tiene:
- `id, name, type, address, latitude, longitude, state, municipality`
- Tipos: Hospital, Ambulatorio, Clínica, CDI, SRI, Otro

## Features

### Listado con filtros

`hospitales.tsx`:
- Filtro por estado (dropdown desde `venezuela-locations.json`)
- Filtro por tipo de centro
- Búsqueda por nombre
- Vista en cuadrícula con tarjetas
- Cada tarjeta muestra: nombre, tipo, estado, dirección

### Perfil de hospital

`hospital-detail.tsx`:
- Información completa del hospital
- Mapa OSM con marcador
- Enlaces a: registrar paciente, ver casos vinculados

### Pacientes vinculados

`hospital-casos.tsx`:
- Lista de `UnifiedPerson[]` vinculados al hospital
- Fuentes: avistamientos trasladados aquí + encuentros registrados aquí
- Enlace a perfil de cada persona

### Registro de paciente

`hospital-registro.tsx`:
- Formulario de registro de paciente
- Búsqueda de cédula con auto-fill via `usePatientLookup`
- Campos: nombre, apellido, cédula, teléfono, dirección, estado, municipio
- Grupo de condiciones médicas (checkboxes agrupados: Fracturas, Hemorragias, Quemaduras, etc.)
- Selector corporal via `BodyPartSelector`
- Soporte para modo `quick` (triage de campo) y `care_center` (formal)

## Reglas de negocio

- Un paciente puede tener múltiples encuentros en el mismo o diferentes hospitales
- El registro desde avistamiento (`sighting.transferredTo`) crea encuentro automático
- `normalizeCedula` garantiza unicidad del paciente
- No se permite borrar un paciente si tiene encuentros activos (soft delete opcional)

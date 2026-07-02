# Encounter System — Sistema de encuentros clínicos

## Propósito

Registrar y consultar eventos clínicos (encuentros) entre un paciente y un centro de salud. Este sistema es el puente entre los silos de desaparecidos, avistamientos y hospitales.

## Entidad central: PatientEncounter

```ts
interface PatientEncounter {
  id: string;
  patientCedula: string;
  hospitalId?: string;
  hospitalName?: string;
  source: "quick" | "care_center";
  conditions: string[];
  injuredParts: string[];
  state: string;
  municipality: string;
  notes: string;
  createdAt: string;
}
```

### Campos clave

| Campo | Descripción |
|-------|-------------|
| `source` | `"quick"` = triage de campo (ambulancia, brigada), `"care_center"` = atención formal en hospital |
| `conditions` | Diagnósticos: array de strings (ej: `["Fractura", "Hemorragia interna"]`) |
| `injuredParts` | Zonas anatómicas: array desde `BODY_PARTS` (ej: `["Brazo derecho", "Tórax"]`) |
| `hospitalId` / `hospitalName` | Hospital opcional; uno o ambos |

### Principio de diseño

`injuredParts` y `conditions` son ORTOGONALES:
- `conditions` = diagnóstico médico (qué tiene el paciente)
- `injuredParts` = ubicación anatómica (dónde está la lesión)

Ambos pueden coexistir o estar separados. Un paciente puede tener `conditions: ["Fractura"]` sin `injuredParts` si no se especificó la zona, o viceversa.

## Componentes

### EncounterRegistrationModal

Modal de registro de encuentro desde el perfil de persona.

Props:
```ts
interface Props {
  open: boolean;
  onClose: () => void;
  person: MissingReport | PatientRecord;
  hospitals: Hospital[];
  onSave: (data: EncounterFormData) => void;
}
```

**Autocomplete en cascada**:

1. **Estado**: input con dropdown filtrado desde `venezuela-locations.json` (24 estados)
2. **Municipio**: dropdown deshabilitado hasta seleccionar estado. Se filtra por el estado elegido
3. **Hospital**: Autocomplete que se filtra por estado + municipio seleccionados. Si se selecciona un hospital, auto-completa estado Y municipio automáticamente

**Implementación**: 3 `useRef` para dropdowns aislados. Click outside cierra dropdown activo.

**Condiciones**: 6 checkboxes agrupados (Fractura, Hemorragia, Quemadura, Trauma craneal, Lesión ocular, Otro/Sin lesiones). "Sin lesiones" desactiva el BodyPartSelector.

**BodyPartSelector**: Se renderiza cuando hay condiciones activas distintas de "Sin lesiones".

### BodyPartSelector

SVG interactivo de figura humana. 17 zonas corporales seleccionables:

```
Cabeza, Cuello, Hombro derecho, Hombro izquierdo, Tórax, Abdomen,
Espalda, Pelvis, Brazo derecho, Brazo izquierdo, Antebrazo derecho,
Antebrazo izquierdo, Mano derecha, Mano izquierda, Pierna derecha,
Pierna izquierda, Pie derecho, Pie izquierdo
```

Props:
```ts
interface Props {
  value: string[];
  onChange: (parts: string[]) => void;
  readonly?: boolean;
}
```

- Clic toggle: selecciona/deselecciona zona
- Fill rojo semitransparente cuando está seleccionado
- Modo `readonly` para visualización sin interacción
- Componente controlado: el estado vive en el padre
- Tamaño: ~3.86 kB (gzip: ~1.73 kB)

### usePatientLookup

Hook para búsqueda cross-source por cédula con auto-fill.

```ts
interface UsePatientLookupResult {
  lookup: (cedula: string) => Promise<void>;
  reset: () => void;
  cedula: string;
  result: SearchResult | null;
  patient: PatientRecord | null;
  autoFill: { firstName: string; lastName: string; cedula: string } | null;
  loading: boolean;
  error: string | null;
}
```

- Debounce de 300ms en el input
- `autoFill` → datos para pre-llenar formularios (nombre, apellido, cédula)
- Compatible con async (aunque la fuente actual es síncrona, la interfaz es Promise)

## Construcción de encuestas

Existen **5 puntos de construcción** de `PatientEncounter` que deben actualizarse si el interface cambia:

1. `createEncounter()` en DataContext — creación genérica
2. `registerPatientWithEncounter()` en DataContext — helper paciente+encuentro
3. `seedHospitalEncountersFromSightings()` en DataContext — migración desde avistamientos
4. `handleSave()` en `EncounterRegistrationModal` — modal de encuentro
5. `handleRegister()` en `hospital-registro.tsx` — registro hospitalario

## Flujo de creación

```
Usuario ingresa cédula
        │
        ▼
usePatientLookup busca en 4 fuentes
        │
        ├── Si existe paciente → auto-fill nombre/apellido
        └── Si no existe → formulario vacío
        │
        ▼
Usuario completa: condiciones, lesiones, ubicación, hospital
        │
        ▼
registerPatientWithEncounter()
  ├── upsertPatient() — crea o actualiza PatientRecord
  └── createEncounter() — crea PatientEncounter
        │
        ▼
Persistencia automática a localStorage
```

## Reglas de negocio

- Un encuentro SIEMPRE necesita `patientCedula`, `state`, `municipality`
- `hospitalId` es opcional: los encuentros "quick" pueden no tener hospital
- `injuredParts` por defecto `[]` si no se especifica
- Cada encuentro es inmutable después de creado (no hay update, solo delete+recreate)

# Modelo de datos — SOSVenezuela

## Entidades principales

### MissingReport

Reporte de persona desaparecida. Entrada principal del sistema.

```ts
interface MissingReport {
  id: string;
  firstName: string;
  lastName: string;
  age: string;
  height?: string;
  build?: string;
  skinColor?: string;
  gender: string;
  cedula: string;
  nationality?: string;
  lastKnownLocation: string;
  distinguishingMarks: string;
  email: string;
  contact: string;
  latitude?: string;
  longitude?: string;
  photoBase64?: string;
  photoIsRecent?: boolean;
  createdAt: string;
  status: string;
}
```

### SightingReport

Avistamiento de una persona en algún lugar.

```ts
interface SightingReport {
  id: string;
  cedula: string;
  personDescription: string;
  latitude: string;
  longitude: string;
  physicalState: string;
  transferredTo: string;   // Nombre del hospital donde fue trasladado
  notes: string;
  createdAt: string;
  status: string;
}
```

### PatientRecord

Identidad estable de un paciente. 1 registro por cédula.

```ts
interface PatientRecord {
  id: string;
  firstName: string;
  lastName: string;
  cedula: string;
  phone: string;
  address: string;
  createdAt: string;
}
```

### PatientEncounter

Encuentro clínico. N registros por paciente. Puente entre silos de datos.

```ts
interface PatientEncounter {
  id: string;
  patientCedula: string;      // FK lógica → PatientRecord.cedula
  hospitalId?: string;         // FK lógica → Hospital.id
  hospitalName?: string;       // Fallback si no hay hospital en la lista
  source: "quick" | "care_center";  // Triage de campo vs atención formal
  conditions: string[];        // Diagnósticos (ej: ["Fractura", "Hemorragia"])
  injuredParts: string[];      // Zonas anatómicas (ej: ["Brazo derecho", "Tórax"])
  state: string;
  municipality: string;
  notes: string;
  createdAt: string;
}
```

### Hospital

Catálogo de centros médicos. Datos estáticos desde `hospitales.json`.

```ts
interface Hospital {
  id: string;
  name: string;
  type: string;
  address: string;
  latitude: string;
  longitude: string;
  state: string;
  municipality: string;
}
```

### SearchResult / UnifiedPerson

Resultado de búsqueda cross-source por cédula.

```ts
interface SearchResult {
  cedula: string;
  cedulaNum: string;
  matches: UnifiedPerson[];
}

type DataSource = "missing" | "sighting" | "hospital" | "encounter";

interface UnifiedPerson {
  cedula: string;
  cedulaNum: string;
  source: DataSource;
  firstName?: string;
  lastName?: string;
  fullName: string;
  matchOrigin: string;
  lastUpdated: string;
  originalId: string;
  hospitalName?: string;
  hospitalId?: string;
}
```

### CentroDeAcopio

Centro de acopio. Datos estáticos desde `centros-de-acopio.json`.

```ts
type CenterStatus = "urgent" | "active" | "closed";

interface CentroDeAcopio {
  name: string;
  organization: string;
  status: CenterStatus;
  state: string;
  municipality: string;
  address: string;
  latitude: string;
  longitude: string;
  phone: string;
  email: string;
  hours: string;
  donationInstructions: string;
  itemsNeeded: { name: string; priority: number }[];
}
```

## Relaciones

```
MissingReport ── cédula ──┐
                          ├── PatientRecord ── 1:N ── PatientEncounter
SightingReport ── cédula ─┘                           │
                                                     ├── Hospital.id (opcional)
                                                     ├── conditions[]
                                                     └── injuredParts[]
```

## Persistencia

| Clave localStorage | Tipo | Descripción |
|-------------------|------|-------------|
| `sv_search_reports` | `MissingReport[]` | Reportes de desaparición |
| `sv_sighting_reports` | `SightingReport[]` | Avistamientos |
| `sv_hospital_patients` | `PatientRecord[]` | Pacientes registrados |
| `sv_hospital_encounters` | `PatientEncounter[]` | Encuentros clínicos |

### Migración

Los datos legacy tenían `source`, `conditions`, `state`, `municipality` embebidos en `PatientRecord`. La función `migrateLegacyPatients()` los separa en pacientes + encuentros al cargar. Se ejecuta automáticamente al iniciar si no existen encuentros previos.

## Normalización de cédula

Todas las búsquedas y comparaciones usan `normalizeCedula()` que elimina caracteres no numéricos:

```ts
function normalizeCedula(raw: string): string {
  return raw.replace(/[^0-9]/g, "");
}
```

Esto permite que "V-12345678" y "12345678" matcheen correctamente.

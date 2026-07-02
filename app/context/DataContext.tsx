import { createContext, useContext, useState, useCallback, useMemo, type ReactNode } from "react";
import hospitalsData from "@/data/hospitales.json";
import locationsData from "@/data/venezuela-locations.json"; 

export interface Locations {
  state: string;
  municipalities: string[];
}

// ─── Tipos ───────────────────────────────────────────────────────

export interface MissingReport {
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

export interface SightingReport {
  id: string;
  cedula: string;
  personDescription: string;
  latitude: string;
  longitude: string;
  physicalState: string;
  transferredTo: string;
  notes: string;
  createdAt: string;
  status: string;
}

/** Paciente único — identificado por cédula */
export interface PatientRecord {
  id: string;
  firstName: string;
  lastName: string;
  cedula: string;
  phone: string;
  address: string;
  createdAt: string;
}

/** Encuentro clínico — vincula un paciente a un hospital con condiciones */
export interface PatientEncounter {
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

export interface Hospital {
  id: string;
  name: string;
  type: string;
  address: string;
  latitude: string;
  longitude: string;
  state: string;
  municipality: string;
}

export type DataSource = "missing" | "sighting" | "hospital" | "encounter";

export interface UnifiedPerson {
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

export interface SearchResult {
  cedula: string;
  cedulaNum: string;
  matches: UnifiedPerson[];
}

// ─── Storage helpers ─────────────────────────────────────────────

const KEYS = {
  missing: "sv_search_reports",
  sightings: "sv_sighting_reports",
  patients: "sv_hospital_patients",
  encounters: "sv_hospital_encounters",
} as const;

function loadJSON<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "null") ?? fallback;
  } catch {
    return fallback;
  }
}

function saveJSON<T>(key: string, data: T) {
  localStorage.setItem(key, JSON.stringify(data));
}

function normalizeCedula(raw: string): string {
  return raw.replace(/[^0-9]/g, "");
}

// ─── Migración desde formato anterior ────────────────────────────
// Los pacientes viejos tenían source/conditions/state/municipio embebidos.
// Los migramos a pacientes limpios + encuentros.

type LegacyPatient = PatientRecord & {
  source?: "quick" | "care_center";
  conditions?: string[];
  injuredParts?: string[];
  state?: string;
  municipality?: string;
};

function migrateLegacyPatients(raw: LegacyPatient[]): {
  patients: PatientRecord[];
  encounters: PatientEncounter[];
} {
  const patients: PatientRecord[] = [];
  const encounters: PatientEncounter[] = [];
  const seen = new Set<string>();

  for (const p of raw) {
    const cedNum = normalizeCedula(p.cedula);
    const hasEncounterData = p.source || (p.conditions && p.conditions.length > 0) || p.state;

    // Paciente base (sin datos de encuentro)
    if (!seen.has(cedNum)) {
      seen.add(cedNum);
      patients.push({
        id: p.id,
        firstName: p.firstName,
        lastName: p.lastName,
        cedula: p.cedula,
        phone: p.phone || "",
        address: p.address || "",
        createdAt: p.createdAt,
      });
    }

    // Si tenía data de encuentro, crear encuentro
    if (hasEncounterData) {
      encounters.push({
        id: `enc-${p.id}`,
        patientCedula: p.cedula,
        hospitalId: undefined,
        hospitalName: undefined,
        source: p.source || "quick",
        conditions: p.conditions || [],
        injuredParts: p.injuredParts || [],
        state: p.state || "",
        municipality: p.municipality || "",
        notes: "",
        createdAt: p.createdAt,
      });
    }
  }

  return { patients, encounters };
}

// ─── Context type ────────────────────────────────────────────────

interface DataContextValue {
  /** Datos crudos */
  missingPersons: MissingReport[];
  sightings: SightingReport[];
  hospitalPatients: PatientRecord[];
  encounters: PatientEncounter[];
  hospitals: Hospital[];

  /** Buscar una cédula en TODAS las fuentes */
  searchByCedula: (cedula: string) => SearchResult | null;

  /** Obtener encuentros de un paciente por cédula */
  getPatientEncounters: (cedula: string) => PatientEncounter[];

  /** Obtener encuentros de un hospital */
  getHospitalEncounters: (hospitalId: string) => PatientEncounter[];

  /** Obtener todos los pacientes vinculados a un hospital */
  getLinkedPatients: (hospitalId: string) => UnifiedPerson[];

  /** Mutaciones — Paciente */
  findPatientByCedula: (cedula: string) => PatientRecord | undefined;
  upsertPatient: (p: PatientRecord) => void;
  deletePatient: (id: string) => void;

  /** Mutaciones — Encuentro */
  createEncounter: (e: Omit<PatientEncounter, "id">) => PatientEncounter;
  deleteEncounter: (id: string) => void;

  /** Helper: registrar paciente + encuentro en un solo paso */
  registerPatientWithEncounter: (
    patient: Omit<PatientRecord, "id" | "createdAt">,
    encounter: { source: "quick" | "care_center"; conditions: string[]; injuredParts?: string[]; state: string; municipality: string; hospitalId?: string; hospitalName?: string; notes?: string },
  ) => { patient: PatientRecord; encounter: PatientEncounter };

  /** Seed: poblar encuentros desde avistamientos */
  seedHospitalEncountersFromSightings: () => { created: number; skipped: number };

  /** Auto-seed: carga seed.json + crea personas, avistamientos y encuentros en un solo paso */
  autoSeedFromJSON: () => Promise<{ persons: number; sightings: number; encounters: number }>;

  /** true mientras se está ejecutando autoSeed */
  seeding: boolean;

  /** Recargar desde localStorage */
  reload: () => void;
}

const DataContext = createContext<DataContextValue | null>(null);

// ─── Provider ────────────────────────────────────────────────────

export function DataProvider({ children }: { children: ReactNode }) {
  // ── Estado inicial con migración ──

  const [missingPersons, setMissingPersons] = useState<MissingReport[]>(() => loadJSON(KEYS.missing, []));
  const [sightings, setSightings] = useState<SightingReport[]>(() => loadJSON(KEYS.sightings, []));
  const [seeding, setSeeding] = useState(false);

  const [hospitalPatients, setHospitalPatients] = useState<PatientRecord[]>(() => {
    const raw = loadJSON<LegacyPatient[]>(KEYS.patients, []);
    const hasEncounters = loadJSON<PatientEncounter[] | null>(KEYS.encounters, null);
    // Si ya hay encuentros, los pacientes ya están migrados
    if (hasEncounters) return raw as PatientRecord[];
    // Migrar
    const { patients } = migrateLegacyPatients(raw);
    return patients;
  });

  const [encounters, setEncounters] = useState<PatientEncounter[]>(() => {
    const existing = loadJSON<PatientEncounter[] | null>(KEYS.encounters, null);
    if (existing && existing.length > 0) return existing;
    // Migrar desde legacy
    const raw = loadJSON<LegacyPatient[]>(KEYS.patients, []);
    const { encounters: migrated } = migrateLegacyPatients(raw);
    if (migrated.length > 0) saveJSON(KEYS.encounters, migrated);
    return migrated;
  });

  const hospitals = hospitalsData as Hospital[];

  // ── Persistencia ──

  const persistPatients = useCallback((data: PatientRecord[]) => {
    saveJSON(KEYS.patients, data);
    setHospitalPatients(data);
  }, []);

  const persistEncounters = useCallback((data: PatientEncounter[]) => {
    saveJSON(KEYS.encounters, data);
    setEncounters(data);
  }, []);

  const reload = useCallback(() => {
    setHospitalPatients(loadJSON(KEYS.patients, []));
    setEncounters(loadJSON(KEYS.encounters, []));
  }, []);

  // ── Búsqueda cruzada por cédula ──

  const searchByCedula = useCallback(
    (cedula: string): SearchResult | null => {
      const raw = cedula.trim();
      if (!raw) return null;
      const num = normalizeCedula(raw);
      if (!num) return null;

      const matches: UnifiedPerson[] = [];

      // 1. Personas desaparecidas
      for (const m of missingPersons) {
        if (normalizeCedula(m.cedula) === num) {
          matches.push({
            cedula: m.cedula, cedulaNum: num, source: "missing",
            firstName: m.firstName, lastName: m.lastName,
            fullName: [m.firstName, m.lastName].filter(Boolean).join(" "),
            matchOrigin: "Reportado como desaparecido",
            lastUpdated: m.createdAt, originalId: m.id,
          });
        }
      }

      // 2. Avistamientos
      for (const s of sightings) {
        if (normalizeCedula(s.cedula) === num) {
          const hospital = s.transferredTo
            ? hospitals.find((h) => s.transferredTo.toLowerCase().includes(h.name.toLowerCase()))
            : undefined;
          matches.push({
            cedula: s.cedula, cedulaNum: num, source: "sighting",
            fullName: s.personDescription?.split(",")[0] || "Avistamiento",
            matchOrigin: s.transferredTo ? `Avistado y trasladado a ${s.transferredTo}` : "Avistamiento reportado",
            lastUpdated: s.createdAt, originalId: s.id,
            hospitalName: hospital?.name, hospitalId: hospital?.id,
          });
        }
      }

      // 3. Paciente registrado
      const patient = hospitalPatients.find((p) => normalizeCedula(p.cedula) === num);
      if (patient) {
        matches.push({
          cedula: patient.cedula, cedulaNum: num, source: "hospital",
          firstName: patient.firstName, lastName: patient.lastName,
          fullName: [patient.firstName, patient.lastName].filter(Boolean).join(" "),
          matchOrigin: "Registrado en el sistema de pacientes",
          lastUpdated: patient.createdAt, originalId: patient.id,
        });
      }

      // 4. Encuentros en hospitales
      const patientEncounters = encounters.filter(
        (e) => normalizeCedula(e.patientCedula) === num,
      );
      for (const e of patientEncounters) {
        const hospital = e.hospitalId
          ? hospitals.find((h) => h.id === e.hospitalId)
          : undefined;
        matches.push({
          cedula: e.patientCedula, cedulaNum: num, source: "encounter",
          fullName: e.hospitalName || e.source === "care_center" ? "Paciente en centro médico" : "Registro rápido",
          matchOrigin: e.hospitalName
            ? `Atendido en ${e.hospitalName}${e.conditions.length ? ` (${e.conditions.join(", ")})` : ""}`
            : `Registrado en ${e.state}${e.conditions.length ? ` (${e.conditions.join(", ")})` : ""}`,
          lastUpdated: e.createdAt, originalId: e.id,
          hospitalName: hospital?.name || e.hospitalName,
          hospitalId: hospital?.id || e.hospitalId,
        });
      }

      if (matches.length === 0) return null;
      return {
        cedula: matches[0].cedula, cedulaNum: num,
        matches: matches.sort((a, b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime()),
      };
    },
    [missingPersons, sightings, hospitalPatients, encounters, hospitals],
  );

  // ── Consultas de encuentros ──

  const getPatientEncounters = useCallback(
    (cedula: string) => encounters.filter((e) => normalizeCedula(e.patientCedula) === normalizeCedula(cedula)),
    [encounters],
  );

  const getHospitalEncounters = useCallback(
    (hospitalId: string) => encounters.filter((e) => e.hospitalId === hospitalId),
    [encounters],
  );

  const getLinkedPatients = useCallback(
    (hospitalId: string): UnifiedPerson[] => {
      const hospital = hospitals.find((h) => h.id === hospitalId);
      if (!hospital) return [];
      const results: UnifiedPerson[] = [];
      const seen = new Set<string>();

      // Desde avistamientos
      for (const s of sightings) {
        const transferred = (s.transferredTo || "").toLowerCase();
        const notes = (s.notes || "").toLowerCase();
        const hName = hospital.name.toLowerCase();
        if (transferred.includes(hName) || notes.includes(hName)) {
          const num = normalizeCedula(s.cedula);
          if (num && !seen.has(num)) {
            seen.add(num);
            results.push({
              cedula: s.cedula, cedulaNum: num, source: "sighting",
              matchOrigin: "Avistamiento trasladado aquí",
              lastUpdated: s.createdAt, originalId: s.id,
              fullName: s.personDescription?.split(",")[0] || "Avistamiento",
              hospitalName: hospital.name, hospitalId: hospital.id,
            });
          }
        }
      }

      // Desde encuentros
      const hospitalEncounters = encounters.filter((e) => e.hospitalId === hospitalId);
      for (const e of hospitalEncounters) {
        const num = normalizeCedula(e.patientCedula);
        if (num && !seen.has(num)) {
          seen.add(num);
          const patient = hospitalPatients.find((p) => normalizeCedula(p.cedula) === num);
          results.push({
            cedula: e.patientCedula, cedulaNum: num, source: "encounter",
            firstName: patient?.firstName, lastName: patient?.lastName,
            fullName: patient
              ? [patient.firstName, patient.lastName].filter(Boolean).join(" ")
              : "Paciente",
            matchOrigin: `Atendido aquí (${e.conditions.join(", ") || "registrado"})`,
            lastUpdated: e.createdAt, originalId: e.id,
            hospitalName: hospital.name, hospitalId: hospital.id,
          });
        }
      }

      return results;
    },
    [sightings, encounters, hospitalPatients, hospitals],
  );

  // ── Mutaciones: Paciente ──

  const findPatientByCedula = useCallback(
    (cedula: string) => hospitalPatients.find((p) => normalizeCedula(p.cedula) === normalizeCedula(cedula)),
    [hospitalPatients],
  );

  const upsertPatient = useCallback(
    (p: PatientRecord) => {
      const num = normalizeCedula(p.cedula);
      const idx = hospitalPatients.findIndex(
        (existing) => normalizeCedula(existing.cedula) === num,
      );
      let updated: PatientRecord[];
      if (idx >= 0) {
        updated = [...hospitalPatients];
        updated[idx] = { ...updated[idx], ...p, id: updated[idx].id };
      } else {
        updated = [...hospitalPatients, p];
      }
      persistPatients(updated);
    },
    [hospitalPatients, persistPatients],
  );

  const deletePatient = useCallback(
    (id: string) => {
      persistPatients(hospitalPatients.filter((p) => p.id !== id));
    },
    [hospitalPatients, persistPatients],
  );

  // ── Mutaciones: Encuentro ──

  const createEncounter = useCallback(
    (e: Omit<PatientEncounter, "id">): PatientEncounter => {
      const encounter: PatientEncounter = {
        ...e,
        id: `enc-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      };
      const updated = [...encounters, encounter];
      persistEncounters(updated);
      return encounter;
    },
    [encounters, persistEncounters],
  );

  const deleteEncounter = useCallback(
    (id: string) => {
      persistEncounters(encounters.filter((e) => e.id !== id));
    },
    [encounters, persistEncounters],
  );

  // ── Helper: registrar paciente + encuentro ──

  const registerPatientWithEncounter = useCallback(
    (
      patientData: Omit<PatientRecord, "id" | "createdAt">,
      encounterData: { source: "quick" | "care_center"; conditions: string[]; injuredParts?: string[]; state: string; municipality: string; hospitalId?: string; hospitalName?: string; notes?: string },
    ): { patient: PatientRecord; encounter: PatientEncounter } => {
      // Buscar o crear paciente
      const now = new Date().toISOString();
      let patient = findPatientByCedula(patientData.cedula);
      if (!patient) {
        patient = {
          ...patientData,
          id: `pat-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          createdAt: now,
        };
        upsertPatient(patient);
      }

      // Crear encuentro
      const encounter = createEncounter({
        patientCedula: patient.cedula,
        hospitalId: encounterData.hospitalId,
        hospitalName: encounterData.hospitalName,
        source: encounterData.source,
        conditions: encounterData.conditions,
        injuredParts: encounterData.injuredParts || [],
        state: encounterData.state,
        municipality: encounterData.municipality,
        notes: encounterData.notes || "",
        createdAt: now,
      });

      return { patient, encounter };
    },
    [findPatientByCedula, upsertPatient, createEncounter],
  );

  // ── Seed: encuentros desde avistamientos ──

  const seedHospitalEncountersFromSightings = useCallback(() => {
    let created = 0;
    let skipped = 0;
    const existingMap = new Set(
      encounters.map((e) => `${normalizeCedula(e.patientCedula)}-${e.hospitalId || e.hospitalName || ""}`),
    );

    for (const s of sightings) {
      const cedNum = normalizeCedula(s.cedula);
      if (!cedNum || !s.transferredTo) continue;

      const hospital = hospitals.find((h) =>
        s.transferredTo.toLowerCase().includes(h.name.toLowerCase()),
      );
      if (!hospital) continue;

      const key = `${cedNum}-${hospital.id}`;
      if (existingMap.has(key)) {
        skipped++;
        continue;
      }

      const person = missingPersons.find((m) => normalizeCedula(m.cedula) === cedNum);

      // Crear/actualizar paciente
      if (!findPatientByCedula(s.cedula)) {
        upsertPatient({
          id: `seed-pat-${cedNum}-${Date.now()}`,
          firstName: person?.firstName || "",
          lastName: person?.lastName || "",
          cedula: s.cedula,
          phone: person?.contact || "",
          address: hospital.address,
          createdAt: s.createdAt,
        });
      }

      // Crear encuentro
      const encounter: PatientEncounter = {
        id: `seed-enc-${cedNum}-${hospital.id}-${Date.now()}`,
        patientCedula: s.cedula,
        hospitalId: hospital.id,
        hospitalName: hospital.name,
        source: "care_center",
        conditions: [
          s.physicalState === "major" ? "Lesiones mayores" :
          s.physicalState === "minor" ? "Lesiones menores" :
          s.physicalState === "uninjured" ? "Sin lesiones" : "",
          s.notes || "",
        ].filter(Boolean),
        injuredParts: [],
        state: hospital.state,
        municipality: hospital.municipality,
        notes: s.personDescription || "",
        createdAt: s.createdAt,
      };

      const updated = [...encounters, encounter];
      persistEncounters(updated);
      existingMap.add(key);
      created++;
    }

    return { created, skipped };
  }, [sightings, missingPersons, encounters, hospitals, findPatientByCedula, upsertPatient, persistEncounters]);

  // ── Auto-seed completo: seed.json → personas + avistamientos + encuentros ──

  const autoSeedFromJSON = useCallback(async () => {
    setSeeding(true);
    try {
      // 1. Verificar si ya hay datos
      const existingMissing = loadJSON<MissingReport[]>(KEYS.missing, []);
      const existingSights = loadJSON<SightingReport[]>(KEYS.sightings, []);

      // 2. Cargar seed.json
      const res = await fetch("/seed.json");
      const rawData: MissingReport[] = await res.json();
      const withIds: MissingReport[] = rawData.map((r, i) => ({
        ...r,
        id: `seed-${String(i + 1).padStart(3, "0")}`,
        createdAt: r.createdAt || new Date(Date.now() - i * 3600000).toISOString(),
        status: r.status || "active",
        photoBase64: "",
        photoIsRecent: true,
      }));

      // 3. Fusionar personas (solo nuevas por cédula)
      const existingCedulas = new Set(
        existingMissing.map((r) => normalizeCedula(r.cedula)),
      );
      const newRecords = withIds.filter(
        (r) => !existingCedulas.has(normalizeCedula(r.cedula)),
      );
      const mergedPersons = [...existingMissing, ...newRecords];
      saveJSON(KEYS.missing, mergedPersons);
      setMissingPersons(mergedPersons);

      // 4. Fusionar avistamientos (solo nuevos por id)
      const existingSightIds = new Set(existingSights.map((s) => s.id));
      const seedSights: SightingReport[] = [
        { id: "sight-001", cedula: "V-16301291", personDescription: "Avistado en centro de salud, consciente", latitude: "10.4783", longitude: "-66.5361", physicalState: "uninjured", transferredTo: "Hospital Central de Maracay", notes: "Parece estar bien", createdAt: new Date().toISOString(), status: "pending_review" },
        { id: "sight-002", cedula: "V-87654321", personDescription: "Vista en refugio temporal", latitude: "10.0731", longitude: "-69.3229", physicalState: "minor", transferredTo: "Refugio La Paz", notes: "", createdAt: new Date(Date.now() - 7200000).toISOString(), status: "pending_review" },
        { id: "sight-003", cedula: "V-55443322", personDescription: "Encontrado con fractura", latitude: "10.1823", longitude: "-68.0033", physicalState: "major", transferredTo: "Hospital Metropolitano de Valencia", notes: "Fractura de brazo derecho", createdAt: new Date(Date.now() - 14400000).toISOString(), status: "pending_review" },
        { id: "sight-004", cedula: "V-19876543", personDescription: "Avistada en la Plaza Bolívar de Guarenas, consciente y en buen estado", latitude: "10.4732", longitude: "-66.6120", physicalState: "uninjured", transferredTo: "Ambulatorio Dr. Rafael Rangel", notes: "La vieron caminando cerca del mercado municipal", createdAt: new Date(Date.now() - 3600000).toISOString(), status: "pending_review" },
        { id: "sight-005", cedula: "V-12349876", personDescription: "Encontrado en la Av Principal de Guatire, con golpes visibles", latitude: "10.4745", longitude: "-66.5375", physicalState: "minor", transferredTo: "CDI Guatire", notes: "Presenta hematomas en el brazo izquierdo", createdAt: new Date(Date.now() - 1800000).toISOString(), status: "pending_review" },
        { id: "sight-006", cedula: "V-21436587", personDescription: "Vista en el sector El Lago de Guatire, desorientada pero sin lesiones", latitude: "10.4685", longitude: "-66.5355", physicalState: "uninjured", transferredTo: "", notes: "Fue asistida por vecinos del sector", createdAt: new Date(Date.now() - 600000).toISOString(), status: "pending_review" },
        { id: "sight-007", cedula: "V-19283746", personDescription: "Localizado en la Urb. La Trinidad de Guarenas, con lesiones en las piernas", latitude: "10.4715", longitude: "-66.6110", physicalState: "major", transferredTo: "Hospital Dr. Domingo Luciani", notes: "Posible fractura de tobillo, fue trasladado en ambulancia", createdAt: new Date(Date.now() - 300000).toISOString(), status: "pending_review" },
      ].filter((s) => !existingSightIds.has(s.id));
      const mergedSights = [...existingSights, ...seedSights];
      saveJSON(KEYS.sightings, mergedSights);
      setSightings(mergedSights);

      // 5. Ahora con sightings frescos, crear encuentros
      // Necesitamos usar las variables actualizadas; como acabamos de hacer
      // setSightings(mergedSights) el estado aún no refleja el cambio,
      // así que iteramos directamente sobre mergedSights
      let encCreated = 0;
      let encSkipped = 0;
      const existingEncs = loadJSON<PatientEncounter[]>(KEYS.encounters, []);
      const existingEncMap = new Set(
        existingEncs.map((e) => `${normalizeCedula(e.patientCedula)}-${e.hospitalId || e.hospitalName || ""}`),
      );

      for (const s of mergedSights) {
        const cedNum = normalizeCedula(s.cedula);
        if (!cedNum || !s.transferredTo) continue;

        const hospital = hospitals.find((h) =>
          s.transferredTo.toLowerCase().includes(h.name.toLowerCase()),
        );
        if (!hospital) continue;

        const key = `${cedNum}-${hospital.id}`;
        if (existingEncMap.has(key)) { encSkipped++; continue; }

        const person = mergedPersons.find((m) => normalizeCedula(m.cedula) === cedNum);

        // Crear paciente si no existe
        const existingPatients = loadJSON<PatientRecord[]>(KEYS.patients, []);
        if (!existingPatients.find((p) => normalizeCedula(p.cedula) === cedNum)) {
          const newPat: PatientRecord = {
            id: `seed-pat-${cedNum}-${Date.now()}`,
            firstName: person?.firstName || "",
            lastName: person?.lastName || "",
            cedula: s.cedula,
            phone: person?.contact || "",
            address: hospital.address,
            createdAt: s.createdAt,
          };
          const updPatients = [...existingPatients, newPat];
          saveJSON(KEYS.patients, updPatients);
          setHospitalPatients(updPatients);
        }

        // Crear encuentro — leer desde localStorage cada vez para no pisar
        const newEnc: PatientEncounter = {
          id: `seed-enc-${cedNum}-${hospital.id}-${Date.now()}`,
          patientCedula: s.cedula,
          hospitalId: hospital.id,
          hospitalName: hospital.name,
          source: "care_center",
          conditions: [
            s.physicalState === "major" ? "Lesiones mayores" :
            s.physicalState === "minor" ? "Lesiones menores" :
            s.physicalState === "uninjured" ? "Sin lesiones" : "",
            s.notes || "",
          ].filter(Boolean),
          injuredParts: [],
          state: hospital.state,
          municipality: hospital.municipality,
          notes: s.personDescription || "",
          createdAt: s.createdAt,
        };
        const currentEncs = loadJSON<PatientEncounter[]>(KEYS.encounters, []);
        const updEncs = [...currentEncs, newEnc];
        saveJSON(KEYS.encounters, updEncs);
        setEncounters(updEncs);
        existingEncMap.add(key);
        encCreated++;
      }

      return {
        persons: newRecords.length,
        sightings: seedSights.length,
        encounters: encCreated,
      };
    } catch (err) {
      console.error("autoSeedFromJSON error:", err);
      return { persons: 0, sightings: 0, encounters: 0 };
    } finally {
      setSeeding(false);
    }
  }, [hospitals]);

  // ── Value ──

  const value = useMemo<DataContextValue>(
    () => ({
      missingPersons,
      sightings,
      hospitalPatients,
      encounters,
      hospitals,
      searchByCedula,
      getPatientEncounters,
      getHospitalEncounters,
      getLinkedPatients,
      findPatientByCedula,
      upsertPatient,
      deletePatient,
      createEncounter,
      deleteEncounter,
      registerPatientWithEncounter,
      seedHospitalEncountersFromSightings,
      autoSeedFromJSON,
      seeding,
      reload,
    }),
    [
      missingPersons, sightings, hospitalPatients, encounters, hospitals,
      searchByCedula, getPatientEncounters, getHospitalEncounters, getLinkedPatients,
      findPatientByCedula, upsertPatient, deletePatient,
      createEncounter, deleteEncounter, registerPatientWithEncounter,
      seedHospitalEncountersFromSightings, autoSeedFromJSON, seeding, reload,
    ],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

// ─── Hook ────────────────────────────────────────────────────────

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData debe usarse dentro de un <DataProvider>");
  return ctx;
}

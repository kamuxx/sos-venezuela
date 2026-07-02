import { useState, useMemo, useCallback, useEffect } from "react";
import { Link, useSearchParams } from "react-router";
import type { Route } from "./+types/hospital-registro";
import locationsData from "@/data/venezuela-locations.json";
import { HeroSection } from "@/components/HeroSection";
import { useData } from "@/context/DataContext";
import type { PatientEncounter, Hospital } from "@/context/DataContext";
import BodyPartSelector from "@/components/BodyPartSelector";
import { usePatientLookup } from "@/hooks/usePatientLookup";

// ─── Tipos ───────────────────────────────────────────────────────

type RegistrationSource = "quick" | "care_center";
type ModalView = "search" | "register";

interface FormData {
  firstName: string;
  lastName: string;
  cedula: string;
  phone: string;
  address: string;
  state: string;
  municipality: string;
  source: RegistrationSource;
  conditions: string[];
  injuredParts: string[];
}

// ─── Catálogo de condiciones ─────────────────────────────────────

interface ConditionGroup {
  category: string;
  icon: string;
  options: string[];
}

const CONDITION_GROUPS: ConditionGroup[] = [
  {
    category: "Estado físico",
    icon: "monitor_heart",
    options: ["Sin lesiones", "Lesiones menores", "Lesiones mayores", "Fatal"],
  },
  {
    category: "Tipo de lesión",
    icon: "bandage",
    options: [
      "Fractura", "Quemadura", "Herida cortante", "Contusión",
      "Hematoma", "Esguince", "Traumatismo", "Hemorragia", "Otro",
    ],
  },
  {
    category: "Requiere",
    icon: "clinical_notes",
    options: [
      "Hospitalización", "Cirugía", "Observación", "Ambulatorio", "Traslado",
    ],
  },
];

// ─── Helpers ─────────────────────────────────────────────────────

function normalizeCedula(raw: string): string {
  return raw.replace(/[^0-9]/g, "");
}

function emptyForm(): FormData {
  return {
    firstName: "", lastName: "", cedula: "", phone: "",
    address: "", state: "", municipality: "",
    source: "quick", conditions: [], injuredParts: [],
  };
}

// ─── Meta ────────────────────────────────────────────────────────

export function meta({}: Route.MetaArgs) {
  return [{ title: "Registro de Pacientes — SOSVenezuela" }];
}

// ─── Componente principal ────────────────────────────────────────

export default function HospitalRegistro() {
  const [searchParams] = useSearchParams();
  const hospitalIdParam = searchParams.get("hospitalId");

  const {
    hospitalPatients: patients,
    encounters,
    hospitals,
    searchByCedula,
    findPatientByCedula,
    getPatientEncounters,
    getHospitalEncounters,
    registerPatientWithEncounter,
    seedHospitalEncountersFromSightings,
    autoSeedFromJSON,
    seeding,
  } = useData();

  // Estado del hospital para preseleccionar filtro
  const initialFilterState = (hospitalIdParam && hospitals.length > 0)
    ? (hospitals.find((h) => h.id === hospitalIdParam)?.state ?? "")
    : "";

  const [filters, setFilters] = useState({ cedula: "", firstName: "", lastName: "", dateFrom: "", dateTo: "", state: initialFilterState, municipality: "" });
  const [modalOpen, setModalOpen] = useState(false);
  const [modalView, setModalView] = useState<ModalView>("search");
  const [form, setForm] = useState<FormData>(emptyForm);
  const [errors, setErrors] = useState<Partial<Record<string, string>>>({});
  const [seedMsg, setSeedMsg] = useState("");

  // Hospital de contexto (si viene de un hospital específico)
  const contextHospital = useMemo(
    () => (hospitalIdParam ? hospitals.find((h) => h.id === hospitalIdParam) : null) ?? null,
    [hospitalIdParam, hospitals],
  );

  // ── Auto-seed al montar si no hay datos ──
  useEffect(() => {
    const hasData = patients.length > 0 || encounters.length > 0;
    if (!hasData && !seeding) {
      autoSeedFromJSON().then((result) => {
        const total = result.persons + result.sightings + result.encounters;
        if (total > 0) {
          setSeedMsg(`✅ Datos de prueba cargados: ${result.persons} personas, ${result.sightings} avistamientos, ${result.encounters} encuentros`);
          setTimeout(() => setSeedMsg(""), 5000);
        }
      });
    }
  }, []); // solo al montar

  // ── Filtros ──
  const states = useMemo(() => {
    return (locationsData as { state: string; municipalities: string[] }[])
      .map((l) => l.state)
      .sort();
  }, []);

  const municipalities = useMemo(() => {
    if (!filters.state) return [];
    const loc = (locationsData as { state: string; municipalities: string[] }[]).find(
      (l) => l.state === filters.state,
    );
    return loc?.municipalities || [];
  }, [filters.state]);

  // Pacientes con su último encuentro para el listado
  interface PatientWithEncounter {
    patient: (typeof patients)[number];
    latestEncounter?: PatientEncounter;
    encounterCount: number;
    hospitalsList: string[];
  }

  const patientsWithEncounters = useMemo<PatientWithEncounter[]>(() => {
    return patients
      .map((p) => {
        const patEncs = getPatientEncounters(p.cedula);
        // Si estamos viendo un hospital específico, solo interesan sus encuentros
        const relevantEncs = contextHospital
          ? patEncs.filter((e) => e.hospitalId === contextHospital.id)
          : patEncs;
        const sorted = [...relevantEncs].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        );
        const hospitalNames = [
          ...new Set(
            patEncs
              .filter((e) => e.hospitalName)
              .map((e) => e.hospitalName!),
          ),
        ];
        return {
          patient: p,
          latestEncounter: sorted[0],
          encounterCount: patEncs.length,
          hospitalsList: hospitalNames,
        };
      })
      // Si hay contextHospital, solo mostrar pacientes con encuentros en ESE hospital
      .filter((pwe) => {
        if (contextHospital) {
          return pwe.latestEncounter?.hospitalId === contextHospital.id;
        }
        return true;
      })
      .filter((pwe) => {
        if (filters.state) {
          const encState = pwe.latestEncounter?.state || "";
          if (encState !== filters.state) return false;
        }
        if (filters.municipality) {
          const encMun = pwe.latestEncounter?.municipality || "";
          if (encMun !== filters.municipality) return false;
        }
        if (filters.cedula) {
          const cleanCedula = normalizeCedula(filters.cedula);
          if (!normalizeCedula(pwe.patient.cedula).includes(cleanCedula)) return false;
        }
        if (filters.firstName) {
          const q = filters.firstName.toLowerCase();
          if (!pwe.patient.firstName.toLowerCase().includes(q)) return false;
        }
        if (filters.lastName) {
          const q = filters.lastName.toLowerCase();
          if (!pwe.patient.lastName.toLowerCase().includes(q)) return false;
        }
        if (filters.dateFrom) {
          const from = new Date(filters.dateFrom);
          from.setHours(0, 0, 0, 0);
          const encDate = pwe.latestEncounter
            ? new Date(pwe.latestEncounter.createdAt)
            : new Date(pwe.patient.createdAt);
          if (encDate < from) return false;
        }
        if (filters.dateTo) {
          const to = new Date(filters.dateTo);
          to.setHours(23, 59, 59, 999);
          const encDate = pwe.latestEncounter
            ? new Date(pwe.latestEncounter.createdAt)
            : new Date(pwe.patient.createdAt);
          if (encDate > to) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.patient.createdAt).getTime() - new Date(a.patient.createdAt).getTime());
  }, [patients, encounters, filters, getPatientEncounters, contextHospital]);

  // ── Modal ──
  const closeModal = useCallback(() => {
    setModalOpen(false);
    setModalView("search");
    setForm(emptyForm());
    setErrors({});
  }, []);

  const openModal = useCallback(() => {
    setModalOpen(true);
    setModalView("search");
    setForm(emptyForm());
    setErrors({});
  }, []);

  // ── Validación ──
  const validate = (): boolean => {
    const errs: typeof errors = {};
    if (!form.firstName.trim()) errs.firstName = "Obligatorio";
    if (!form.lastName.trim()) errs.lastName = "Obligatorio";
    if (!form.cedula.trim()) errs.cedula = "Obligatorio";
    else if (normalizeCedula(form.cedula).length < 6) errs.cedula = "Cédula inválida";
    if (form.source === "care_center") {
      if (!form.state) errs.state = "Selecciona un estado";
      if (!form.municipality) errs.municipality = "Selecciona un municipio";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // ── Guardar: crea paciente + encuentro ──
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    registerPatientWithEncounter(
      {
        firstName: form.firstName,
        lastName: form.lastName,
        cedula: form.cedula,
        phone: form.phone,
        address: form.address,
      },
      {
        source: form.source,
        conditions: form.conditions,
        injuredParts: form.injuredParts,
        state: form.state,
        municipality: form.municipality,
        hospitalId: contextHospital?.id,
        hospitalName: contextHospital?.name,
        notes: "",
      },
    );

    closeModal();
  };

  // ── Seed ──
  const handleSeed = useCallback(() => {
    if (seeding) return;
    autoSeedFromJSON().then((result) => {
      const total = result.persons + result.sightings + result.encounters;
      setSeedMsg(`✅ ${result.encounters} encuentros (${result.persons} personas, ${result.sightings} avistamientos)`);
      setTimeout(() => setSeedMsg(""), 5000);
    });
  }, [autoSeedFromJSON, seeding]);

  // ── Toggle condición ──
  const toggleCondition = (value: string) => {
    setForm((prev) => ({
      ...prev,
      conditions: prev.conditions.includes(value)
        ? prev.conditions.filter((c) => c !== value)
        : [...prev.conditions, value],
    }));
  };

  // ── Stats según contexto ──
  const hospitalPatientCount = contextHospital
    ? patients.filter((p) => {
        const encs = getPatientEncounters(p.cedula);
        return encs.some((e) => e.hospitalId === contextHospital.id);
      }).length
    : patients.length;

  const hospitalEncounterCount = contextHospital
    ? getHospitalEncounters(contextHospital.id).length
    : encounters.length;

  // ── Hero title ──
  const heroTitle = contextHospital
    ? `Pacientes — ${contextHospital.name}`
    : "Registro de Pacientes";

  const hayFiltrosActivos = !!(filters.cedula || filters.firstName || filters.lastName || filters.dateFrom || filters.dateTo);

  return (
    <>
      <HeroSection
        variant="minimal"
        title={heroTitle}
        description={
          contextHospital
            ? `Pacientes atendidos en ${contextHospital.name}, ${contextHospital.state}`
            : "Registro único por cédula con historial de encuentros multi-hospital."
        }
        backLink={
          contextHospital
            ? { to: `/hospitales/${contextHospital.id}`, label: "Volver al centro" }
            : { to: "/hospitales", label: "Volver a Hospitales" }
        }
        stats={[
          { value: hospitalPatientCount, label: "pacientes en este centro" },
          { value: patientsWithEncounters.length, label: "en filtro actual" },
          { value: hospitalEncounterCount, label: "encuentros en este centro" },
        ]}
      />

      <section className="py-12 px-4 bg-surface min-h-screen">
        <div className="container mx-auto max-w-5xl">
          {/* ═══ Barra superior ═══ */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 className="text-heading-md font-heading font-bold text-on-surface">
                Pacientes registrados
              </h2>
              <p className="text-body-sm text-on-surface-variant mt-0.5">
                {hospitalPatientCount} pacientes · {hospitalEncounterCount} encuentros en {contextHospital?.name || "todos los centros"}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleSeed}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-dashed border-outline/30 text-body-xs font-semibold text-on-surface-variant hover:border-primary/40 hover:text-primary transition-all"
              >
                <span className={`material-icons text-sm ${seeding ? "animate-spin" : ""}`}>
                  {seeding ? "autorenew" : "science"}
                </span>
                {seeding ? "Sembrando…" : "Sembrar datos"}
              </button>
              <button
                onClick={openModal}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-on-primary text-label-md font-semibold hover:brightness-110 transition-all shadow-sm"
              >
                <span className="material-icons text-lg">person_add</span>
                Registrar paciente
              </button>
            </div>
          </div>

          {seedMsg && (
            <div className="mb-4 p-3 rounded-lg bg-success/10 border border-success/20 text-body-sm text-success text-center">
              {seedMsg}
            </div>
          )}

          {/* ═══ Filtros ═══ */}
          <div className="mb-6 rounded-xl bg-surface-container-low border border-outline/5 overflow-hidden">
            {/* ── Fila 1: Datos de la persona ── */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-px bg-outline/10">
              <div className="flex flex-col gap-1 p-3 bg-surface-container-low">
                <label className="text-body-xs text-on-surface-variant font-semibold">Cédula</label>
                <input
                  type="text"
                  value={filters.cedula}
                  onChange={(e) => setFilters({ ...filters, cedula: e.target.value })}
                  placeholder="V-12345678…"
                  className="px-3 py-2 rounded-lg border border-outline/20 bg-surface text-body-sm text-on-surface focus:outline-2 focus:outline-primary"
                />
              </div>
              <div className="flex flex-col gap-1 p-3 bg-surface-container-low">
                <label className="text-body-xs text-on-surface-variant font-semibold">Nombre</label>
                <input
                  type="text"
                  value={filters.firstName}
                  onChange={(e) => setFilters({ ...filters, firstName: e.target.value })}
                  placeholder="Nombre…"
                  className="px-3 py-2 rounded-lg border border-outline/20 bg-surface text-body-sm text-on-surface focus:outline-2 focus:outline-primary"
                />
              </div>
              <div className="flex flex-col gap-1 p-3 bg-surface-container-low">
                <label className="text-body-xs text-on-surface-variant font-semibold">Apellido</label>
                <input
                  type="text"
                  value={filters.lastName}
                  onChange={(e) => setFilters({ ...filters, lastName: e.target.value })}
                  placeholder="Apellido…"
                  className="px-3 py-2 rounded-lg border border-outline/20 bg-surface text-body-sm text-on-surface focus:outline-2 focus:outline-primary"
                />
              </div>
              <div className="flex flex-col gap-1 justify-end p-3 bg-surface-container-low">
                {(filters.cedula || filters.firstName || filters.lastName || filters.dateFrom || filters.dateTo || filters.state || filters.municipality) ? (
                  <button
                    onClick={() => setFilters({ cedula: "", firstName: "", lastName: "", dateFrom: "", dateTo: "", state: initialFilterState, municipality: "" })}
                    className="w-full px-3 py-2 rounded-lg text-body-xs font-semibold text-on-surface-variant border border-outline/20 bg-surface hover:text-error hover:border-error/30 transition-all flex items-center justify-center gap-1.5"
                  >
                    <span className="material-icons text-sm">clear_all</span>
                    Limpiar
                  </button>
                ) : (
                  <div className="w-full px-3 py-2 rounded-lg text-body-xs text-on-surface-variant/40 border border-dashed border-outline/10 flex items-center justify-center gap-1.5">
                    <span className="material-icons text-sm">search</span>
                    Filtrar pacientes
                  </div>
                )}
              </div>
            </div>

            {/* ── Divisor sutil ── */}
            <div className="h-px bg-outline/10 mx-3" />

            {/* ── Fila 2: Contexto del encuentro ── */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-px bg-outline/10">
              <div className="flex flex-col gap-1 p-3 bg-surface-container-low">
                <label className="text-body-xs text-on-surface-variant font-semibold">Fecha desde</label>
                <input
                  type="date"
                  value={filters.dateFrom}
                  onChange={(e) => setFilters({ ...filters, dateFrom: e.target.value })}
                  className="px-3 py-2 rounded-lg border border-outline/20 bg-surface text-body-sm text-on-surface focus:outline-2 focus:outline-primary"
                />
              </div>
              <div className="flex flex-col gap-1 p-3 bg-surface-container-low">
                <label className="text-body-xs text-on-surface-variant font-semibold">Fecha hasta</label>
                <input
                  type="date"
                  value={filters.dateTo}
                  onChange={(e) => setFilters({ ...filters, dateTo: e.target.value })}
                  className="px-3 py-2 rounded-lg border border-outline/20 bg-surface text-body-sm text-on-surface focus:outline-2 focus:outline-primary"
                />
              </div>
              <div className="flex flex-col gap-1 p-3 bg-surface-container-low">
                <label className="text-body-xs text-on-surface-variant font-semibold">Estado</label>
                <select
                  value={filters.state}
                  onChange={(e) => setFilters({ ...filters, state: e.target.value, municipality: "" })}
                  className="px-3 py-2 rounded-lg border border-outline/20 bg-surface text-body-sm text-on-surface focus:outline-2 focus:outline-primary"
                >
                  <option value="">Todos</option>
                  {states.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1 p-3 bg-surface-container-low">
                <label className="text-body-xs text-on-surface-variant font-semibold">Municipio</label>
                <select
                  value={filters.municipality}
                  onChange={(e) => setFilters({ ...filters, municipality: e.target.value })}
                  disabled={!filters.state}
                  className="px-3 py-2 rounded-lg border border-outline/20 bg-surface text-body-sm text-on-surface focus:outline-2 focus:outline-primary disabled:opacity-50"
                >
                  <option value="">{filters.state ? "Todos" : "—"}</option>
                  {municipalities.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* ═══ Lista principal ═══ */}
          {patientsWithEncounters.length === 0 ? (
            <div className="text-center py-16">
              <span className="material-icons text-6xl text-on-surface-variant/30 mb-4">
                {patients.length === 0 ? "person_add" : "person_search"}
              </span>
              <h3 className="text-heading-sm font-heading font-semibold text-on-surface mb-2">
                {patients.length === 0
                  ? "No hay pacientes registrados"
                  : hayFiltrosActivos
                  ? "Sin resultados para estos filtros"
                  : "Sin resultados"}
              </h3>
              <p className="text-body-md text-on-surface-variant">
                {patients.length === 0
                  ? 'Usa "Registrar paciente" para agregar el primero.'
                  : hayFiltrosActivos
                  ? "Ningún paciente coincide con los criterios de búsqueda. Probá con otros valores o limpiá los filtros."
                  : "Prueba con otros filtros."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {patientsWithEncounters.map((pwe) => (
                <PatientCard
                  key={pwe.patient.id}
                  patient={pwe.patient}
                  latestEncounter={pwe.latestEncounter}
                  encounterCount={pwe.encounterCount}
                  hospitalsList={pwe.hospitalsList}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════
           MODAL
           ═══════════════════════════════════════════════════════════ */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-4 pb-4 sm:pt-8 sm:pb-8 overflow-y-auto bg-black/40 backdrop-blur-sm">
          <div className="relative bg-surface rounded-2xl shadow-xl w-full max-w-3xl mx-4 max-h-[95vh] overflow-y-auto">
            {/* Header */}
            <div className="sticky top-0 bg-surface z-10 flex items-center justify-between px-6 pt-5 pb-3 border-b border-outline/10 rounded-t-2xl">
              <div className="flex items-center gap-3">
                <span className="material-icons text-primary">person_add</span>
                <h2 className="text-heading-sm font-heading font-bold text-on-surface">
                  {modalView === "search" ? "Buscar paciente" : "Registrar nuevo paciente"}
                </h2>
              </div>
              <button
                onClick={closeModal}
                className="p-1.5 rounded-full hover:bg-surface-container-high transition-colors"
              >
                <span className="material-icons text-on-surface-variant">close</span>
              </button>
            </div>

            <div className="px-6 py-4">
              {modalView === "search" ? (
                <SearchView
                  searchByCedula={searchByCedula}
                  findPatientByCedula={findPatientByCedula}
                  getPatientEncounters={getPatientEncounters}
                  hospitals={hospitals}
                  onSelect={() => closeModal()}
                  onRegisterNew={() => setModalView("register")}
                  contextHospital={contextHospital}
                />
              ) : (
                <RegisterForm
                  form={form}
                  onChange={setForm}
                  errors={errors}
                  onSubmit={handleSubmit}
                  onCancel={() => setModalView("search")}
                  toggleCondition={toggleCondition}
                  contextHospital={contextHospital}
                  searchByCedula={searchByCedula}
                  findPatientByCedula={findPatientByCedula}
                />
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// ══════════════════════════════════════════════════════════════════
//  SUB-COMPONENTES
// ══════════════════════════════════════════════════════════════════

// ─── PatientCard ─────────────────────────────────────────────────

function PatientCard({
  patient: p,
  latestEncounter,
  encounterCount,
  hospitalsList,
}: {
  patient: { id: string; firstName: string; lastName: string; cedula: string; phone: string };
  latestEncounter?: PatientEncounter;
  encounterCount: number;
  hospitalsList: string[];
}) {
  return (
    <div className="bg-surface rounded-xl shadow-sm border border-outline/5 p-5 transition-all hover:shadow-md">
      <div className="flex items-start gap-3 mb-3">
        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
          <span className="material-icons text-primary text-xl">person</span>
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-body-md font-semibold text-on-surface truncate">
            {p.firstName} {p.lastName}
          </h3>
          <p className="text-body-xs text-on-surface-variant">{p.cedula}</p>
        </div>
        {encounterCount > 0 && (
          <span className="px-2 py-0.5 rounded-full bg-primary/5 border border-primary/15 text-primary text-[10px] font-semibold whitespace-nowrap">
            {encounterCount} encuentro{encounterCount !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      <div className="space-y-1 text-body-xs text-on-surface-variant/70">
        {p.phone && (
          <p className="flex items-center gap-1">
            <span className="material-icons text-xs">phone</span>
            {p.phone}
          </p>
        )}
        {latestEncounter?.state && (
          <p className="flex items-center gap-1">
            <span className="material-icons text-xs">location_on</span>
            {latestEncounter.state}
            {latestEncounter.municipality ? ` · ${latestEncounter.municipality}` : ""}
          </p>
        )}
        {latestEncounter && (
          <p className="flex items-center gap-1">
            <span className="material-icons text-xs">event_note</span>
            {new Date(latestEncounter.createdAt).toLocaleDateString("es-ES", {
              day: "numeric", month: "short", year: "numeric",
            })}
          </p>
        )}
      </div>

      {/* Hospitales donde ha sido atendido */}
      {hospitalsList.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {hospitalsList.map((h) => (
            <span
              key={h}
              className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-primary/5 border border-primary/15 text-primary text-[10px] font-medium"
            >
              <span className="material-icons text-[10px]">local_hospital</span>
              {h.length > 20 ? h.slice(0, 20) + "…" : h}
            </span>
          ))}
        </div>
      )}

      {/* Condiciones del último encuentro */}
      {latestEncounter && latestEncounter.conditions.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-2">
          {latestEncounter.conditions.map((c) => (
            <span
              key={c}
              className="px-2 py-0.5 rounded-full bg-error/5 border border-error/15 text-error text-[10px] font-medium"
            >
              {c}
            </span>
          ))}
        </div>
      )}

      {/* Source */}
      {latestEncounter && (
        <div className="mt-2">
          <span
            className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
              latestEncounter.source === "care_center"
                ? "bg-primary/5 text-primary border-primary/15"
                : "bg-surface-container-high text-on-surface-variant border-outline/15"
            }`}
          >
            <span className="material-icons text-[10px]">
              {latestEncounter.source === "care_center" ? "local_hospital" : "bolt"}
            </span>
            {latestEncounter.source === "care_center"
              ? "Centro de atención"
              : "Registro rápido"}
          </span>
        </div>
      )}
    </div>
  );
}

// ─── SearchView ──────────────────────────────────────────────────

function SearchView({
  searchByCedula,
  findPatientByCedula,
  getPatientEncounters,
  hospitals,
  onSelect,
  onRegisterNew,
  contextHospital,
}: {
  searchByCedula: (cedula: string) => import("@/context/DataContext").SearchResult | null;
  findPatientByCedula: (cedula: string) => import("@/context/DataContext").PatientRecord | undefined;
  getPatientEncounters: (cedula: string) => PatientEncounter[];
  hospitals: Hospital[];
  onSelect: () => void;
  onRegisterNew: () => void;
  contextHospital: Hospital | null;
}) {
  const [q, setQ] = useState("");

  // ── Búsqueda en pacientes ──
  const patientMatch = useMemo(() => {
    if (!q.trim()) return null;
    return findPatientByCedula(q);
  }, [q, findPatientByCedula]);

  // ── Encuentros del paciente ──
  const patientEncounters = useMemo(() => {
    if (!patientMatch) return [];
    return getPatientEncounters(patientMatch.cedula).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }, [patientMatch, getPatientEncounters]);

  // ── Referencias cruzadas (personas desaparecidas, avistamientos) ──
  const crossResult = useMemo(() => {
    if (!q.trim()) return null;
    const hasDigits = (q.match(/\d/g) || []).length >= 4;
    if (!hasDigits) return null;
    return searchByCedula(q);
  }, [q, searchByCedula]);

  // Filtrar crossResult para no repetir lo que ya está como paciente
  const crossWithoutPatient = crossResult?.matches.filter(
    (m) => m.source !== "hospital" && m.source !== "encounter",
  ) ?? [];

  return (
    <div className="space-y-4">
      {/* Buscador */}
      <div>
        <label className="text-body-xs text-on-surface-variant font-semibold">Buscar por cédula</label>
        <input
          type="text"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Cédula…"
          className="w-full px-3 py-2 rounded-lg border border-outline/20 bg-surface text-body-sm text-on-surface focus:outline-2 focus:outline-primary"
          autoFocus
        />
      </div>

      {/* ═══ Paciente encontrado + sus encuentros ═══ */}
      {patientMatch && (
        <div className="rounded-xl border border-primary/20 bg-primary/[0.02] p-4">
          <h4 className="text-label-sm font-semibold text-on-surface flex items-center gap-1.5 mb-2">
            <span className="material-icons text-primary text-lg">person</span>
            {patientMatch.firstName} {patientMatch.lastName}
          </h4>
          <p className="text-body-xs text-on-surface-variant flex items-center gap-1 mb-2">
            <span className="material-icons text-xs">badge</span>
            {patientMatch.cedula}
          </p>

          {patientEncounters.length > 0 ? (
            <div className="space-y-2">
              <p className="text-body-xs text-on-surface-variant/60 font-semibold">
                Historial de encuentros ({patientEncounters.length}):
              </p>
              {patientEncounters.map((enc) => {
                const hospital = enc.hospitalId
                  ? hospitals.find((h) => h.id === enc.hospitalId)
                  : null;
                return (
                  <div
                    key={enc.id}
                    className="flex items-start gap-2 p-2 rounded-lg bg-surface border border-outline/5"
                  >
                    <span className="material-icons text-sm text-primary/50 mt-0.5">
                      {enc.source === "care_center" ? "local_hospital" : "bolt"}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-body-xs font-semibold text-on-surface">
                        {hospital?.name || enc.hospitalName || "Registro rápido"}
                        {enc.state ? ` — ${enc.state}` : ""}
                      </p>
                      {enc.conditions.length > 0 && (
                        <p className="text-body-xs text-on-surface-variant/60">
                          {enc.conditions.join(" · ")}
                        </p>
                      )}
                      <p className="text-body-xs text-on-surface-variant/40">
                        {new Date(enc.createdAt).toLocaleDateString("es-ES", {
                          day: "numeric", month: "short", year: "numeric",
                        })}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-2 rounded-lg bg-surface-container-low/50 text-body-xs text-on-surface-variant/60">
              Sin encuentros registrados
            </div>
          )}

          <div className="mt-3 pt-3 border-t border-primary/10 flex gap-2">
            <button
              onClick={onRegisterNew}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary text-on-primary text-body-xs font-semibold hover:brightness-110 transition-all"
            >
              <span className="material-icons text-sm">add</span>
              Nuevo encuentro
            </button>
            <button
              onClick={onSelect}
              className="px-3 py-1.5 rounded-lg border border-outline/20 text-body-xs font-semibold text-on-surface-variant hover:bg-surface-container-high transition-all"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}

      {/* ═══ Referencias cruzadas ═══ */}
      {!patientMatch && crossWithoutPatient.length > 0 && (
        <div className="rounded-xl border border-tertiary/20 bg-tertiary/[0.02] p-4">
          <h4 className="text-label-sm font-semibold text-on-surface flex items-center gap-1.5 mb-3">
            <span className="material-icons text-tertiary text-lg">manage_search</span>
            Encontrado en reportes de personas
          </h4>
          <div className="space-y-2">
            {crossWithoutPatient.map((m, idx) => (
              <div
                key={`${m.source}-${m.originalId}-${idx}`}
                className="flex items-start gap-3 p-3 rounded-lg bg-surface border border-outline/5"
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    m.source === "missing"
                      ? "bg-error/10"
                      : "bg-warning/10"
                  }`}
                >
                  <span
                    className={`material-icons text-base ${
                      m.source === "missing" ? "text-error" : "text-warning"
                    }`}
                  >
                    {m.source === "missing" ? "person_off" : "visibility"}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-body-sm font-semibold text-on-surface truncate">
                    {m.fullName}
                  </p>
                  <p className="text-body-xs text-on-surface-variant">{m.cedula}</p>
                  <p className="text-body-xs text-on-surface-variant/60 mt-0.5 flex items-center gap-1">
                    <span className="material-icons text-[10px]">info</span>
                    {m.matchOrigin}
                  </p>
                  {m.hospitalName && (
                    <p className="text-body-xs text-primary/70 mt-0.5 flex items-center gap-1">
                      <span className="material-icons text-[10px]">local_hospital</span>
                      {m.hospitalName}
                    </p>
                  )}
                </div>
                <Link
                  to={
                    m.source === "missing"
                      ? `/personas/${m.originalId}`
                      : `/avistamiento/${m.originalId}`
                  }
                  className="flex-shrink-0 p-1 rounded-lg hover:bg-surface-container-high transition-colors"
                >
                  <span className="material-icons text-on-surface-variant/30 text-lg">
                    open_in_new
                  </span>
                </Link>
              </div>
            ))}
          </div>
          <div className="mt-3 pt-3 border-t border-tertiary/10">
            <button
              onClick={onRegisterNew}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-on-primary text-label-sm font-semibold hover:brightness-110 transition-all shadow-sm"
            >
              <span className="material-icons text-sm">person_add</span>
              {contextHospital
                ? `Registrar en ${contextHospital.name}`
                : "Registrar como paciente"}
            </button>
          </div>
        </div>
      )}

      {/* ═══ Sin resultados ═══ */}
      {!patientMatch && crossWithoutPatient.length === 0 && (
        <div className="text-center py-10">
          <span className="material-icons text-5xl text-on-surface-variant/30 mb-3">
            person_search
          </span>
          <h3 className="text-body-md font-semibold text-on-surface mb-1">
            {q ? "Paciente no encontrado" : "Busca un paciente"}
          </h3>
          <p className="text-body-sm text-on-surface-variant mb-4">
            {q
              ? "No hay pacientes con esa cédula en el registro."
              : "Ingresa una cédula para buscar."}
          </p>
          <button
            onClick={onRegisterNew}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-primary text-on-primary text-label-md font-semibold hover:brightness-110 transition-all shadow-sm"
          >
            <span className="material-icons text-sm">person_add</span>
            Registrar nuevo paciente
          </button>
        </div>
      )}
    </div>
  );
}

// ─── RegisterForm ────────────────────────────────────────────────

function RegisterForm({
  form,
  onChange,
  errors,
  onSubmit,
  onCancel,
  toggleCondition,
  contextHospital,
  searchByCedula,
  findPatientByCedula,
}: {
  form: FormData;
  onChange: (f: FormData) => void;
  errors: Partial<Record<string, string>>;
  onSubmit: (e: React.FormEvent) => void;
  onCancel: () => void;
  toggleCondition: (v: string) => void;
  contextHospital: Hospital | null;
  searchByCedula: (cedula: string) => import("@/context/DataContext").SearchResult | null;
  findPatientByCedula: (cedula: string) => import("@/context/DataContext").PatientRecord | undefined;
}) {
  const formMunicipalities = useMemo(() => {
    if (!form.state) return [];
    const loc = (locationsData as { state: string; municipalities: string[] }[]).find(
      (l) => l.state === form.state,
    );
    return loc?.municipalities || [];
  }, [form.state]);

  const update = (patch: Partial<FormData>) => onChange({ ...form, ...patch });

  // ── Búsqueda por cédula (auto-fill desde otras fuentes) ──
  const { lookup: lookupPatient, autoFill } = usePatientLookup({
    searchByCedula,
    findPatientByCedula,
  });

  // Auto-fill al escribir la cédula (con debounce implícito de 300ms)
  useEffect(() => {
    if (form.cedula.length < 6) return;
    const timer = setTimeout(() => {
      lookupPatient(form.cedula);
    }, 300);
    return () => clearTimeout(timer);
  }, [form.cedula, lookupPatient]);

  // Aplicar auto-fill cuando se encuentra un paciente
  useEffect(() => {
    if (!autoFill) return;
    if (!form.firstName && !form.lastName) {
      update({
        firstName: autoFill.firstName,
        lastName: autoFill.lastName,
      });
    }
  }, [autoFill]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {/* ═══ Contexto del hospital ═══ */}
      {contextHospital && (
        <div className="rounded-xl bg-primary/5 border border-primary/15 p-4 flex items-center gap-3">
          <span className="material-icons text-primary text-xl">local_hospital</span>
          <div>
            <p className="text-body-sm font-semibold text-on-surface">
              Registrando en: {contextHospital.name}
            </p>
            <p className="text-body-xs text-on-surface-variant">
              {contextHospital.state} · {contextHospital.municipality}
            </p>
          </div>
        </div>
      )}

      {/* ═══ Source selector ═══ */}
      <div>
        <label className="block text-body-xs text-on-surface-variant font-semibold mb-2">
          Origen del registro <span className="text-tertiary">*</span>
        </label>
        <div className="flex gap-3">
          {[
            { value: "quick" as const, icon: "bolt", label: "Registro rápido", desc: "Sin vínculo a un centro" },
            { value: "care_center" as const, icon: "local_hospital", label: "Centro de atención", desc: "Asociado a un centro médico" },
          ].map((opt) => (
            <label
              key={opt.value}
              className={`flex-1 flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                form.source === opt.value
                  ? "border-primary bg-primary/[0.03]"
                  : "border-outline/15 bg-surface hover:border-outline/30"
              }`}
            >
              <input
                type="radio"
                name="source"
                value={opt.value}
                checked={form.source === opt.value}
                onChange={() => update({ source: opt.value, conditions: [] })}
                className="mt-1 accent-primary"
              />
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="material-icons text-primary text-lg">{opt.icon}</span>
                  <span className="text-label-md font-semibold text-on-surface">{opt.label}</span>
                </div>
                <p className="text-body-xs text-on-surface-variant/60 mt-0.5">{opt.desc}</p>
              </div>
            </label>
          ))}
        </div>
      </div>

      {/* ═══ Condiciones (solo care_center) ═══ */}
      {form.source === "care_center" && (
        <div className="bg-surface-container-low/50 rounded-xl p-4 border border-outline/10">
          <div className="flex items-center gap-1.5 mb-3">
            <span className="material-icons text-primary text-lg">stethoscope</span>
            <h3 className="text-label-md font-semibold text-on-surface">Condiciones del paciente</h3>
            {form.conditions.length > 0 && (
              <span className="ml-auto text-body-xs text-on-surface-variant/50">
                {form.conditions.length} seleccionada{form.conditions.length !== 1 ? "s" : ""}
              </span>
            )}
          </div>

          <div className="space-y-4">
            {CONDITION_GROUPS.map((group) => (
              <div key={group.category}>
                <p className="text-body-xs text-on-surface-variant/70 font-semibold mb-2 flex items-center gap-1">
                  <span className="material-icons text-xs">{group.icon}</span>
                  {group.category}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {group.options.map((opt) => {
                    const selected = form.conditions.includes(opt);
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => toggleCondition(opt)}
                        className={`px-3 py-1.5 rounded-full border text-body-xs font-medium transition-all ${
                          selected
                            ? "bg-primary text-on-primary border-primary shadow-sm"
                            : "bg-surface text-on-surface-variant border-outline/20 hover:border-primary/40 hover:text-primary"
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {form.conditions.length > 0 && (
            <div className="mt-3 pt-3 border-t border-outline/10">
              <p className="text-body-xs text-on-surface-variant/60 mb-1.5">Condiciones seleccionadas:</p>
              <div className="flex flex-wrap gap-1">
                {form.conditions.map((c) => (
                  <span
                    key={c}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-error/5 border border-error/15 text-error text-[10px] font-medium"
                  >
                    {c}
                    <button
                      type="button"
                      onClick={() => toggleCondition(c)}
                      className="hover:text-error/70"
                    >
                      <span className="material-icons text-[10px]">close</span>
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* ═══ Partes del cuerpo (BodyPartSelector) ═══ */}
          {form.conditions.length > 0 && !form.conditions.includes("Sin lesiones") && (
            <div className="mt-4 pt-4 border-t border-outline/10">
              <p className="text-body-xs text-on-surface-variant font-semibold mb-2">
                Partes del cuerpo afectadas
                <span className="font-normal text-on-surface-variant/60 ml-1">(opcional — selecciona las zonas)</span>
              </p>
              <BodyPartSelector
                value={form.injuredParts}
                onChange={(parts) => update({ injuredParts: parts })}
              />
            </div>
          )}
        </div>
      )}

      {/* ═══ Datos personales ═══ */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Field label="Nombres" error={errors.firstName} required>
          <input
            type="text"
            value={form.firstName}
            onChange={(e) => update({ firstName: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-outline/20 bg-surface text-body-sm text-on-surface focus:outline-2 focus:outline-primary"
            placeholder="Nombres"
          />
        </Field>
        <Field label="Apellidos" error={errors.lastName} required>
          <input
            type="text"
            value={form.lastName}
            onChange={(e) => update({ lastName: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-outline/20 bg-surface text-body-sm text-on-surface focus:outline-2 focus:outline-primary"
            placeholder="Apellidos"
          />
        </Field>
        <Field label="Cédula" error={errors.cedula} required>
          <input
            type="text"
            value={form.cedula}
            onChange={(e) => update({ cedula: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-outline/20 bg-surface text-body-sm text-on-surface focus:outline-2 focus:outline-primary"
            placeholder="V-12345678"
          />
        </Field>
        <Field label="Teléfono">
          <input
            type="text"
            value={form.phone}
            onChange={(e) => update({ phone: e.target.value })}
            className="w-full px-3 py-2 rounded-lg border border-outline/20 bg-surface text-body-sm text-on-surface focus:outline-2 focus:outline-primary"
            placeholder="0412-1234567"
          />
        </Field>
        <Field label="Estado" error={errors.state} required={form.source === "care_center"}>
          <select
            value={form.state}
            onChange={(e) => update({ state: e.target.value, municipality: "" })}
            className="w-full px-3 py-2 rounded-lg border border-outline/20 bg-surface text-body-sm text-on-surface focus:outline-2 focus:outline-primary"
          >
            <option value="">Seleccionar…</option>
            {(locationsData as { state: string; municipalities: string[] }[]).map((l) => (
              <option key={l.state} value={l.state}>{l.state}</option>
            ))}
          </select>
        </Field>
        <Field label="Municipio" error={errors.municipality} required={form.source === "care_center"}>
          <select
            value={form.municipality}
            onChange={(e) => update({ municipality: e.target.value })}
            disabled={!form.state}
            className="w-full px-3 py-2 rounded-lg border border-outline/20 bg-surface text-body-sm text-on-surface focus:outline-2 focus:outline-primary disabled:opacity-50"
          >
            <option value="">{form.state ? "Seleccionar…" : "Primero elige estado"}</option>
            {formMunicipalities.map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </Field>
        <div className="sm:col-span-2 lg:col-span-3">
          <Field label="Dirección">
            <input
              type="text"
              value={form.address}
              onChange={(e) => update({ address: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-outline/20 bg-surface text-body-sm text-on-surface focus:outline-2 focus:outline-primary"
              placeholder="Dirección de residencia"
            />
          </Field>
        </div>
      </div>

      {/* ═══ Acciones ═══ */}
      <div className="flex gap-3 pt-2 border-t border-outline/10">
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-lg bg-primary text-on-primary text-label-md font-semibold hover:brightness-110 transition-all shadow-sm"
        >
          <span className="material-icons text-sm">save</span>
          {contextHospital
            ? `Registrar en ${contextHospital.name}`
            : form.source === "care_center"
              ? "Guardar con condiciones"
              : "Guardar paciente"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2.5 rounded-lg border border-outline/20 text-on-surface-variant text-label-md font-semibold hover:bg-surface-container-high transition-all"
        >
          ← Volver a búsqueda
        </button>
      </div>
    </form>
  );
}

// ─── Field wrapper ───────────────────────────────────────────────

function Field({
  label,
  error,
  required,
  children,
}: {
  label: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-body-xs text-on-surface-variant font-semibold mb-1">
        {label}
        {required && <span className="text-tertiary ml-0.5">*</span>}
        {error && <span className="text-error ml-1">· {error}</span>}
      </label>
      {children}
    </div>
  );
}

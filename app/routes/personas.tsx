import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router";
import type { Route } from "./+types/personas";
import { MissingPersonForm } from "@/components/MissingPersonForm";
import locationsData from "@/data/venezuela-locations.json";
import { useData } from "@/context/DataContext";

// ─── Tipos ────────────────────────────────────────────────────────────────────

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
  lastKnownLocation: string;
  distinguishingMarks: string;
  email: string;
  contact: string;
  latitude?: string;
  longitude?: string;
  createdAt: string;
  status: string;
}

interface SightingReport {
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

const ITEMS_PER_PAGE = 9;

// Estados de Venezuela para filtro
const VENEZUELAN_STATES = [
  "Distrito Capital", "Miranda", "Carabobo", "Zulia", "Lara", "Aragua",
  "Bolívar", "Anzoátegui", "Sucre", "Monagas", "Falcón", "Táchira",
  "Mérida", "Trujillo", "Cojedes", "Guárico", "Portuguesa", "Yaracuy",
  "Barinas", "Apure", "Amazonas", "Delta Amacuro", "Nueva Esparta", "Vargas",
];

// ─── Meta ─────────────────────────────────────────────────────────────────────

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Personas — SOSVenezuela" },
    { name: "description", content: "Lista de personas reportadas como desaparecidas y avistamientos." },
  ];
}

// ─── Componente principal ─────────────────────────────────────────────────────

export default function Personas() {
  const { seedHospitalEncountersFromSightings } = useData();
  const [searchReports, setSearchReports] = useState<MissingReport[]>([]);
  const [sightingReports, setSightingReports] = useState<SightingReport[]>([]);
  const [activeTab, setActiveTab] = useState<"search" | "sighting">("search");
  const [showModal, setShowModal] = useState(false);
  const [seedMsg, setSeedMsg] = useState("");

  // ── Filtros ──
  const [filters, setFilters] = useState({ status: "", condition: "", state: "", municipality: "", dateFrom: "", dateTo: "" });
  const [page, setPage] = useState(1);

  const loadData = () => {
    try {
      const s = JSON.parse(localStorage.getItem("sv_search_reports") || "[]") as MissingReport[];
      const v = JSON.parse(localStorage.getItem("sv_sighting_reports") || "[]") as SightingReport[];
      setSearchReports(s.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
      setSightingReports(v.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    } catch {}
  };

  useEffect(() => { loadData(); }, []);
  useEffect(() => { setPage(1); }, [filters, activeTab]);

  const handleModalClose = () => { setShowModal(false); loadData(); };

  // ── Sembrar datos de prueba ──
  const seedData = async () => {
    try {
      // Leer existentes
      const existing: MissingReport[] = JSON.parse(localStorage.getItem("sv_search_reports") || "[]");
      const existingSights: SightingReport[] = JSON.parse(localStorage.getItem("sv_sighting_reports") || "[]");

      // Cargar seed desde JSON
      const res = await fetch("/seed.json");
      const data: MissingReport[] = await res.json();
      const withIds = data.map((r, i) => ({
        ...r,
        id: `seed-${String(i + 1).padStart(3, "0")}`,
        createdAt: r.createdAt || new Date(Date.now() - i * 3600000).toISOString(),
        status: r.status || "active",
        photoBase64: "",
        photoIsRecent: true,
      }));

      // Fusionar: solo agregar los que no existen por cédula
      const existingCedulas = new Set(existing.map((r) => r.cedula?.replace(/[^0-9]/g, "")));
      const newRecords = withIds.filter((r) => !existingCedulas.has(r.cedula?.replace(/[^0-9]/g, "")));
      const merged = [...existing, ...newRecords];
      localStorage.setItem("sv_search_reports", JSON.stringify(merged));

      // Avistamientos: solo agregar los que no existen por id
      const existingSightIds = new Set(existingSights.map((s) => s.id));
      const allSights: SightingReport[] = [
        ...existingSights,
        { id: "sight-001", cedula: "V-16301291", personDescription: "Avistado en centro de salud, consciente", latitude: "10.4783", longitude: "-66.5361", physicalState: "uninjured", transferredTo: "Hospital Central de Maracay", notes: "Parece estar bien", createdAt: new Date().toISOString(), status: "pending_review" },
        { id: "sight-002", cedula: "V-87654321", personDescription: "Vista en emergencia, estable", latitude: "10.0731", longitude: "-69.3229", physicalState: "minor", transferredTo: "Hospital Central de Maracay", notes: "Recibió atención médica", createdAt: new Date(Date.now() - 7200000).toISOString(), status: "pending_review" },
        { id: "sight-003", cedula: "V-55443322", personDescription: "Encontrado con fractura", latitude: "10.1823", longitude: "-68.0033", physicalState: "major", transferredTo: "Hospital Metropolitano de Valencia", notes: "Fractura de brazo derecho", createdAt: new Date(Date.now() - 14400000).toISOString(), status: "pending_review" },
        { id: "sight-004", cedula: "V-19876543", personDescription: "Avistada en la Plaza Bolívar de Guarenas, consciente y en buen estado", latitude: "10.4732", longitude: "-66.6120", physicalState: "uninjured", transferredTo: "Ambulatorio Dr. Rafael Rangel", notes: "La vieron caminando cerca del mercado municipal", createdAt: new Date(Date.now() - 3600000).toISOString(), status: "pending_review" },
        { id: "sight-005", cedula: "V-12349876", personDescription: "Encontrado en la Av Principal de Guatire, con golpes visibles", latitude: "10.4745", longitude: "-66.5375", physicalState: "minor", transferredTo: "CDI Guatire", notes: "Presenta hematomas en el brazo izquierdo", createdAt: new Date(Date.now() - 1800000).toISOString(), status: "pending_review" },
        { id: "sight-006", cedula: "V-21436587", personDescription: "Vista en el sector El Lago de Guatire, desorientada pero sin lesiones", latitude: "10.4685", longitude: "-66.5355", physicalState: "uninjured", transferredTo: "Hospital General de Guatire", notes: "Fue asistida por vecinos del sector", createdAt: new Date(Date.now() - 600000).toISOString(), status: "pending_review" },
        { id: "sight-007", cedula: "V-19283746", personDescription: "Localizado en la Urb. La Trinidad de Guarenas, con lesiones en las piernas", latitude: "10.4715", longitude: "-66.6110", physicalState: "major", transferredTo: "Hospital Dr. Domingo Luciani", notes: "Posible fractura de tobillo, fue trasladado en ambulancia", createdAt: new Date(Date.now() - 300000).toISOString(), status: "pending_review" },
        { id: "sight-008", cedula: "V-33445566", personDescription: "Paciente con crisis hipertensiva", latitude: "10.4852", longitude: "-66.9025", physicalState: "minor", transferredTo: "Hospital Universitario de Caracas", notes: "Se encuentra estable", createdAt: new Date(Date.now() - 4800000).toISOString(), status: "pending_review" },
        { id: "sight-009", cedula: "V-77889900", personDescription: "Mujer desorientada en la calle", latitude: "10.5012", longitude: "-66.9147", physicalState: "uninjured", transferredTo: "Hospital Pérez de León", notes: "No recuerda su dirección", createdAt: new Date(Date.now() - 9600000).toISOString(), status: "pending_review" },
        { id: "sight-010", cedula: "V-11223344", personDescription: "Varón con herida en la cabeza", latitude: "10.6012", longitude: "-71.6544", physicalState: "major", transferredTo: "Hospital Universitario de Maracaibo", notes: "Trauma craneal leve, en observación", createdAt: new Date(Date.now() - 3600000).toISOString(), status: "pending_review" },
        { id: "sight-011", cedula: "V-55667788", personDescription: "Menor de edad sin acompañante", latitude: "10.5698", longitude: "-71.7384", physicalState: "uninjured", transferredTo: "Hospital de Especialidades Pediátricas", notes: "Entregado a protección del menor", createdAt: new Date(Date.now() - 2800000).toISOString(), status: "pending_review" },
        { id: "sight-012", cedula: "V-99001122", personDescription: "Adulto mayor deshidratado", latitude: "10.0689", longitude: "-69.3028", physicalState: "minor", transferredTo: "Hospital Central Universitario Dr. Antonio María Pineda", notes: "Requiere hidratación IV", createdAt: new Date(Date.now() - 7000000).toISOString(), status: "pending_review" },
        { id: "sight-013", cedula: "V-44332211", personDescription: "Joven con crisis convulsiva", latitude: "8.6251", longitude: "-71.1476", physicalState: "major", transferredTo: "Hospital Central de San Cristóbal", notes: "Historial de epilepsia", createdAt: new Date(Date.now() - 5400000).toISOString(), status: "pending_review" },
        { id: "sight-014", cedula: "V-66778899", personDescription: "Paciente con dificultad respiratoria", latitude: "10.2312", longitude: "-67.6055", physicalState: "major", transferredTo: "Hospital Universitario Dr. Ángel Larralde", notes: "Diagnóstico preliminar: neumonía", createdAt: new Date(Date.now() - 3600000).toISOString(), status: "pending_review" },
      ].filter((s) => !existingSightIds.has(s.id));

      localStorage.setItem("sv_sighting_reports", JSON.stringify(allSights));

      // Sembrar encuentros de hospital desde los avistamientos
      try {
        const { created, skipped } = seedHospitalEncountersFromSightings();
        loadData();
        const added = newRecords.length;
        const addedSights = allSights.length - existingSights.length;
        setSeedMsg(`✅ ${added} desaparecidos + ${addedSights} avistamientos + ${created} encuentros clínicos (${skipped} duplicados)`);
      } catch {
        loadData();
        const added = newRecords.length;
        const addedSights = allSights.length - existingSights.length;
        setSeedMsg(`✅ ${added} desaparecidos + ${addedSights} avistamientos`);
      }
      setTimeout(() => setSeedMsg(""), 5000);
    } catch {
      setSeedMsg("❌ Error al cargar seed.json");
    }
  };

  // ── Extraer estado de la dirección ──
  const extractState = (loc: string): string => {
    const s = VENEZUELAN_STATES.find((st) => loc.toLowerCase().includes(st.toLowerCase()));
    return s || "";
  };

  // ── Filtrar y paginar ──
  const filteredSearch = useMemo(() => {
    return searchReports.filter((r) => {
      if (filters.status && r.status !== filters.status) return false;
      if (filters.state && !(r as any).locationState && !r.lastKnownLocation.toLowerCase().includes(filters.state.toLowerCase())) return false;
      if ((r as any).locationState && filters.state && (r as any).locationState !== filters.state) return false;
      if (filters.municipality && (r as any).locationMunicipality !== filters.municipality) return false;
      if (filters.dateFrom && new Date(r.createdAt) < new Date(filters.dateFrom)) return false;
      if (filters.dateTo) {
        const end = new Date(filters.dateTo);
        end.setHours(23, 59, 59);
        if (new Date(r.createdAt) > end) return false;
      }
      return true;
    });
  }, [searchReports, filters]);

  const filteredSightings = useMemo(() => {
    return sightingReports.filter((s) => {
      if (filters.condition && s.physicalState !== filters.condition) return false;
      if (filters.state && !(s.transferredTo || "").toLowerCase().includes(filters.state.toLowerCase()) && !(s.latitude && s.longitude)) return false;
      if (filters.dateFrom && new Date(s.createdAt) < new Date(filters.dateFrom)) return false;
      if (filters.dateTo) {
        const end = new Date(filters.dateTo);
        end.setHours(23, 59, 59);
        if (new Date(s.createdAt) > end) return false;
      }
      return true;
    });
  }, [sightingReports, filters]);

  // Mapa cédula → id de paciente para vincular avistamientos
  const cedulaToPatient = useMemo(() => {
    const map: Record<string, string> = {};
    for (const r of searchReports) {
      if (r.cedula) {
        const key = r.cedula.replace(/[^0-9]/g, "");
        map[key] = r.id;
      }
    }
    return map;
  }, [searchReports]);

  const currentData = activeTab === "search" ? filteredSearch : filteredSightings;
  const totalPages = Math.max(1, Math.ceil(currentData.length / ITEMS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const pageData = currentData.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  return (
    <section className="py-16 px-4 bg-surface min-h-screen">
      <div className="container mx-auto max-w-6xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <h1 className="text-heading-lg font-heading font-bold text-on-surface">Personas</h1>
            <p className="text-body-md text-on-surface-variant mt-1">
              {searchReports.length} desaparecidos · {sightingReports.length} avistamientos
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={seedData} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-dashed border-outline/30 text-body-xs font-semibold text-on-surface-variant hover:border-primary/40 hover:text-primary transition-all">
              <span className="material-icons text-sm">science</span>
              Sembrar 45 registros
            </button>
            <button onClick={() => setShowModal(true)} className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary text-on-primary text-label-md font-semibold shadow-sm hover:brightness-110 transition-all">
              <span className="material-icons text-lg">person_add</span>
              Nuevo Reporte
            </button>
          </div>
        </div>

        {seedMsg && <div className="mb-4 p-3 rounded-lg bg-success/10 border border-success/20 text-body-sm text-success text-center">{seedMsg}</div>}

        {/* Tabs */}
        <div className="flex gap-1 mb-4 bg-surface-container-high rounded-lg p-1 w-fit">
          <button onClick={() => setActiveTab("search")} className={`px-4 py-2 rounded-md text-label-md font-semibold transition-all ${activeTab === "search" ? "bg-primary text-on-primary shadow-sm" : "text-on-surface-variant hover:text-on-surface"}`}>
            <span className="material-icons align-middle text-lg mr-1">person_search</span>
            Desaparecidos ({filteredSearch.length})
          </button>
          <button onClick={() => setActiveTab("sighting")} className={`px-4 py-2 rounded-md text-label-md font-semibold transition-all ${activeTab === "sighting" ? "bg-primary text-on-primary shadow-sm" : "text-on-surface-variant hover:text-on-surface"}`}>
            <span className="material-icons align-middle text-lg mr-1">visibility</span>
            Avistamientos ({filteredSightings.length})
          </button>
        </div>

        {/* Filtros */}
        <div className="flex flex-wrap gap-3 mb-6 p-4 rounded-xl bg-surface-container-low border border-outline/5">
          {activeTab === "search" && (
            <FilterSelect label="Estado" value={filters.status} onChange={(v) => setFilters((p) => ({ ...p, status: v }))} options={[
              { value: "", label: "Todos" },
              { value: "active", label: "🔴 Desaparecido" },
              { value: "resolved", label: "✅ Resuelto" },
            ]} />
          )}
          {activeTab === "sighting" && (
            <FilterSelect label="Condición" value={filters.condition} onChange={(v) => setFilters((p) => ({ ...p, condition: v }))} options={[
              { value: "", label: "Todas" },
              { value: "uninjured", label: "🟢 Sin lesiones" },
              { value: "minor", label: "🟡 Lesiones menores" },
              { value: "major", label: "🟠 Lesiones mayores" },
              { value: "deceased", label: "⚫ Caso fatal" },
            ]} />
          )}
          <FilterSelect label="Estado" value={filters.state} onChange={(v) => setFilters((p) => ({ ...p, state: v, municipality: "" }))} options={[
            { value: "", label: "Todos los estados" },
            ...VENEZUELAN_STATES.map((s) => ({ value: s, label: s })),
          ]} />
          {filters.state && (
            <MunicipalityFilter state={filters.state} value={filters.municipality} onChange={(v) => setFilters((p) => ({ ...p, municipality: v }))} />
          )}
          <div className="flex flex-col gap-1 min-w-[150px]">
            <label className="text-body-xs text-on-surface-variant font-semibold">Desde</label>
            <input type="date" value={filters.dateFrom} onChange={(e) => setFilters((p) => ({ ...p, dateFrom: e.target.value }))} className="px-3 py-2 rounded-lg border border-outline/20 bg-surface text-body-sm text-on-surface focus:outline-2 focus:outline-primary" />
          </div>
          <div className="flex flex-col gap-1 min-w-[150px]">
            <label className="text-body-xs text-on-surface-variant font-semibold">Hasta</label>
            <input type="date" value={filters.dateTo} onChange={(e) => setFilters((p) => ({ ...p, dateTo: e.target.value }))} className="px-3 py-2 rounded-lg border border-outline/20 bg-surface text-body-sm text-on-surface focus:outline-2 focus:outline-primary" />
          </div>
          {(filters.status || filters.condition || filters.state || filters.municipality || filters.dateFrom || filters.dateTo) && (
            <button onClick={() => setFilters({ status: "", condition: "", state: "", municipality: "", dateFrom: "", dateTo: "" })} className="self-end px-3 py-1.5 rounded-lg text-body-xs font-semibold text-on-surface-variant hover:text-error transition-colors">
              ✕ Limpiar filtros
            </button>
          )}
        </div>

        {/* Lista */}
        {pageData.length === 0 ? (
          <EmptyState
            icon={activeTab === "search" ? "person_search" : "visibility"}
            title={activeTab === "search" ? "No hay reportes de desaparición" : "No hay avistamientos reportados"}
            description={searchReports.length === 0 && activeTab === "search" ? 'Usa "Sembrar 45 registros" para datos de prueba.' : "Prueba con otros filtros."}
          />
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
              {pageData.map((r) =>
                activeTab === "search" ? (
                  <MissingCard key={r.id} report={r as MissingReport} />
                ) : (
                  <SightingCard key={r.id} report={r as SightingReport} cedulaToPatient={cedulaToPatient} />
                )
              )}
            </div>

            {/* Paginación */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2">
                <PageBtn disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)}>
                  <span className="material-icons text-sm">chevron_left</span>
                </PageBtn>
                {Array.from({ length: totalPages }, (_, i) => i + 1)
                  .filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 2)
                  .map((p, idx, arr) => (
                    <span key={p} className="flex items-center">
                      {idx > 0 && arr[idx - 1] !== p - 1 && <span className="px-1 text-on-surface-variant/30">…</span>}
                      <PageBtn active={p === currentPage} onClick={() => setPage(p)}>
                        {p}
                      </PageBtn>
                    </span>
                  ))}
                <PageBtn disabled={currentPage >= totalPages} onClick={() => setPage(currentPage + 1)}>
                  <span className="material-icons text-sm">chevron_right</span>
                </PageBtn>
              </div>
            )}
          </>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-4 pb-4 sm:pt-8 sm:pb-8 overflow-y-auto bg-black/40 backdrop-blur-sm">
          <div className="relative bg-surface rounded-2xl shadow-xl w-full max-w-4xl mx-4 max-h-[95vh] overflow-y-auto">
            <div className="sticky top-0 bg-surface z-10 flex items-center justify-between px-6 pt-5 pb-3 border-b border-outline/10">
              <h2 className="text-heading-sm font-heading font-bold text-on-surface">Nuevo Reporte</h2>
              <button onClick={handleModalClose} className="p-1.5 rounded-full hover:bg-surface-container-high transition-colors" aria-label="Cerrar">
                <span className="material-icons text-on-surface-variant">close</span>
              </button>
            </div>
            <div className="px-6 py-4"><MissingPersonForm /></div>
          </div>
        </div>
      )}
    </section>
  );
}

// ─── Filtro ──────────────────────────────────────────────────────────────────

function FilterSelect({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[] }) {
  return (
    <div className="flex flex-col gap-1 min-w-[160px]">
      <label className="text-body-xs text-on-surface-variant font-semibold">{label}</label>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="px-3 py-2 rounded-lg border border-outline/20 bg-surface text-body-sm text-on-surface focus:outline-2 focus:outline-primary transition-colors">
        {options.map((o) => (<option key={o.value} value={o.value}>{o.label}</option>))}
      </select>
    </div>
  );
}

// ─── Botón de página ──────────────────────────────────────────────────────────

function PageBtn({ disabled, active, onClick, children }: { disabled?: boolean; active?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button disabled={disabled} onClick={onClick} className={`min-w-[36px] h-9 flex items-center justify-center rounded-lg text-body-sm font-semibold transition-all ${active ? "bg-primary text-on-primary shadow-sm" : disabled ? "text-on-surface-variant/30 cursor-not-allowed" : "text-on-surface hover:bg-surface-container-high"}`}>
      {children}
    </button>
  );
}

// ─── Filtro municipio dependiente ─────────────────────────────────────────────

function MunicipalityFilter({ state, value, onChange }: { state: string; value: string; onChange: (v: string) => void }) {
  const data = locationsData as { state: string; municipalities: string[] }[];
  const muns = useMemo(() => data.find((d) => d.state === state)?.municipalities || [], [state]);
  return (
    <div className="flex flex-col gap-1 min-w-[160px]">
      <label className="text-body-xs text-on-surface-variant font-semibold">Municipio</label>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="px-3 py-2 rounded-lg border border-outline/20 bg-surface text-body-sm text-on-surface focus:outline-2 focus:outline-primary transition-colors">
        <option value="">Todos los municipios</option>
        {muns.map((m) => (<option key={m} value={m}>{m}</option>))}
      </select>
    </div>
  );
}

// ─── EmptyState ───────────────────────────────────────────────────────────────

function EmptyState({ icon, title, description }: { icon: string; title: string; description: string }) {
  return (
    <div className="text-center py-20">
      <span className="material-icons text-6xl text-on-surface-variant/30 mb-4">{icon}</span>
      <p className="text-heading-sm font-heading font-semibold text-on-surface mb-2">{title}</p>
      <p className="text-body-md text-on-surface-variant">{description}</p>
    </div>
  );
}

// ─── MissingCard ──────────────────────────────────────────────────────────────

function MissingCard({ report }: { report: MissingReport }) {
  const date = new Date(report.createdAt).toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" });
  const fullName = [report.firstName, report.lastName].filter(Boolean).join(" ") || "Nombre no proporcionado";
  const genderLabel = report.gender === "male" ? "Masculino" : report.gender === "female" ? "Femenino" : "";
  const ageInfo = [report.age, genderLabel].filter(Boolean).join(" · ");
  return (
    <Link to={`/personas/${report.id}`} className="block bg-surface rounded-xl shadow-sm border border-outline/5 p-5 transition-all hover:shadow-md hover:border-primary/20 group">
      <div className="flex items-start gap-3 mb-3">
        <div className="w-10 h-10 rounded-full bg-error/10 flex items-center justify-center flex-shrink-0">
          <span className="material-icons text-error text-xl">person_off</span>
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-body-md font-semibold text-on-surface truncate">{fullName}</h3>
          {ageInfo && <p className="text-body-xs text-on-surface-variant">{ageInfo}</p>}
        </div>
        <span className={`text-body-xs font-medium flex items-center gap-1 whitespace-nowrap ${report.status === "resolved" ? "text-success" : "text-error"}`}>
          <span className={`w-2 h-2 rounded-full shadow-sm ${report.status === "resolved" ? "bg-success" : "bg-error animate-pulse"}`} />
          {report.status === "resolved" ? "Resuelto" : "Desaparecido"}
        </span>
      </div>
      {report.cedula && <p className="text-body-xs text-on-surface-variant/70 mb-1.5 flex items-center gap-1"><span className="material-icons text-xs">badge</span>{report.cedula}</p>}
      {report.lastKnownLocation && <p className="text-body-xs text-on-surface-variant/70 mb-1.5 flex items-start gap-1"><span className="material-icons text-xs mt-0.5">location_on</span><span className="line-clamp-2">{report.lastKnownLocation}</span></p>}
      <div className="flex items-center justify-between mt-3 pt-3 border-t border-outline/5">
        <p className="text-body-xs text-on-surface-variant/50">{date}</p>
        {report.contact && (
          <a href={report.contact.includes("@") ? `mailto:${report.contact}` : `https://wa.me/${report.contact.replace(/[^0-9]/g, "")}`} target="_blank" rel="noopener noreferrer" className="text-body-xs text-primary hover:underline flex items-center gap-0.5" onClick={(e) => e.stopPropagation()}>
            <span className="material-icons text-xs">contact_mail</span>Contactar
          </a>
        )}
      </div>
    </Link>
  );
}

// ─── SightingCard ─────────────────────────────────────────────────────────────

const STATE_LABELS: Record<string, { label: string; led: string; color: string }> = {
  uninjured: { label: "Sin lesiones", led: "bg-success", color: "text-success" },
  minor: { label: "Lesiones menores", led: "bg-tertiary", color: "text-tertiary" },
  major: { label: "Lesiones mayores", led: "bg-warning", color: "text-warning" },
  deceased: { label: "Caso fatal", led: "bg-on-surface", color: "text-on-surface-variant" },
};

function SightingCard({ report, cedulaToPatient }: { report: SightingReport; cedulaToPatient: Record<string, string> }) {
  const date = new Date(report.createdAt).toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" });
  const state = report.physicalState ? STATE_LABELS[report.physicalState] : null;
  const patientId = report.cedula ? cedulaToPatient[report.cedula.replace(/[^0-9]/g, "")] : undefined;
  const linkTo = patientId ? `/personas/${patientId}` : `/avistamiento/${report.id}`;
  return (
    <Link to={linkTo} className="block bg-surface rounded-xl shadow-sm border border-outline/5 p-5 transition-all hover:shadow-md hover:border-primary/20 group">
      <div className="flex items-start gap-3 mb-3">
        <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${state?.led === "bg-success" ? "bg-success/10" : state?.led === "bg-tertiary" ? "bg-tertiary/10" : state?.led === "bg-warning" ? "bg-warning/10" : "bg-on-surface/5"}`}>
          <span className={`material-icons text-xl ${state?.led === "bg-success" ? "text-success" : state?.led === "bg-tertiary" ? "text-tertiary" : state?.led === "bg-warning" ? "text-warning" : "text-on-surface-variant"}`}>visibility</span>
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-body-md font-semibold text-on-surface truncate">{report.personDescription?.split(",")[0] || "Avistamiento"}</h3>
          {report.cedula && <p className="text-body-xs text-on-surface-variant">{report.cedula}</p>}
        </div>
        {state && (
          <span className={`text-body-xs font-medium flex items-center gap-1 whitespace-nowrap ${state.color}`}>
            <span className={`w-2 h-2 rounded-full ${state.led} shadow-sm`} />{state.label}
          </span>
        )}
      </div>
      {report.transferredTo && <p className="text-body-xs text-on-surface-variant/70 mb-1.5 flex items-start gap-1"><span className="material-icons text-xs mt-0.5">local_hospital</span><span className="line-clamp-2">Trasladado a: {report.transferredTo}</span></p>}
      {report.notes && <p className="text-body-xs text-on-surface-variant/70 mb-1.5 flex items-start gap-1"><span className="material-icons text-xs mt-0.5">notes</span><span className="line-clamp-2">{report.notes}</span></p>}
      <div className="flex items-center justify-between mt-3 pt-3 border-t border-outline/5">
        <p className="text-body-xs text-on-surface-variant/50">{date}</p>
        <span className="text-body-xs text-on-surface-variant/50 capitalize">{report.status?.replace("_", " ")}</span>
      </div>
    </Link>
  );
}


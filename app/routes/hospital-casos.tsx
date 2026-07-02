import { useState, useEffect, useMemo } from "react";
import { Link, useParams } from "react-router";
import type { Route } from "./+types/hospital-casos";
import hospitalsData from "@/data/hospitales.json";
import { HeroSection } from "@/components/HeroSection";

// ─── Tipos ──────────────────────────────────────────────────────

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

interface SightingReport {
  id: string;
  cedula: string;
  personDescription: string;
  physicalState: string;
  transferredTo: string;
  notes: string;
  createdAt: string;
}

interface SearchReport {
  id: string;
  firstName: string;
  lastName: string;
  cedula: string;
  lastKnownLocation: string;
  status: string;
  createdAt: string;
}

interface CaseItem {
  id: string;
  type: "sighting";
  description: string;
  status: string;
  date: string;
  /** ID del reporte de persona vinculado (solo para sightings con cédula) */
  patientId?: string;
}

const STATE_MAP: Record<string, { led: string; label: string; color: string }> = {
  uninjured: { led: "bg-success", label: "Sin lesiones", color: "text-success" },
  minor: { led: "bg-tertiary", label: "Lesiones menores", color: "text-tertiary" },
  major: { led: "bg-warning", label: "Lesiones mayores", color: "text-warning" },
  deceased: { led: "bg-on-surface", label: "Caso fatal", color: "text-on-surface-variant" },
  active: { led: "bg-error animate-pulse", label: "Desaparecido", color: "text-error" },
  resolved: { led: "bg-success", label: "Resuelto", color: "text-success" },
};

export function meta({ params }: Route.MetaArgs) {
  const allHospitals = hospitalsData as Hospital[];
  const h = allHospitals.find((x) => x.id === params.id);
  return [{ title: `Casos — ${h?.name || "Centro"} — SOSVenezuela` }];
}

export default function HospitalCasos() {
  const { id } = useParams();
  const allHospitals = hospitalsData as Hospital[];
  const hospital = useMemo(() => allHospitals.find((h) => h.id === id), [id]);

  const [cases, setCases] = useState<CaseItem[]>([]);
  const [filter, setFilter] = useState<"all" | "sighting">("all");

  useEffect(() => {
    if (!hospital) return;
    const nl = hospital.name.toLowerCase();

    /** Mapa cédula → id de persona (todos los searches) */
    const cedulaToPatient: Record<string, string> = {};
    try {
      const allSearches: SearchReport[] = JSON.parse(
        localStorage.getItem("sv_search_reports") || "[]"
      );
      for (const s of allSearches) {
        if (s.cedula) {
          const key = s.cedula.replace(/[^0-9]/g, "");
          cedulaToPatient[key] = s.id;
        }
      }
    } catch {}

    const results: CaseItem[] = [];

    // Avistamientos vinculados al hospital por transferencia o notas
    try {
      const sights: SightingReport[] = JSON.parse(
        localStorage.getItem("sv_sighting_reports") || "[]"
      );
      for (const s of sights) {
        const t = (s.transferredTo || "").toLowerCase();
        const n = (s.notes || "").toLowerCase();
        if (t.includes(nl) || n.includes(nl)) {
          const cedKey = s.cedula?.replace(/[^0-9]/g, "");
          results.push({
            id: s.id,
            type: "sighting",
            description: s.personDescription || "Avistamiento",
            status: s.physicalState || "active",
            date: s.createdAt,
            patientId: cedKey ? cedulaToPatient[cedKey] : undefined,
          });
        }
      }
    } catch {}

    results.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    setCases(results);
  }, [hospital]);

  // ─── Early return: hospital no encontrado ──────────────
  if (!hospital) {
    return (
      <section className="py-20 px-4 bg-surface min-h-screen">
        <div className="container mx-auto max-w-lg text-center">
          <span className="material-icons text-6xl text-on-surface-variant/30 mb-4">
            local_hospital
          </span>
          <h1 className="text-heading-md font-heading font-bold text-on-surface mb-2">
            Centro no encontrado
          </h1>
          <p className="text-body-md text-on-surface-variant mb-6">
            El centro médico que buscas no está registrado.
          </p>
          <Link
            to="/hospitales"
            className="inline-flex items-center gap-1 text-primary hover:underline text-body-md font-semibold"
          >
            <span className="material-icons">arrow_back</span> Volver a Hospitales
          </Link>
        </div>
      </section>
    );
  }

  // ─── Filtrado ──────────────────────────────────────────
  const filtered = useMemo(
    () => (filter === "all" ? cases : cases.filter((c) => c.type === filter)),
    [cases, filter]
  );

  const avistamientos = cases.filter((c) => c.type === "sighting").length;

  return (
    <>
      {/* ═══ HERO ═══ */}
      <HeroSection
        variant="minimal"
        title={`Casos — ${hospital.name}`}
        description={`Casos vinculados a este centro médico en ${hospital.state}`}
        backLink={{ to: `/hospitales/${hospital.id}`, label: "Volver al centro" }}
        location={`${hospital.state} · ${hospital.municipality}`}
        stats={[
          { value: cases.length, label: "casos totales" },
          { value: avistamientos, label: "avistamientos" },
        ]}
      />

      {/* ═══ LISTADO ═══ */}
      <section className="py-12 px-4 bg-surface min-h-screen">
        <div className="container mx-auto max-w-4xl">
          {/* Encabezado + filtros */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
            <div>
              <h2 className="text-heading-md font-heading font-bold text-on-surface">
                Todos los casos
              </h2>
              <p className="text-body-sm text-on-surface-variant mt-0.5">
                {filtered.length} de {cases.length} casos
              </p>
            </div>

            <div className="flex gap-2">
              {(
                [
                  { key: "all" as const, label: `Todos (${cases.length})` },
                  { key: "sighting" as const, label: `Avistamientos (${avistamientos})` },
                ]
              ).map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setFilter(f.key)}
                  className={`px-4 py-2 rounded-lg text-body-sm font-semibold transition-all ${
                    filter === f.key
                      ? "bg-primary text-on-primary shadow-sm"
                      : "bg-surface-container-high text-on-surface-variant hover:bg-surface-container-highest"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Lista */}
          {filtered.length === 0 ? (
            <div className="text-center py-20">
              <span className="material-icons text-6xl text-on-surface-variant/30 mb-4">
                {filter === "all" ? "person_off" : "visibility_off"}
              </span>
              <h3 className="text-heading-sm font-heading font-semibold text-on-surface mb-2">
                No hay casos
              </h3>
              <p className="text-body-md text-on-surface-variant">
                {filter === "all"
                  ? "No hay casos vinculados a este centro."
                  : "No hay avistamientos vinculados a este centro."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filtered.map((c) => {
                const st = STATE_MAP[c.status] || STATE_MAP.active;
                const href = c.patientId
                  ? `/personas/${c.patientId}`
                  : `/avistamiento/${c.id}`;

                return (
                  <Link
                    key={`${c.type}-${c.id}`}
                    to={href}
                    className="block bg-white rounded-xl shadow-sm border border-outline/5 p-5 transition-all hover:shadow-md hover:border-primary/20 group"
                  >
                    <div className="flex items-start gap-4">
                      {/* Icono de tipo */}
                      <div
                        className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 bg-success/10`}
                      >
                        <span
                          className={`material-icons text-2xl text-success`}
                        >
                          visibility
                        </span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-body-md font-semibold text-on-surface truncate group-hover:text-primary transition-colors">
                            {c.description}
                          </p>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold border whitespace-nowrap bg-success/5 text-success border-success/15">
                            Avistamiento
                          </span>
                        </div>

                        <div className="flex items-center gap-2 mt-2">
                          <span className={`w-2 h-2 rounded-full ${st.led} shadow-sm`} />
                          <span className="text-body-xs text-on-surface-variant/70">
                            {st.label}
                          </span>
                          <span className="text-body-xs text-on-surface-variant/30">·</span>
                          <span className="text-body-xs text-on-surface-variant/50">
                            {new Date(c.date).toLocaleDateString("es-ES", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                          </span>
                        </div>

                        {/* Detalles adicionales */}
                        {c.type === "sighting" && c.status !== "deceased" && (
                          <div className="flex items-center gap-1.5 mt-2 text-body-xs text-primary/70">
                            <span className="material-icons text-xs">location_on</span>
                            {hospital.municipality}, {hospital.state}
                          </div>
                        )}
                      </div>

                      <span className="material-icons text-lg text-on-surface-variant/20 group-hover:text-primary transition-colors flex-shrink-0 mt-2">
                        chevron_right
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}

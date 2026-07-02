import { useState, useEffect } from "react";
import { useParams, Link } from "react-router";
import type { Route } from "./+types/sighting-detail";

// ─── Tipos ──────────────────────────────────────────────────────

interface SightingReport {
  id: string;
  cedula: string;
  personDescription: string;
  latitude: string;
  longitude: string;
  physicalState: string;
  transferredTo: string;
  notes: string;
  locationState?: string;
  locationMunicipality?: string;
  createdAt: string;
  status: string;
}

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
  distinguishingMarks: string;
  lastKnownLocation: string;
  photoBase64?: string;
  createdAt: string;
  status: string;
}

// ─── Constantes ─────────────────────────────────────────────────

const STATE_LABELS: Record<string, { label: string; led: string; color: string; desc: string }> = {
  uninjured: { label: "Sin lesiones", led: "bg-success", color: "text-success", desc: "La persona se encuentra sana e ilesa, sin signos de violencia física." },
  minor: { label: "Lesiones menores", led: "bg-tertiary", color: "text-tertiary", desc: "Heridas leves, cortes superficiales o contusiones. La persona está consciente y estable." },
  major: { label: "Lesiones mayores", led: "bg-warning", color: "text-warning", desc: "Traumatismos, fracturas o heridas de gravedad. Requiere atención médica urgente." },
  deceased: { label: "Caso fatal", led: "bg-on-surface", color: "text-on-surface-variant", desc: "La persona fue encontrada sin vida." },
};

const PHYSICAL_STATE_ICONS: Record<string, string> = {
  uninjured: "favorite",
  minor: "bandage",
  major: "local_hospital",
  deceased: "heart_broken",
};

// ─── Helpers ────────────────────────────────────────────────────

function extractInjuries(notes: string, description: string): string[] {
  const combined = `${notes} ${description}`.toLowerCase();
  const keywords = [
    "fractura", "herida", "corte", "contusión", "hematoma", "quemadura",
    "sangrado", "golpe", "traumatismo", "luxación", "esguince", "amputación",
    "hemorragia", "inflamación", "laceración", "punción", "costilla",
    "cráneo", "columna", "pelvis", "femur", "tibia", "brazo", "pierna",
    "cabeza", "cuello", "tórax", "abdomen", "espalda", "mano", "pie",
  ];
  return keywords.filter((k) => combined.includes(k));
}

// ─── Meta ───────────────────────────────────────────────────────

export function meta({}: Route.MetaArgs) {
  return [{ title: "Ficha clínica — SOSVenezuela" }];
}

// ─── Componente principal ───────────────────────────────────────

export default function SightingDetail() {
  const { id } = useParams();
  const [report, setReport] = useState<SightingReport | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [patient, setPatient] = useState<MissingReport | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("sv_sighting_reports");
      if (!raw) { setNotFound(true); return; }
      const list: SightingReport[] = JSON.parse(raw);
      const found = list.find((r) => r.id === id);
      if (!found) { setNotFound(true); return; }
      setReport(found);

      // Buscar reporte de desaparición vinculado por cédula
      if (found.cedula) {
        const num = found.cedula.replace(/[^0-9]/g, "");
        const sRaw = localStorage.getItem("sv_search_reports");
        if (sRaw) {
          const sList: MissingReport[] = JSON.parse(sRaw);
          const match = sList.find((r: any) => r.cedula?.replace(/[^0-9]/g, "") === num);
          if (match) setPatient(match);
        }
      }
    } catch { setNotFound(true); }
  }, [id]);

  // ─── Loading / Error ──────────────────────────────────────
  if (notFound) {
    return (
      <section className="py-20 px-4 bg-surface min-h-screen">
        <div className="container mx-auto max-w-lg text-center">
          <span className="material-icons text-6xl text-on-surface-variant/30 mb-4">visibility_off</span>
          <h1 className="text-heading-md font-heading font-bold text-on-surface mb-2">Registro no encontrado</h1>
          <p className="text-body-md text-on-surface-variant mb-6">Este registro clínico no existe o fue eliminado.</p>
          <Link to="/personas" className="inline-flex items-center gap-1 text-primary hover:underline text-body-md font-semibold">
            <span className="material-icons">arrow_back</span> Volver a Personas
          </Link>
        </div>
      </section>
    );
  }

  if (!report) return (
    <section className="py-20 px-4 bg-surface min-h-screen flex items-center justify-center">
      <span className="material-icons text-4xl text-on-surface-variant animate-spin">autorenew</span>
    </section>
  );

  // ─── Computed ─────────────────────────────────────────────
  const date = new Date(report.createdAt).toLocaleDateString("es-ES", {
    day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit",
  });

  const state = report.physicalState ? STATE_LABELS[report.physicalState] : null;
  const stateIcon = report.physicalState ? PHYSICAL_STATE_ICONS[report.physicalState] : "visibility";
  const mapSrc = report.latitude && report.longitude
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${+report.longitude - 0.003},${+report.latitude - 0.003},${+report.longitude + 0.003},${+report.latitude + 0.003}&layer=mapnik&marker=${report.latitude},${report.longitude}`
    : null;

  const patientName = patient
    ? [patient.firstName, patient.lastName].filter(Boolean).join(" ") || "Nombre no disponible"
    : null;

  // Extraer posibles lesiones del texto
  const foundInjuries = extractInjuries(report.notes || "", report.personDescription || "");

  return (
    <section className="py-12 px-4 bg-surface min-h-screen">
      <div className="container mx-auto max-w-4xl">
        {/* ═══ Breadcrumb ═══ */}
        <nav className="mb-6">
          <Link to="/personas" className="inline-flex items-center gap-1 text-body-sm text-primary hover:underline">
            <span className="material-icons text-sm">arrow_back</span> Volver a Personas
          </Link>
        </nav>

        {/* ═══ Banner: Paciente identificado ═══ */}
        {patient && patientName && (
          <div className="mb-6 bg-gradient-to-r from-primary/5 to-transparent border border-primary/10 rounded-xl p-4">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <span className="material-icons text-primary text-2xl">person</span>
                </div>
                <div>
                  <p className="text-body-xs text-on-surface-variant/60">Paciente identificado</p>
                  <p className="text-heading-sm font-heading font-bold text-on-surface">{patientName}</p>
                  {patient.cedula && (
                    <p className="text-body-xs text-on-surface-variant/50">C.I. {patient.cedula}</p>
                  )}
                </div>
              </div>
              <Link
                to={`/personas/${patient.id}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-primary text-on-primary text-label-md font-semibold hover:bg-primary/90 transition-all shadow-sm"
              >
                <span className="material-icons text-sm">clinical_notes</span>
                Ver historia clínica completa
              </Link>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* ═══ COLUMNA PRINCIPAL ═══ */}
          <div className="lg:col-span-2 space-y-6">
            {/* ── Estado físico ── */}
            <div className="bg-surface rounded-xl shadow-sm border border-outline/5 p-6">
              <div className="flex items-start gap-4">
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center flex-shrink-0 ${
                  state?.led === "bg-success" ? "bg-success/10" :
                  state?.led === "bg-tertiary" ? "bg-tertiary/10" :
                  state?.led === "bg-warning" ? "bg-warning/10" : "bg-on-surface/5"
                }`}>
                  <span className={`material-icons text-3xl ${
                    state?.led === "bg-success" ? "text-success" :
                    state?.led === "bg-tertiary" ? "text-tertiary" :
                    state?.led === "bg-warning" ? "text-warning" : "text-on-surface-variant"
                  }`}>{stateIcon}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 flex-wrap mb-1">
                    <h1 className="text-heading-md font-heading font-bold text-on-surface">
                      {patientName || report.personDescription?.split(",")[0] || "Registro clínico"}
                    </h1>
                    {state && (
                      <span className={`px-3 py-1 rounded-full border text-body-xs font-semibold flex items-center gap-1.5 whitespace-nowrap ${state.color} ${
                        state.led === "bg-success" ? "border-success/20 bg-success/10" :
                        state.led === "bg-tertiary" ? "border-tertiary/20 bg-tertiary/10" :
                        state.led === "bg-warning" ? "border-warning/20 bg-warning/10" :
                        "border-on-surface/15 bg-on-surface/5"
                      }`}>
                        <span className={`w-2 h-2 rounded-full ${state.led} shadow-sm`} />
                        {state.label}
                      </span>
                    )}
                  </div>
                  <p className="text-body-sm text-on-surface-variant">Reportado el {date}</p>
                </div>
              </div>
            </div>

            {/* ── Lesiones y evaluación clínica ── */}
            <div className="bg-surface rounded-xl shadow-sm border border-outline/5 p-6">
              <h2 className="text-label-md font-semibold text-on-surface mb-4 flex items-center gap-1.5">
                <span className="material-icons text-primary text-lg">stethoscope</span>
                Evaluación clínica
              </h2>

              {/* Estado físico con descripción */}
              <div className="flex items-start gap-3 p-4 rounded-lg bg-surface-container-low mb-4">
                <span className={`material-icons text-2xl flex-shrink-0 mt-0.5 ${
                  state?.color || "text-on-surface-variant"
                }`}>{stateIcon}</span>
                <div>
                  <p className="text-body-sm font-semibold text-on-surface">
                    {state?.label || "Estado no especificado"}
                  </p>
                  <p className="text-body-sm text-on-surface-variant/70 mt-0.5 leading-relaxed">
                    {state?.desc || "No hay información sobre el estado físico de la persona."}
                  </p>
                </div>
              </div>

              {/* Lesiones detectadas en el texto */}
              {foundInjuries.length > 0 && (
                <div>
                  <p className="text-body-xs font-semibold text-on-surface-variant/60 uppercase tracking-wider mb-2">
                    Posibles lesiones mencionadas
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {foundInjuries.map((inj) => (
                      <span key={inj} className="px-2.5 py-1 rounded-full bg-error/5 border border-error/15 text-error text-body-xs font-medium">
                        {inj}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* ── Descripción de la persona ── */}
            {report.personDescription && (
              <div className="bg-surface rounded-xl shadow-sm border border-outline/5 p-6">
                <h2 className="text-label-md font-semibold text-on-surface mb-3 flex items-center gap-1.5">
                  <span className="material-icons text-primary text-lg">info</span>
                  Descripción al momento del hallazgo
                </h2>
                <p className="text-body-md text-on-surface leading-relaxed whitespace-pre-wrap">
                  {report.personDescription}
                </p>
              </div>
            )}

            {/* ── Mapa ── */}
            {mapSrc && (
              <div className="bg-surface rounded-xl shadow-sm border border-outline/5 p-6">
                <h2 className="text-label-md font-semibold text-on-surface mb-3 flex items-center gap-1.5">
                  <span className="material-icons text-primary text-lg">location_on</span>
                  Ubicación del hallazgo
                </h2>
                <div className="rounded-lg overflow-hidden border border-outline/10">
                  <iframe title="Mapa" src={mapSrc} width="100%" height="250" className="block" loading="lazy" referrerPolicy="no-referrer" />
                </div>
                <p className="text-body-xs text-on-surface-variant/50 mt-2">
                  Coordenadas: {report.latitude}, {report.longitude}
                </p>
              </div>
            )}
          </div>

          {/* ═══ SIDEBAR ═══ */}
          <div className="space-y-6">
            {/* ── Datos del paciente ── */}
            {patient ? (
              <div className="bg-surface rounded-xl shadow-sm border border-outline/5 p-5">
                <h2 className="text-label-md font-semibold text-on-surface mb-3 flex items-center gap-1.5">
                  <span className="material-icons text-primary text-lg">badge</span>
                  Datos del paciente
                </h2>
                <div className="space-y-2">
                  {patient.cedula && (
                    <DataRow icon="badge" label="Cédula" value={patient.cedula} />
                  )}
                  {patient.age && (
                    <DataRow icon="cake" label="Edad" value={patient.age} />
                  )}
                  {patient.gender && (
                    <DataRow icon="wc" label="Sexo" value={patient.gender === "male" ? "Masculino" : patient.gender === "female" ? "Femenino" : "No especificado"} />
                  )}
                  {patient.height && (
                    <DataRow icon="straighten" label="Altura" value={patient.height} />
                  )}
                  {patient.build && (
                    <DataRow icon="fitness_center" label="Complexión" value={patient.build} />
                  )}
                  {patient.skinColor && (
                    <DataRow icon="palette" label="Color de piel" value={patient.skinColor} />
                  )}
                  {patient.distinguishingMarks && (
                    <DataRow icon="trip" label="Señas particulares" value={patient.distinguishingMarks} />
                  )}
                </div>
                <Link to={`/personas/${patient.id}`} className="mt-3 inline-flex items-center gap-1 text-body-xs text-primary hover:underline">
                  <span className="material-icons text-sm">open_in_new</span>
                  Ver historia clínica completa
                </Link>
              </div>
            ) : report.cedula ? (
              <div className="bg-surface rounded-xl shadow-sm border border-outline/5 p-5">
                <h2 className="text-label-md font-semibold text-on-surface mb-3 flex items-center gap-1.5">
                  <span className="material-icons text-primary text-lg">badge</span>
                  Cédula registrada
                </h2>
                <p className="text-body-sm font-medium text-on-surface">{report.cedula}</p>
                <p className="text-body-xs text-on-surface-variant/50 mt-1">
                  No hay reporte de desaparición vinculado a esta cédula.
                </p>
              </div>
            ) : null}

            {/* ── Traslado ── */}
            {report.transferredTo && (
              <div className="bg-surface rounded-xl shadow-sm border border-outline/5 p-5">
                <h2 className="text-label-md font-semibold text-on-surface mb-3 flex items-center gap-1.5">
                  <span className="material-icons text-primary text-lg">local_hospital</span>
                  Trasladado a
                </h2>
                <p className="text-body-sm text-on-surface font-medium">{report.transferredTo}</p>
              </div>
            )}

            {/* ── Notas adicionales ── */}
            {report.notes && (
              <div className="bg-surface rounded-xl shadow-sm border border-outline/5 p-5">
                <h2 className="text-label-md font-semibold text-on-surface mb-3 flex items-center gap-1.5">
                  <span className="material-icons text-primary text-lg">notes</span>
                  Notas del reporte
                </h2>
                <p className="text-body-sm text-on-surface whitespace-pre-wrap">{report.notes}</p>
              </div>
            )}

            {/* ── Ubicación administrativa ── */}
            {(report.locationState || report.locationMunicipality) && (
              <div className="bg-surface rounded-xl shadow-sm border border-outline/5 p-5">
                <h2 className="text-label-md font-semibold text-on-surface mb-3 flex items-center gap-1.5">
                  <span className="material-icons text-primary text-lg">map</span>
                  Ubicación
                </h2>
                <p className="text-body-sm text-on-surface">
                  {[report.locationState, report.locationMunicipality].filter(Boolean).join(" · ")}
                </p>
              </div>
            )}

            {/* ── Info del reporte ── */}
            <div className="bg-surface rounded-xl shadow-sm border border-outline/5 p-5">
              <h2 className="text-label-md font-semibold text-on-surface mb-3 flex items-center gap-1.5">
                <span className="material-icons text-primary text-lg">description</span>
                Información del reporte
              </h2>
              <div className="space-y-2 text-body-xs text-on-surface-variant/70">
                <p>ID: <span className="font-mono text-on-surface/50 text-[10px]">{report.id}</span></p>
                <p>Estado: <span className="text-on-surface font-semibold capitalize">{report.status?.replace("_", " ")}</span></p>
                <p>Fecha del reporte: {date}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Sub-componente ─────────────────────────────────────────────

function DataRow({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2">
      <span className="material-icons text-base text-on-surface-variant/40 mt-0.5">{icon}</span>
      <div>
        <p className="text-body-xs text-on-surface-variant/60">{label}</p>
        <p className="text-body-sm font-medium text-on-surface">{value}</p>
      </div>
    </div>
  );
}

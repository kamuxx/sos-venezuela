import { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router";
import type { Route } from "./+types/persona-detail";
import { BodyVisualization } from "@/components/BodyVisualization";
import { QuickMarks } from "@/components/QuickMarks";
import { AddressAutocomplete, fetchAddressFromCoords } from "@/shared";
import type { AddressSuggestion } from "@/shared";
import { useData } from "@/context/DataContext";
import type { MissingReport, SightingReport } from "@/context/DataContext";
import SightingReportModal from "@/components/SightingReportModal";
import EncounterRegistrationModal from "@/components/EncounterRegistrationModal";

// ─── Tipos ────────────────────────────────────────────────────────────────────
// (imported from DataContext above)

const STATE_MAP: Record<string, { label: string; led: string; color: string; desc: string }> = {
  uninjured: { label: "Sin lesiones", led: "bg-success", color: "text-success", desc: "Sana e ilesa" },
  minor: { label: "Lesiones menores", led: "bg-tertiary", color: "text-tertiary", desc: "Heridas leves, consciente" },
  major: { label: "Lesiones mayores", led: "bg-warning", color: "text-warning", desc: "Requiere atención urgente" },
  deceased: { label: "Caso fatal", led: "bg-on-surface", color: "text-on-surface-variant", desc: "Persona fallecida" },
};

// ─── Meta ─────────────────────────────────────────────────────────────────────

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Detalle — SOSVenezuela" },
  ];
}

// ─── Componente principal ─────────────────────────────────────────────────────

export default function PersonaDetail() {
  const { id } = useParams();
  const data = useData();
  const [report, setReport] = useState<MissingReport | null>(null);
  const [sightings, setSightings] = useState<SightingReport[]>([]);
  const [notFound, setNotFound] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editData, setEditData] = useState<MissingReport | null>(null);
  const [editError, setEditError] = useState("");
  const [editGeo, setEditGeo] = useState({ loading: false, latitude: "", longitude: "", address: "", error: "" });
  const [sightingOpen, setSightingOpen] = useState(false);
  const [encounterOpen, setEncounterOpen] = useState(false);

  // ── Helpers de acción ──
  const addSighting = useCallback((sighting: SightingReport) => {
    try {
      const raw = localStorage.getItem("sv_sighting_reports");
      const list: SightingReport[] = raw ? JSON.parse(raw) : [];
      list.unshift(sighting);
      localStorage.setItem("sv_sighting_reports", JSON.stringify(list));
      setSightings((prev) => [sighting, ...prev].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    } catch { /* silencioso */ }
  }, []);

  const markResolved = useCallback(() => {
    if (!report || !id) return;
    try {
      const raw = localStorage.getItem("sv_search_reports");
      const list: MissingReport[] = raw ? JSON.parse(raw) : [];
      const idx = list.findIndex((r) => r.id === id);
      if (idx === -1) return;
      list[idx] = { ...list[idx], status: "resolved" };
      localStorage.setItem("sv_search_reports", JSON.stringify(list));
      setReport({ ...list[idx] });
    } catch { /* silencioso */ }
  }, [report, id]);

  const requestEditLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setEditGeo((prev) => ({ ...prev, error: "Geolocalización no disponible" }));
      return;
    }
    setEditGeo({ loading: true, latitude: "", longitude: "", address: "", error: "" });
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude.toFixed(6);
        const lng = pos.coords.longitude.toFixed(6);
        const addr = await fetchAddressFromCoords(lat, lng);
        setEditGeo({ loading: false, latitude: lat, longitude: lng, address: addr?.full || `${lat}, ${lng}`, error: "" });
        setEditData((prev) => prev ? { ...prev, latitude: lat, longitude: lng, lastKnownLocation: addr?.full || `${lat}, ${lng}` } : prev);
      },
      () => setEditGeo((prev) => ({ ...prev, loading: false, error: "No se pudo obtener la ubicación" })),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("sv_search_reports");
      if (!raw) { setNotFound(true); return; }
      const list: MissingReport[] = JSON.parse(raw);
      const found = list.find((r) => r.id === id);
      if (!found) { setNotFound(true); return; }
      setReport(found);

      // Buscar avistamientos vinculados por cédula (historial clínico)
      const sightsRaw = localStorage.getItem("sv_sighting_reports");
      if (sightsRaw && found.cedula) {
        const sights: SightingReport[] = JSON.parse(sightsRaw);
        const cedulaNum = found.cedula.replace(/[^0-9]/g, "");
        const matching = sights
          .filter((s) => s.cedula?.replace(/[^0-9]/g, "") === cedulaNum)
          .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        setSightings(matching);
      }
    } catch {
      // Si falla la lectura, solo notFound si no hay reporte
      setNotFound((prev) => !report && true);
    }
  }, [id]);

  if (notFound) {
    return (
      <section className="py-20 px-4 bg-surface min-h-screen">
        <div className="container mx-auto max-w-lg text-center">
          <span className="material-icons text-6xl text-on-surface-variant/30 mb-4">person_off</span>
          <h1 className="text-heading-md font-heading font-bold text-on-surface mb-2">Reporte no encontrado</h1>
          <p className="text-body-md text-on-surface-variant mb-6">El reporte que buscas no existe o fue eliminado.</p>
          <Link
            to="/personas"
            className="inline-flex items-center gap-1 text-primary hover:underline text-body-md font-semibold"
          >
            <span className="material-icons">arrow_back</span>
            Volver a Personas
          </Link>
        </div>
      </section>
    );
  }

  if (!report) {
    return (
      <section className="py-20 px-4 bg-surface min-h-screen flex items-center justify-center">
        <span className="material-icons text-4xl text-on-surface-variant animate-spin">autorenew</span>
      </section>
    );
  }

  const date = new Date(report.createdAt);
  const dateStr = date.toLocaleDateString("es-ES", {
    day: "numeric", month: "long", year: "numeric",
  });
  const timeStr = date.toLocaleTimeString("es-ES", {
    hour: "2-digit", minute: "2-digit",
  });

  const fullName = [report.firstName, report.lastName].filter(Boolean).join(" ") || "Nombre no proporcionado";
  const genderLabel = report.gender === "male" ? "Masculino" : report.gender === "female" ? "Femenino" : "No especificado";
  const isAgeRange = ["0-5","6-12","13-17","18-24","25-34","35-44","45-54","55-64","65-74","75-84","85+"].includes(report.age);

  const mapSrc = report.latitude && report.longitude
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${+report.longitude - 0.005},${+report.latitude - 0.005},${+report.longitude + 0.005},${+report.latitude + 0.005}&layer=mapnik&marker=${report.latitude},${report.longitude}`
    : null;

  return (
    <><section className="py-12 px-4 bg-surface min-h-screen">
      <div className="container mx-auto max-w-4xl">
        {/* Breadcrumb */}
        <nav className="mb-6">
          <Link
            to="/personas"
            className="inline-flex items-center gap-1 text-body-sm text-primary hover:underline"
          >
            <span className="material-icons text-sm">arrow_back</span>
            Volver a Personas
          </Link>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* ── Columna principal ── */}
          <div className="lg:col-span-2 space-y-6">
            {/* Header */}
            <div className="bg-surface rounded-xl shadow-sm border border-outline/5 p-6">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-14 h-14 rounded-full bg-error/10 flex items-center justify-center flex-shrink-0">
                  <span className="material-icons text-error text-3xl">person_off</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h1 className="text-heading-md font-heading font-bold text-on-surface break-words">
                    {fullName}
                  </h1>
                  <p className="text-body-sm text-on-surface-variant mt-0.5">
                    Reportado el {dateStr} a las {timeStr}
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-error/10 border border-error/20 text-body-xs font-semibold text-error flex items-center gap-1.5 whitespace-nowrap">
                  <span className="w-2 h-2 rounded-full bg-error shadow-sm animate-pulse" />
                  Desaparecido
                </span>
              </div>
              <div className="flex gap-2 mt-2">
                <button
                  onClick={() => { setEditData({...report}); setEditOpen(true); setEditError(""); }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-body-xs font-semibold hover:bg-primary/20 transition-colors"
                >
                  <span className="material-icons text-sm">edit</span>
                  Editar reporte
                </button>
              </div>

              {/* Datos personales */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6 pt-4 border-t border-outline/5">
                <DataField icon="badge" label="Cédula" value={report.cedula || "No registrada"} />
                <DataField icon="calendar_today" label="Edad" value={isAgeRange ? `Rango: ${report.age} años` : `${report.age} años`} />
                <DataField icon="wc" label="Género" value={genderLabel} />
                <DataField icon="badge" label="Nacionalidad" value={report.nationality === "E" ? "Extranjero" : "Venezolano"} />
                {report.height && <DataField icon="straighten" label="Altura" value={report.height} />}
                {report.build && <DataField icon="accessibility_new" label="Complexión" value={report.build} />}
                {report.skinColor && <DataField icon="palette" label="Color de piel" value={report.skinColor} />}
              </div>
            </div>

            {/* Señas particulares + BodyVisualization */}
            {report.distinguishingMarks && (
              <div className="bg-surface rounded-xl shadow-sm border border-outline/5 p-6">
                <h2 className="text-label-md font-semibold text-on-surface mb-4 flex items-center gap-1.5">
                  <span className="material-icons text-primary text-lg">visibility</span>
                  Señas particulares / Vestimenta
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <BodyVisualization
                      firstName={report.firstName}
                      lastName={report.lastName}
                      age={report.age}
                      gender={report.gender}
                      height={report.height}
                      build={report.build}
                      skinColor={report.skinColor}
                      distinguishingMarks={report.distinguishingMarks}
                    />
                  </div>
                  <div className="flex flex-col justify-center">
                    <p className="text-body-md text-on-surface leading-relaxed whitespace-pre-wrap">
                      {report.distinguishingMarks}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Última ubicación */}
            {report.lastKnownLocation && (
              <div className="bg-surface rounded-xl shadow-sm border border-outline/5 p-6">
                <h2 className="text-label-md font-semibold text-on-surface mb-3 flex items-center gap-1.5">
                  <span className="material-icons text-primary text-lg">location_on</span>
                  Última ubicación conocida
                </h2>
                <p className="text-body-md text-on-surface mb-3">{report.lastKnownLocation}</p>
                {mapSrc && (
                  <div className="rounded-lg overflow-hidden border border-outline/10">
                    <iframe
                      title="Mapa de ubicación"
                      src={mapSrc}
                      width="100%"
                      height="250"
                      className="block"
                      loading="lazy"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                )}
                <p className="text-body-xs text-on-surface-variant/50 mt-2">
                  Coordenadas: {report.latitude}, {report.longitude}
                </p>
              </div>
            )}

            {/* ═══ HISTORIAL CLÍNICO ═══ */}
            {sightings.length > 0 && (
              <div className="bg-surface rounded-xl shadow-sm border border-outline/5 p-6">
                <h2 className="text-label-md font-semibold text-on-surface mb-4 flex items-center gap-1.5">
                  <span className="material-icons text-primary text-lg">clinical_notes</span>
                  Historial clínico ({sightings.length} {sightings.length === 1 ? "registro" : "registros"})
                </h2>
                <div className="space-y-3">
                  {sightings.map((s, idx) => {
                    const st = s.physicalState ? STATE_MAP[s.physicalState] : null;
                    const sDate = new Date(s.createdAt).toLocaleDateString("es-ES", {
                      day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
                    });
                    const isLatest = idx === 0;

                    return (
                      <div
                        key={s.id}
                        className={`relative rounded-xl border p-4 transition-all hover:shadow-sm ${
                          isLatest
                            ? "border-primary/20 bg-primary/[0.02]"
                            : "border-outline/10 bg-surface-container-low/30"
                        }`}
                      >
                        {/* Timeline connector */}
                        {idx < sightings.length - 1 && (
                          <div className="absolute left-7 top-14 bottom-0 w-px bg-outline/10" />
                        )}

                        <div className="flex items-start gap-3">
                          {/* Icon */}
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                            st?.led === "bg-success" ? "bg-success/10" :
                            st?.led === "bg-tertiary" ? "bg-tertiary/10" :
                            st?.led === "bg-warning" ? "bg-warning/10" : "bg-on-surface/5"
                          }`}>
                            <span className={`material-icons text-xl ${
                              st?.led === "bg-success" ? "text-success" :
                              st?.led === "bg-tertiary" ? "text-tertiary" :
                              st?.led === "bg-warning" ? "text-warning" : "text-on-surface-variant"
                            }`}>
                              {s.physicalState === "uninjured" ? "favorite" :
                               s.physicalState === "minor" ? "bandage" :
                               s.physicalState === "major" ? "local_hospital" :
                               s.physicalState === "deceased" ? "heart_broken" : "visibility"}
                            </span>
                          </div>

                          <div className="flex-1 min-w-0">
                            {/* Header row */}
                            <div className="flex items-center justify-between gap-2 flex-wrap mb-1">
                              <div className="flex items-center gap-2">
                                {st && (
                                  <span className={`px-2 py-0.5 rounded-full border text-[10px] font-semibold flex items-center gap-1 ${st.color} ${
                                    st.led === "bg-success" ? "border-success/20 bg-success/5" :
                                    st.led === "bg-tertiary" ? "border-tertiary/20 bg-tertiary/5" :
                                    st.led === "bg-warning" ? "border-warning/20 bg-warning/5" :
                                    "border-on-surface/15 bg-on-surface/5"
                                  }`}>
                                    <span className={`w-1.5 h-1.5 rounded-full ${st.led} shadow-sm`} />
                                    {st.label}
                                  </span>
                                )}
                                {isLatest && (
                                  <span className="text-[10px] font-semibold text-primary bg-primary/5 px-2 py-0.5 rounded-full border border-primary/15">
                                    Último
                                  </span>
                                )}
                              </div>
                              <span className="text-body-xs text-on-surface-variant/50 whitespace-nowrap">{sDate}</span>
                            </div>

                            {/* Descripción */}
                            {s.personDescription && (
                              <p className="text-body-sm text-on-surface/80 leading-relaxed whitespace-pre-wrap mb-2">
                                {s.personDescription}
                              </p>
                            )}

                            {/* Detalles en fila */}
                            <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1">
                              {s.transferredTo && (
                                <span className="flex items-center gap-1 text-body-xs text-primary/70">
                                  <span className="material-icons text-xs">local_hospital</span>
                                  {s.transferredTo}
                                </span>
                              )}
                              {s.notes && (
                                <span className="flex items-center gap-1 text-body-xs text-on-surface-variant/60">
                                  <span className="material-icons text-xs">notes</span>
                                  {s.notes.length > 80 ? s.notes.slice(0, 80) + "…" : s.notes}
                                </span>
                              )}
                            </div>

                            {/* Link al detalle */}
                            <Link
                              to={`/avistamiento/${s.id}`}
                              className="inline-flex items-center gap-0.5 mt-2 text-body-xs text-on-surface-variant/50 hover:text-primary transition-colors"
                            >
                              Ver detalle del encuentro
                              <span className="material-icons text-xs">open_in_new</span>
                            </Link>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* ── Columna lateral ── */}
          <div className="space-y-6">
            {/* Contacto */}
            <div className="bg-surface rounded-xl shadow-sm border border-outline/5 p-5">
              <h2 className="text-label-md font-semibold text-on-surface mb-3 flex items-center gap-1.5">
                <span className="material-icons text-primary text-lg">contact_mail</span>
                Contacto del reportante
              </h2>
              <div className="space-y-3">
                {report.email && (
                  <a
                    href={`mailto:${report.email}`}
                    className="flex items-center gap-3 text-body-sm text-primary hover:underline group"
                  >
                    <span className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/20 transition-colors">
                      <span className="material-icons text-base text-primary">email</span>
                    </span>
                    <span className="break-all">{report.email}</span>
                  </a>
                )}
                {report.contact && (
                  <a
                    href={
                      report.contact.includes("@")
                        ? `mailto:${report.contact}`
                        : `https://wa.me/${report.contact.replace(/[^0-9]/g, "")}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 text-body-sm text-primary hover:underline group"
                  >
                    <span className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/20 transition-colors">
                      <span className="material-icons text-base text-primary">
                        {report.contact.includes("@") ? "email" : "whatsapp"}
                      </span>
                    </span>
                    <span className="break-all">{report.contact}</span>
                  </a>
                )}
              </div>
            </div>

            {/* Foto */}
            <div className="bg-surface rounded-xl shadow-sm border border-outline/5 p-5">
              <h2 className="text-label-md font-semibold text-on-surface mb-3 flex items-center gap-1.5">
                <span className="material-icons text-primary text-lg">photo_camera</span>
                Foto
              </h2>
              {report.photoBase64 ? (
                <div>
                  <img
                    src={report.photoBase64}
                    alt="Foto de la persona"
                    className="w-full aspect-square object-cover rounded-lg"
                  />
                  <p className="text-body-xs text-on-surface-variant/60 mt-2 text-center">
                    Foto {report.photoIsRecent ? "reciente" : "de archivo"}
                  </p>
                </div>
              ) : (
                <div className="text-center py-6 bg-surface-container-high/50 rounded-lg">
                  <span className="material-icons text-3xl text-on-surface-variant/30">image_not_supported</span>
                  <p className="text-body-xs text-on-surface-variant/50 mt-1">Sin foto</p>
                </div>
              )}
            </div>

            {/* Estado físico — último avistamiento */}
            {sightings.length > 0 && (() => {
              const last = sightings[0];
              const st = last.physicalState ? STATE_MAP[last.physicalState] : null;
              if (!st) return null;
              const date = new Date(last.createdAt).toLocaleDateString("es-ES", {
                day: "numeric", month: "short", year: "numeric",
              });
              return (
                <div className="bg-surface rounded-xl shadow-sm border border-outline/5 p-5">
                  <h2 className="text-label-md font-semibold text-on-surface mb-3 flex items-center gap-1.5">
                    <span className="material-icons text-primary text-lg">monitor_heart</span>
                    Último estado registrado
                  </h2>
                  <div className="flex items-center gap-3 mb-3">
                    <span className={`w-3 h-3 rounded-full ${st.led} shadow-sm`} />
                    <span className={`text-body-md font-semibold ${st.color}`}>{st.label}</span>
                  </div>
                  <p className="text-body-xs text-on-surface-variant/60">Reportado el {date}</p>
                  {last.latitude && last.longitude && (
                    <p className="text-body-xs text-on-surface-variant/60 mt-0.5">
                      Ubicación: {last.latitude}, {last.longitude}
                    </p>
                  )}
                </div>
              );
            })()}

            {/* Reporte info */}
            <div className="bg-surface rounded-xl shadow-sm border border-outline/5 p-5">
              <h2 className="text-label-md font-semibold text-on-surface mb-3 flex items-center gap-1.5">
                <span className="material-icons text-primary text-lg">info</span>
                Información del reporte
              </h2>
              <div className="space-y-2 text-body-xs text-on-surface-variant/70">
                <p>ID: <span className="font-mono text-on-surface/50 text-[10px]">{report.id}</span></p>
                <p>Estado: <span className={report.status === "resolved" ? "text-success font-semibold" : "text-warning font-semibold"}>{report.status === "resolved" ? "Resuelto" : "Activo"}</span></p>
                <p>Fecha: {dateStr}</p>
                <p>Hora: {timeStr}</p>
              </div>
            </div>

            {/* ═══ ACCIONES ═══ */}
            <div className="bg-surface rounded-xl shadow-sm border border-outline/5 p-5">
              <h2 className="text-label-md font-semibold text-on-surface mb-3 flex items-center gap-1.5">
                <span className="material-icons text-primary text-lg">bolt</span>
                Acciones
              </h2>
              <div className="space-y-2">
                <button
                  onClick={() => setSightingOpen(true)}
                  className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg bg-primary/10 text-primary text-body-sm font-semibold hover:bg-primary/20 transition-colors"
                >
                  <span className="material-icons text-lg">visibility</span>
                  Reportar avistamiento
                </button>
                <button
                  onClick={() => setEncounterOpen(true)}
                  className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg bg-tertiary/10 text-tertiary text-body-sm font-semibold hover:bg-tertiary/20 transition-colors"
                >
                  <span className="material-icons text-lg">local_hospital</span>
                  Registrar encuentro clínico
                </button>
                {report.status !== "resolved" && (
                  <button
                    onClick={() => { if (confirm("¿Marcar esta persona como encontrada/resuelta?")) markResolved(); }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg bg-success/10 text-success text-body-sm font-semibold hover:bg-success/20 transition-colors"
                  >
                    <span className="material-icons text-lg">check_circle</span>
                    Marcar como resuelto
                  </button>
                )}
                <button
                  onClick={async () => {
                    const url = window.location.href;
                    if (navigator.share) {
                      try { await navigator.share({ title: fullName, url }); } catch { /* usuario canceló */ }
                    } else {
                      try { await navigator.clipboard.writeText(url); alert("Enlace copiado al portapapeles"); } catch { /* sin permiso */ }
                    }
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg bg-surface-container-high/50 text-on-surface text-body-sm font-semibold hover:bg-surface-container-high transition-colors"
                >
                  <span className="material-icons text-lg">share</span>
                  Compartir perfil
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

      {/* ── Modal de edición ── */}
      {editOpen && editData && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-4 pb-4 sm:pt-8 sm:pb-8 overflow-y-auto bg-black/40 backdrop-blur-sm">
          <div className="relative bg-surface rounded-2xl shadow-xl w-full max-w-2xl mx-4 max-h-[95vh] overflow-y-auto">
            {/* Header */}
          <div className="sticky top-0 bg-surface z-10 flex items-center justify-between px-6 pt-5 pb-3 border-b border-outline/10">
            <h2 className="text-heading-sm font-heading font-bold text-on-surface">Editar reporte</h2>
            <button onClick={() => setEditOpen(false)} className="p-1.5 rounded-full hover:bg-surface-container-high transition-colors">
              <span className="material-icons text-on-surface-variant">close</span>
            </button>
          </div>

          <div className="px-6 py-4 space-y-5">
            {editError && (
              <div className="p-3 rounded-lg bg-error/10 border border-error/30 text-body-sm text-error">{editError}</div>
            )}

            {/* Nombres y apellidos */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <EditField label="Nombres">
                <input type="text" value={editData.firstName} onChange={(e) => setEditData({...editData, firstName: e.target.value})} className="w-full px-3 py-2 rounded-lg border border-outline/20 bg-surface text-body-md text-on-surface focus:outline-none focus:border-primary" />
              </EditField>
              <EditField label="Apellidos">
                <input type="text" value={editData.lastName} onChange={(e) => setEditData({...editData, lastName: e.target.value})} className="w-full px-3 py-2 rounded-lg border border-outline/20 bg-surface text-body-md text-on-surface focus:outline-none focus:border-primary" />
              </EditField>
            </div>

            {/* Edad */}
            <EditField label="Edad">
              <input type="text" value={editData.age} onChange={(e) => setEditData({...editData, age: e.target.value})} className="w-full px-3 py-2 rounded-lg border border-outline/20 bg-surface text-body-md text-on-surface focus:outline-none focus:border-primary" placeholder="Ej: 35 o 25-34" />
            </EditField>

            {/* Género */}
            <div>
              <p className="text-body-xs text-on-surface-variant font-semibold mb-1">Género</p>
              <div className="flex gap-2">
                {["Masculino", "Femenino"].map((g) => {
                  const val = g === "Masculino" ? "male" : "female";
                  return (
                    <Chip key={g} active={editData.gender === val} onClick={() => setEditData({...editData, gender: editData.gender === val ? "" : val})}>{g}</Chip>
                  );
                })}
              </div>
            </div>

            {/* Altura, complexión, piel */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <p className="text-body-xs text-on-surface-variant font-semibold mb-1">Altura</p>
                <div className="flex flex-wrap gap-1">
                  {["Bajo","Medio","Alto"].map((v) => (
                    <Chip key={v} active={(editData.height || "") === v} onClick={() => setEditData({...editData, height: (editData.height || "") === v ? "" : v})}>{v}</Chip>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-body-xs text-on-surface-variant font-semibold mb-1">Complexión</p>
                <div className="flex flex-wrap gap-1">
                  {["Delgado","Normal","Robusto"].map((v) => (
                    <Chip key={v} active={(editData.build || "") === v} onClick={() => setEditData({...editData, build: (editData.build || "") === v ? "" : v})}>{v}</Chip>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-body-xs text-on-surface-variant font-semibold mb-1">Piel</p>
                <div className="flex flex-wrap gap-1">
                  {["Blanca","Trigueña","Morena","Negra"].map((v) => (
                    <Chip key={v} active={(editData.skinColor || "") === v} onClick={() => setEditData({...editData, skinColor: (editData.skinColor || "") === v ? "" : v})}>{v}</Chip>
                  ))}
                </div>
              </div>
            </div>

            {/* Señas particulares */}
            <EditField label="Señas particulares / Vestimenta">
              <QuickMarks
                value={editData.distinguishingMarks}
                onChange={(v) => setEditData({...editData, distinguishingMarks: v})}
              />
              <textarea
                rows={3}
                value={editData.distinguishingMarks}
                onChange={(e) => setEditData({...editData, distinguishingMarks: e.target.value})}
                className="w-full px-3 py-2 rounded-lg border border-outline/20 bg-surface text-body-md text-on-surface focus:outline-none focus:border-primary resize-y"
                placeholder="Ej: Camisa azul, Jean, zapatos negros..."
              />
            </EditField>

            {/* Última ubicación + mapa */}
            <EditField label="Última ubicación conocida">
              <AddressAutocomplete
                value={editData.lastKnownLocation}
                onChange={(v) => setEditData({...editData, lastKnownLocation: v})}
                onSelect={(suggestion: AddressSuggestion) => {
                  setEditData((prev) => prev ? {
                    ...prev,
                    lastKnownLocation: suggestion.displayName,
                    latitude: suggestion.lat,
                    longitude: suggestion.lng,
                  } : prev);
                }}
                placeholder="Dirección, sector o ciudad"
                countryCodes="ve"
              />
              <div className="flex gap-2 mb-2">
                <button
                  type="button"
                  onClick={requestEditLocation}
                  disabled={editGeo.loading}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-body-xs font-semibold hover:bg-primary/20 transition-colors disabled:opacity-50"
                >
                  <span className={`material-icons text-sm ${editGeo.loading ? "animate-spin" : ""}`}>
                    {editGeo.loading ? "autorenew" : "my_location"}
                  </span>
                  {editGeo.loading ? "Obteniendo..." : "Usar mi ubicación"}
                </button>
                {(editData.latitude && editData.longitude) && (
                  <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-success/10 text-success text-body-xs font-semibold">
                    <span className="material-icons text-sm">check_circle</span>
                    {parseFloat(editData.latitude).toFixed(4)}, {parseFloat(editData.longitude).toFixed(4)}
                  </span>
                )}
              </div>
              {editGeo.error && <p className="text-body-xs text-error mb-2">{editGeo.error}</p>}
              {editData.latitude && editData.longitude && (
                <div className="rounded-lg overflow-hidden border border-outline/10">
                  <iframe
                    title="Mapa de ubicación"
                    src={`https://www.openstreetmap.org/export/embed.html?bbox=${+editData.longitude - 0.003},${+editData.latitude - 0.003},${+editData.longitude + 0.003},${+editData.latitude + 0.003}&layer=mapnik&marker=${editData.latitude},${editData.longitude}`}
                    width="100%" height="180" className="block" loading="lazy"
                    referrerPolicy="no-referrer"
                  />
                </div>
              )}
            </EditField>

            {/* Contacto */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <EditField label="Correo electrónico">
                <input type="email" value={editData.email} onChange={(e) => setEditData({...editData, email: e.target.value})} className="w-full px-3 py-2 rounded-lg border border-outline/20 bg-surface text-body-md text-on-surface focus:outline-none focus:border-primary" />
              </EditField>
              <EditField label="Contacto (teléfono)">
                <input type="text" value={editData.contact} onChange={(e) => setEditData({...editData, contact: e.target.value})} className="w-full px-3 py-2 rounded-lg border border-outline/20 bg-surface text-body-md text-on-surface focus:outline-none focus:border-primary" placeholder="+58 412 1234567" />
              </EditField>
            </div>
          </div>

          {/* Footer */}
          <div className="sticky bottom-0 bg-surface border-t border-outline/10 px-6 py-3 flex justify-end gap-3">
            <button onClick={() => setEditOpen(false)} className="px-4 py-2 rounded-lg border border-outline/20 text-body-sm font-semibold text-on-surface hover:bg-surface-container-high transition-colors">
              Cancelar
            </button>
            <button onClick={() => {
              if (!editData.firstName.trim() || !editData.lastName.trim()) {
                setEditError("Nombres y apellidos son obligatorios");
                return;
              }
              try {
                const raw = localStorage.getItem("sv_search_reports");
                const list: MissingReport[] = raw ? JSON.parse(raw) : [];
                const idx = list.findIndex((r) => r.id === id);
                if (idx === -1) { setEditError("Reporte no encontrado"); return; }
                list[idx] = {...list[idx], ...editData};
                localStorage.setItem("sv_search_reports", JSON.stringify(list));
                setReport(list[idx]);
                setEditOpen(false);
                setEditError("");
              } catch { setEditError("Error al guardar"); }
            }} className="px-4 py-2 rounded-lg bg-primary text-on-primary text-body-sm font-semibold hover:brightness-110 transition-all">
              Guardar cambios
            </button>
          </div>
        </div>
      </div>
    )}

      {/* ── Modal: Reportar avistamiento ── */}
      <SightingReportModal
        open={sightingOpen}
        onClose={() => setSightingOpen(false)}
        person={report ? { cedula: report.cedula, firstName: report.firstName, lastName: report.lastName } : null}
        onSave={(sighting) => addSighting(sighting)}
      />

      {/* ── Modal: Registrar encuentro clínico ── */}
      <EncounterRegistrationModal
        open={encounterOpen}
        onClose={() => setEncounterOpen(false)}
        person={report ? { cedula: report.cedula, firstName: report.firstName, lastName: report.lastName, contact: report.contact } : null}
        hospitals={data.hospitals}
        onSave={(encData) => {
          data.registerPatientWithEncounter(
            {
              firstName: encData.firstName,
              lastName: encData.lastName,
              cedula: encData.cedula,
              phone: encData.phone,
              address: encData.hospitalName || "",
            },
            {
              source: encData.source,
              conditions: encData.conditions,
              state: encData.state,
              municipality: encData.municipality,
              hospitalId: encData.hospitalId,
              hospitalName: encData.hospitalName,
              notes: encData.notes,
            },
          );
        }}
      />
    </>
  );
}

// ─── DataField ────────────────────────────────────────────────────────────────

function DataField({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2">
      <span className="material-icons text-base text-on-surface-variant/50 mt-0.5">{icon}</span>
      <div>
        <p className="text-body-xs text-on-surface-variant/60">{label}</p>
        <p className="text-body-sm font-medium text-on-surface">{value}</p>
      </div>
    </div>
  );
}

// ─── EditField ────────────────────────────────────────────────────────────────

function EditField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <p className="text-body-xs text-on-surface-variant font-semibold">{label}</p>
      {children}
    </div>
  );
}

// ─── Chip ─────────────────────────────────────────────────────────────────────

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-2.5 py-1 rounded-full text-body-xs font-medium border transition-all ${
        active
          ? "bg-primary/10 border-primary text-primary shadow-sm"
          : "bg-surface-container-high/50 border-outline/10 text-on-surface-variant hover:border-outline/30"
      }`}
    >
      {active && <span className="material-icons text-xs align-middle mr-0.5">check</span>}
      {children}
    </button>
  );
}

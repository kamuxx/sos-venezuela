import { useState, useMemo, useEffect } from "react";
import { Link } from "react-router";
import type { Route } from "./+types/hospitales";
import hospitalsData from "@/data/hospitales.json";
import locationsData from "@/data/venezuela-locations.json";
import { HeroSection } from "@/components/HeroSection";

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

const ITEMS_PER_PAGE = 9;

const TYPE_COLORS: Record<string, string> = {
  "Hospital General": "bg-error/10 text-error border-error/20",
  "Hospital Universitario": "bg-primary/10 text-primary border-primary/20",
  "Hospital Pediátrico": "bg-tertiary/10 text-tertiary border-tertiary/20",
  "Hospital Oncológico": "bg-warning/10 text-warning border-warning/20",
  "Hospital Militar": "bg-on-surface/10 text-on-surface border-on-surface/20",
  "Clínica Privada": "bg-success/10 text-success border-success/20",
  "Ambulatorio": "bg-surface-container-high text-on-surface-variant border-outline/20",
  "CDI": "bg-surface-container-high text-on-surface-variant border-outline/20",
};

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Hospitales — SOSVenezuela" },
    { name: "description", content: "Centros médicos, hospitales y ambulatorios en Venezuela." },
  ];
}

export default function Hospitales() {
  const allHospitals = hospitalsData as Hospital[];
  const [state, setState] = useState("");
  const [municipality, setMunicipality] = useState("");
  const [page, setPage] = useState(1);

  // Contar casos por centro
  const [caseCounts, setCaseCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    const counts: Record<string, number> = {};
    try {
      const sights = JSON.parse(localStorage.getItem("sv_sighting_reports") || "[]");

      allHospitals.forEach((h) => {
        const nameLower = h.name.toLowerCase();
        let total = 0;

        sights.forEach((s: any) => {
          const t = (s.transferredTo || "").toLowerCase();
          const n = (s.notes || "").toLowerCase();
          if (t.includes(nameLower) || n.includes(nameLower)) total++;
        });

        counts[h.name] = total;
      });
    } catch {}
    setCaseCounts(counts);
  }, []);

  const states = useMemo(() => {
    const s = new Set(allHospitals.map((h) => h.state));
    return [...s].sort();
  }, []);

  const municipalities = useMemo(() => {
    if (!state) return [];
    const loc = (locationsData as { state: string; municipalities: string[] }[]).find((l) => l.state === state);
    return loc?.municipalities || [];
  }, [state]);

  const filtered = useMemo(() => {
    return allHospitals
      .filter((h) => {
        if (state && h.state !== state) return false;
        if (municipality && h.municipality !== municipality) return false;
        return true;
      })
      .sort((a, b) => (caseCounts[b.name] || 0) - (caseCounts[a.name] || 0));
  }, [state, municipality, caseCounts]);

  useEffect(() => { setPage(1); }, [state, municipality]);

  // Totales para el hero
  const totalCases = Object.values(caseCounts).reduce((a, b) => a + b, 0);
  const centersWithCases = Object.values(caseCounts).filter((c) => c > 0).length;

  const types = useMemo(() => {
    const t = new Set(filtered.map((h) => h.type));
    return [...t];
  }, [filtered]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const pageData = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  return (
    <>
      {/* ═══ HERO ═══ */}
      <HeroSection
        alertTag="⚠ Protocolo de Emergencia Activado"
        title={
          <>
            Red de <span style={{ color: "#ED8936" }}>Centros Asistenciales</span> y Hospitales
          </>
        }
        description="Localiza rápidamente los hospitales activos y puntos de atención médica en las zonas afectadas por el sismo. Coordinación de emergencia, atención de heridos y registro de pacientes en tiempo real."
        primaryCta={{ label: "Buscar Centro Médico Cercano", onClick: () => document.querySelector("[class*='filtro']")?.scrollIntoView({ behavior: "smooth" }) }}
        secondaryCta={{ label: "Registro de Pacientes", href: "/hospitales/registro" }}
        stats={[
          { value: allHospitals.length, label: "Centros" },
          { value: totalCases, label: "Casos vinculados" },
          { value: centersWithCases, label: "Con casos" },
        ]}
      />

      {/* ═══ CONTENIDO ═══ */}
      <section className="py-12 px-4 bg-surface min-h-screen">
      <div className="container mx-auto max-w-6xl">
        <div className="mb-8">
          <h1 className="text-heading-lg font-heading font-bold text-on-surface">Hospitales y Centros Médicos</h1>
          <p className="text-body-md text-on-surface-variant mt-1">{allHospitals.length} centros registrados</p>
        </div>

        {/* Filtros */}
        <div className="flex flex-wrap gap-3 mb-6 p-4 rounded-xl bg-surface-container-low border border-outline/5">
          <div className="flex flex-col gap-1 min-w-[180px]">
            <label className="text-body-xs text-on-surface-variant font-semibold">Estado</label>
            <select value={state} onChange={(e) => { setState(e.target.value); setMunicipality(""); }} className="px-3 py-2 rounded-lg border border-outline/20 bg-surface text-body-sm text-on-surface focus:outline-2 focus:outline-primary">
              <option value="">Todos los estados</option>
              {states.map((s) => (<option key={s} value={s}>{s}</option>))}
            </select>
          </div>
          <div className="flex flex-col gap-1 min-w-[180px]">
            <label className="text-body-xs text-on-surface-variant font-semibold">Municipio</label>
            <select value={municipality} onChange={(e) => setMunicipality(e.target.value)} disabled={!state} className="px-3 py-2 rounded-lg border border-outline/20 bg-surface text-body-sm text-on-surface focus:outline-2 focus:outline-primary disabled:opacity-50">
              <option value="">{state ? "Todos los municipios" : "Selecciona un estado"}</option>
              {municipalities.map((m) => (<option key={m} value={m}>{m}</option>))}
            </select>
          </div>
          {(state || municipality) && (
            <button onClick={() => { setState(""); setMunicipality(""); }} className="self-end px-3 py-1.5 rounded-lg text-body-xs font-semibold text-on-surface-variant hover:text-error transition-colors">✕ Limpiar</button>
          )}
        </div>

        {/* Tipo badges */}
        <div className="flex flex-wrap gap-2 mb-6">
          {types.map((t) => {
            const c = TYPE_COLORS[t] || "bg-surface-container-high text-on-surface-variant border-outline/20";
            return <span key={t} className={`px-2.5 py-1 rounded-full border text-body-xs font-medium ${c}`}>{t}</span>;
          })}
        </div>

        {/* Lista */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {pageData.map((h) => {
            const typeColor = TYPE_COLORS[h.type] || "bg-surface-container-high text-on-surface-variant border-outline/20";
            const casos = caseCounts[h.name] ?? 0;
            return (
              <Link key={h.id} to={`/hospitales/${h.id}`} className="block bg-surface rounded-xl shadow-sm border border-outline/5 p-5 transition-all hover:shadow-md hover:border-primary/20 group">
                <div className="flex items-start gap-3 mb-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <span className="material-icons text-primary text-xl">local_hospital</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-body-md font-semibold text-on-surface truncate group-hover:text-primary transition-colors">{h.name}</h3>
                    <p className="text-body-xs text-on-surface-variant">{h.state} · {h.municipality}</p>
                  </div>
                  {casos > 0 && (
                    <span className="flex items-center gap-0.5 text-body-xs font-semibold text-primary whitespace-nowrap">
                      <span className="material-icons text-sm">person</span>
                      {casos}
                    </span>
                  )}
                </div>
                <p className="text-body-xs text-on-surface-variant/70 mb-2 line-clamp-2">{h.address}</p>
                <span className={`inline-block px-2 py-0.5 rounded-full border text-[10px] font-semibold ${typeColor}`}>{h.type}</span>
                <div className="flex gap-2 mt-2">
                  <a href={`https://www.google.com/maps/dir/?api=1&destination=${h.latitude},${h.longitude}`} target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="text-body-xs text-primary hover:underline flex items-center gap-0.5">
                    <span className="material-icons text-xs">directions</span>Cómo llegar
                  </a>
                </div>
              </Link>
            );
          })}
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
                  <PageBtn active={p === currentPage} onClick={() => setPage(p)}>{p}</PageBtn>
                </span>
              ))}
            <PageBtn disabled={currentPage >= totalPages} onClick={() => setPage(currentPage + 1)}>
              <span className="material-icons text-sm">chevron_right</span>
            </PageBtn>
          </div>
        )}

        {filtered.length === 0 && (
          <div className="text-center py-20">
            <span className="material-icons text-6xl text-on-surface-variant/30 mb-4">local_hospital</span>
            <p className="text-heading-sm font-heading font-semibold text-on-surface mb-2">No hay centros médicos</p>
            <p className="text-body-md text-on-surface-variant">Prueba con otros filtros.</p>
          </div>
        )}
      </div>
      </section>
    </>
  );
}

function PageBtn({ disabled, active, onClick, children }: { disabled?: boolean; active?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button disabled={disabled} onClick={onClick} className={`min-w-[36px] h-9 flex items-center justify-center rounded-lg text-body-sm font-semibold transition-all ${active ? "bg-primary text-on-primary shadow-sm" : disabled ? "text-on-surface-variant/30 cursor-not-allowed" : "text-on-surface hover:bg-surface-container-high"}`}>
      {children}
    </button>
  );
}

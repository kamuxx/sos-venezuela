import { useState, useMemo, useEffect } from "react";
import { Link } from "react-router";
import type { Route } from "./+types/centros-de-acopio";
import centersData from "@/data/centros-de-acopio.json";
import locationsData from "@/data/venezuela-locations.json";
import { CentrosAcopioHero } from "@/components/CentrosAcopioHero";
import { CenterCard } from "@/components/CenterCard";
import type { CentroDeAcopio } from "@/shared/donation-form/types";

const ITEMS_PER_PAGE = 9;

// ─── Metadata ─────────────────────────────────────────────────────

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Centros de Acopio — SOSVenezuela" },
    {
      name: "description",
      content:
        "Encuentra centros de acopio activos en Venezuela. Dona insumos, alimentos, medicamentos y ayuda a los afectados por el terremoto.",
    },
  ];
}

// ─── Helpers ──────────────────────────────────────────────────────

const SORT_ORDER: Record<string, number> = { urgent: 0, active: 1, closed: 2 };

function sortByStatus(a: CentroDeAcopio, b: CentroDeAcopio) {
  return (SORT_ORDER[a.status] ?? 2) - (SORT_ORDER[b.status] ?? 2);
}

function getStatusFilterOptions() {
  return [
    { value: "", label: "Todos los estados" },
    { value: "urgent", label: "Urgentes" },
    { value: "active", label: "Activos" },
    { value: "closed", label: "Cerrados" },
  ];
}

function getStatusLabel(status: string) {
  switch (status) {
    case "urgent": return "Urgente";
    case "active": return "Activo";
    case "closed": return "Cerrado";
    default: return status;
  }
}

// ─── Page ─────────────────────────────────────────────────────────

export default function CentrosDeAcopio() {
  const allCenters = centersData as CentroDeAcopio[];
  const [state, setState] = useState("");
  const [municipality, setMunicipality] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);

  // Compute unique states from actual data
  const states = useMemo(() => {
    const s = new Set(allCenters.map((c) => c.state));
    return [...s].sort();
  }, []);

  // Municipalities for selected state
  const municipalities = useMemo(() => {
    if (!state) return [];
    const loc = (locationsData as { state: string; municipalities: string[] }[]).find(
      (l) => l.state === state
    );
    return loc?.municipalities || [];
  }, [state]);

  // Filter and sort
  const filtered = useMemo(() => {
    return allCenters
      .filter((c) => {
        if (state && c.state !== state) return false;
        if (municipality && c.municipality !== municipality) return false;
        if (statusFilter && c.status !== statusFilter) return false;
        return true;
      })
      .sort(sortByStatus);
  }, [state, municipality, statusFilter]);

  // Stats
  const totalCenters = allCenters.length;
  const totalStates = new Set(allCenters.map((c) => c.state)).size;
  const totalUrgent = allCenters.filter((c) => c.status === "urgent").length;

  // Pagination
  useEffect(() => {
    setPage(1);
  }, [state, municipality, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / ITEMS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const pageData = filtered.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  return (
    <>
      {/* ═══ CUSTOM HERO ═══ */}
      <CentrosAcopioHero
        alertTag="Protocolo de Emergencia Activado"
        title="Centros de Acopio"
        description="Localiza los centros de acopio habilitados en todo el país. Encuentra dónde donar insumos, alimentos, medicamentos y ropa para ayudar a los damnificados por el terremoto."
        stats={[
          { value: totalCenters, label: "Centros" },
          { value: totalStates, label: "Estados" },
          { value: `${(totalUrgent / totalCenters * 100).toFixed(0)}%`, label: "Requieren ayuda urgente" },
        ]}
        primaryCta={{
          label: "Ver centros activos",
          onClick: () =>
            document
              .querySelector("[data-listing-section]")
              ?.scrollIntoView({ behavior: "smooth" }),
        }}
        secondaryCta={{
          label: "¿Cómo ayudar?",
          onClick: () => {
            const el = document.querySelector("[data-help-section]");
            if (el) el.scrollIntoView({ behavior: "smooth" });
          },
        }}
      />

      {/* ═══ LISTING ═══ */}
      <section
        data-listing-section
        className="py-12 px-4 bg-surface min-h-screen"
      >
        <div className="container mx-auto max-w-6xl">
          {/* Section header */}
          <div className="mb-8">
            <h2 className="text-heading-lg font-heading font-bold text-on-surface">
              Centros de Acopio
            </h2>
            <p className="text-body-md text-on-surface-variant mt-1">
              {filtered.length} centros encontrados
            </p>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-3 mb-8 p-4 rounded-xl bg-surface-container-low border border-outline/5">
            {/* State filter */}
            <div className="flex flex-col gap-1 min-w-[180px]">
              <label className="text-[11px] text-on-surface-variant font-semibold uppercase tracking-wider">
                Estado
              </label>
              <select
                value={state}
                onChange={(e) => {
                  setState(e.target.value);
                  setMunicipality("");
                }}
                className="px-3 py-2 rounded-lg border border-outline/20 bg-surface text-body-sm text-on-surface focus:outline-2 focus:outline-primary appearance-none cursor-pointer"
              >
                <option value="">Todos los estados</option>
                {states.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            {/* Municipality filter */}
            <div className="flex flex-col gap-1 min-w-[180px]">
              <label className="text-[11px] text-on-surface-variant font-semibold uppercase tracking-wider">
                Municipio
              </label>
              <select
                value={municipality}
                onChange={(e) => setMunicipality(e.target.value)}
                disabled={!state}
                className="px-3 py-2 rounded-lg border border-outline/20 bg-surface text-body-sm text-on-surface focus:outline-2 focus:outline-primary appearance-none cursor-pointer disabled:opacity-40"
              >
                <option value="">
                  {state ? "Todos los municipios" : "Selecciona un estado"}
                </option>
                {municipalities.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            {/* Status filter */}
            <div className="flex flex-col gap-1 min-w-[150px]">
              <label className="text-[11px] text-on-surface-variant font-semibold uppercase tracking-wider">
                Estado del centro
              </label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 rounded-lg border border-outline/20 bg-surface text-body-sm text-on-surface focus:outline-2 focus:outline-primary appearance-none cursor-pointer"
              >
                {getStatusFilterOptions().map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Clear button */}
            {(state || municipality || statusFilter) && (
              <button
                onClick={() => {
                  setState("");
                  setMunicipality("");
                  setStatusFilter("");
                }}
                className="self-end px-3 py-1.5 rounded-lg text-body-xs font-semibold text-on-surface-variant hover:text-error transition-colors"
              >
                ✕ Limpiar filtros
              </button>
            )}
          </div>

          {/* Status summary badges */}
          {filtered.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-6">
              {(["urgent", "active", "closed"] as const).map((status) => {
                const count = filtered.filter((c) => c.status === status).length;
                if (count === 0) return null;
                const colors = {
                  urgent: "bg-error/10 text-error border-error/20",
                  active: "bg-success/10 text-success border-success/20",
                  closed: "bg-surface-container-high text-on-surface-variant border-outline/20",
                };
                return (
                  <span
                    key={status}
                    className={`px-2.5 py-1 rounded-full border text-[11px] font-semibold ${colors[status]}`}
                  >
                    {getStatusLabel(status)}: {count}
                  </span>
                );
              })}
            </div>
          )}

          {/* Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
            {pageData.map((center) => (
              <CenterCard key={center.uuid} center={center} />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <PageBtn
                disabled={currentPage <= 1}
                onClick={() => setPage(currentPage - 1)}
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
              </PageBtn>
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter(
                  (p) =>
                    p === 1 ||
                    p === totalPages ||
                    Math.abs(p - currentPage) <= 2
                )
                .map((p, idx, arr) => (
                  <span key={p} className="flex items-center">
                    {idx > 0 && arr[idx - 1] !== p - 1 && (
                      <span className="px-1 text-outline/40">…</span>
                    )}
                    <PageBtn
                      active={p === currentPage}
                      onClick={() => setPage(p)}
                    >
                      {p}
                    </PageBtn>
                  </span>
                ))}
              <PageBtn
                disabled={currentPage >= totalPages}
                onClick={() => setPage(currentPage + 1)}
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </PageBtn>
            </div>
          )}

          {/* Empty state */}
          {filtered.length === 0 && (
            <div className="text-center py-20">
              <svg className="w-16 h-16 mx-auto text-outline/40 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1">
                <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
              <p className="text-heading-sm font-heading font-semibold text-on-surface mb-2">
                No hay centros de acopio
              </p>
              <p className="text-body-md text-on-surface-variant">
                Prueba con otros filtros o selecciona otra región.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ═══ HELP SECTION ═══ */}
      <section
        data-help-section
        className="py-16 px-4 bg-surface-container-low border-t border-outline/10"
      >
        <div className="container mx-auto max-w-4xl text-center">
          <h2 className="text-heading-lg font-heading font-bold text-on-surface mb-4">
            ¿Cómo ayudar?
          </h2>
          <p className="text-body-md text-on-surface-variant max-w-2xl mx-auto mb-8">
            Selecciona un centro de acopio activo, revisa los insumos que necesitan y coordina tu
            donación. Cada grano de arena cuenta en esta emergencia nacional.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to="#"
              onClick={(e) => {
                e.preventDefault();
                document
                  .querySelector("[data-listing-section]")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-ember-500 to-ember-600 text-white font-semibold text-label-md transition-all hover:shadow-[0_4px_20px_rgba(212,82,10,0.35)] hover:-translate-y-0.5"
            >
              Ver centros de acopio
            </Link>
            <Link
              to="/hospitales"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-outline/20 text-on-surface-variant font-semibold text-label-md transition-all hover:border-primary/40 hover:text-primary"
            >
              Centros médicos cercanos
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

// ─── Page Button ──────────────────────────────────────────────────

function PageBtn({
  disabled,
  active,
  onClick,
  children,
}: {
  disabled?: boolean;
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      disabled={disabled}
      onClick={onClick}
      className={`min-w-[36px] h-9 flex items-center justify-center rounded-lg text-body-sm font-semibold transition-all ${
        active
          ? "bg-primary text-on-primary shadow-sm"
          : disabled
          ? "text-on-surface-variant/30 cursor-not-allowed"
          : "text-on-surface hover:bg-surface-container-high"
      }`}
    >
      {children}
    </button>
  );
}

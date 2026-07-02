import { Link } from "react-router";

// ─── Tipos públicos ─────────────────────────────────────────────

export interface LinkedCase {
  id: string;
  type: "sighting" | "search";
  description: string;
  status: string;
  date: string;
  led: string;
  ledLabel: string;
}

export interface LinkedCasesProps {
  /** Lista de casos vinculados al centro */
  cases: LinkedCase[];
  /** Título del componente (por defecto "Casos vinculados") */
  title?: string;
  /** Icono del título (por defecto "person_search") */
  titleIcon?: string;
  /** Altura máxima del contenedor con scroll */
  maxHeight?: string;
  /** Texto cuando no hay casos */
  emptyMessage?: string;
  /** Link base para redirigir. {id} se reemplaza por el ID del caso */
  sightingLinkTo?: string;
  searchLinkTo?: string;
}

// ─── STATE MAP por defecto (misma semántica que hospital-detail) ─

const DEFAULT_STATE_MAP: Record<string, { led: string; label: string }> = {
  uninjured: { led: "bg-success", label: "Sin lesiones" },
  minor: { led: "bg-tertiary", label: "Lesiones menores" },
  major: { led: "bg-warning", label: "Lesiones mayores" },
  deceased: { led: "bg-on-surface", label: "Caso fatal" },
  active: { led: "bg-error animate-pulse", label: "Desaparecido" },
  resolved: { led: "bg-success", label: "Resuelto" },
};

// ─── Componente ─────────────────────────────────────────────────

export function LinkedCases({
  cases,
  title = "Casos vinculados",
  titleIcon = "person_search",
  maxHeight = "420px",
  emptyMessage = "No hay casos vinculados a este centro.",
  sightingLinkTo = "/avistamiento/{id}",
  searchLinkTo = "/personas/{id}",
}: LinkedCasesProps) {
  return (
    <div className="bg-surface rounded-xl shadow-sm border border-outline/5 p-5">
      <h2 className="text-label-md font-semibold text-on-surface mb-3 flex items-center gap-1.5">
        <span className="material-icons text-primary">{titleIcon}</span>
        {title} ({cases.length})
      </h2>

      {cases.length === 0 ? (
        <div className="text-center py-6">
          <span className="material-icons text-3xl text-on-surface-variant/30 mb-2">person_off</span>
          <p className="text-body-xs text-on-surface-variant/50">{emptyMessage}</p>
        </div>
      ) : (
        <div className="space-y-1 overflow-y-auto" style={{ maxHeight }}>
          {cases.map((r) => {
            const st = DEFAULT_STATE_MAP[r.status] || DEFAULT_STATE_MAP.active;
            const href =
              r.type === "search"
                ? searchLinkTo.replace("{id}", r.id)
                : sightingLinkTo.replace("{id}", r.id);

            return (
              <Link
                key={`${r.type}-${r.id}`}
                to={href}
                className="flex items-start gap-3 p-3 rounded-lg hover:bg-surface-container-high transition-colors group"
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    r.type === "search" ? "bg-error/10" : "bg-success/10"
                  }`}
                >
                  <span
                    className={`material-icons text-base ${
                      r.type === "search" ? "text-error" : "text-success"
                    }`}
                  >
                    {r.type === "search" ? "person_off" : "visibility"}
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-body-sm font-medium text-on-surface truncate group-hover:text-primary transition-colors">
                    {r.description}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className={`w-1.5 h-1.5 rounded-full ${r.led || st.led} shadow-sm`} />
                    <span className="text-body-xs text-on-surface-variant/60">
                      {r.ledLabel || st.label}
                    </span>
                    <span className="text-body-xs text-on-surface-variant/30">·</span>
                    <span className="text-body-xs text-on-surface-variant/50">
                      {new Date(r.date).toLocaleDateString("es-ES", {
                        day: "numeric",
                        month: "short",
                      })}
                    </span>
                  </div>
                </div>

                <span className="material-icons text-sm text-on-surface-variant/30 group-hover:text-primary transition-colors">
                  chevron_right
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

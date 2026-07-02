import { useState, useEffect } from "react";
import { Link } from "react-router";

// ─── Tipos internos ─────────────────────────────────────────────

interface LinkedCase {
  id: string;
  type: "sighting" | "search";
  description: string;
  status: string;
  date: string;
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

// ─── Mapa de estados ────────────────────────────────────────────

const STATE_MAP: Record<string, { led: string; label: string }> = {
  uninjured: { led: "bg-success", label: "Sin lesiones" },
  minor: { led: "bg-tertiary", label: "Lesiones menores" },
  major: { led: "bg-warning", label: "Lesiones mayores" },
  deceased: { led: "bg-on-surface", label: "Caso fatal" },
  active: { led: "bg-error animate-pulse", label: "Desaparecido" },
  resolved: { led: "bg-success", label: "Resuelto" },
};

// ─── Props ──────────────────────────────────────────────────────

export interface HospitalCasesProps {
  hospitalName: string;
}

// ─── Componente ─────────────────────────────────────────────────

export function HospitalCases({ hospitalName }: HospitalCasesProps) {
  const [cases, setCases] = useState<LinkedCase[]>([]);

  useEffect(() => {
    const nl = hospitalName.toLowerCase();

    const results: LinkedCase[] = [];

    // Avistamientos transferidos a este hospital
    try {
      const sights: SightingReport[] = JSON.parse(
        localStorage.getItem("sv_sighting_reports") || "[]"
      );
      for (const s of sights) {
        const t = (s.transferredTo || "").toLowerCase();
        const n = (s.notes || "").toLowerCase();
        if (t.includes(nl) || n.includes(nl)) {
          results.push({
            id: s.id,
            type: "sighting",
            description: s.personDescription || "Avistamiento",
            status: s.physicalState || "active",
            date: s.createdAt,
          });
        }
      }
    } catch {}

    results.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    setCases(results);
  }, [hospitalName]);

  // ─── Totales ──────────────────────────────────────────────
  const total = cases.length;
  const desaparecidos = cases.filter((c) => c.type === "search").length;
  const avistamientos = cases.filter((c) => c.type === "sighting").length;

  return (
    <div className="bg-surface rounded-xl shadow-sm border border-outline/5 p-5">
      {/* Header */}
      <h2 className="text-label-md font-semibold text-on-surface mb-3 flex items-center gap-1.5">
        <span className="material-icons text-primary">person_search</span>
        Casos vinculados ({total})
      </h2>

      {/* Mini resumen */}
      {total > 0 && (
        <div className="flex gap-4 mb-4 pb-3 border-b border-outline/10">
          <span className="text-body-xs text-on-surface-variant/60">
            <strong className="text-on-surface">{desaparecidos}</strong> desaparecidos
          </span>
          <span className="text-body-xs text-on-surface-variant/60">
            <strong className="text-on-surface">{avistamientos}</strong> avistamientos
          </span>
        </div>
      )}

      {/* Lista o vacío */}
      {total === 0 ? (
        <div className="text-center py-6">
          <span className="material-icons text-3xl text-on-surface-variant/30 mb-2">
            person_off
          </span>
          <p className="text-body-xs text-on-surface-variant/50">
            No hay casos vinculados a este centro.
          </p>
        </div>
      ) : (
        <div className="space-y-1 max-h-[420px] overflow-y-auto">
          {cases.map((c) => {
            const st = STATE_MAP[c.status] || STATE_MAP.active;
            const href =
              c.type === "search" ? `/personas/${c.id}` : `/avistamiento/${c.id}`;

            return (
              <Link
                key={`${c.type}-${c.id}`}
                to={href}
                className="flex items-start gap-3 p-3 rounded-lg hover:bg-surface-container-high transition-colors group"
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    c.type === "search" ? "bg-error/10" : "bg-success/10"
                  }`}
                >
                  <span
                    className={`material-icons text-base ${
                      c.type === "search" ? "text-error" : "text-success"
                    }`}
                  >
                    {c.type === "search" ? "person_off" : "visibility"}
                  </span>
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-body-sm font-medium text-on-surface truncate group-hover:text-primary transition-colors">
                    {c.description}
                  </p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className={`w-1.5 h-1.5 rounded-full ${st.led} shadow-sm`} />
                    <span className="text-body-xs text-on-surface-variant/60">
                      {st.label}
                    </span>
                    <span className="text-body-xs text-on-surface-variant/30">·</span>
                    <span className="text-body-xs text-on-surface-variant/50">
                      {new Date(c.date).toLocaleDateString("es-ES", {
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

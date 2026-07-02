/**
 * MissingListSection.tsx
 *
 * Muestra las últimas personas reportadas como desaparecidas,
 * leyendo los datos desde localStorage.
 */

import { useState, useEffect } from "react";
import { Link } from "react-router";

// ─── Tipos ────────────────────────────────────────────────────────────────────

interface MissingReport {
  id: string;
  firstName: string;
  lastName: string;
  age: string;
  gender: string;
  cedula: string;
  lastKnownLocation: string;
  distinguishingMarks: string;
  email: string;
  contact: string;
  photoBase64?: string;
  createdAt: string;
  status: "active" | "resolved";
}

// ─── Componente ───────────────────────────────────────────────────────────────

export function MissingListSection() {
  const [reports, setReports] = useState<MissingReport[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem("sv_search_reports");
      if (!raw) return;
      const parsed: MissingReport[] = JSON.parse(raw);

      // Ordenar por más reciente primero y tomar los últimos 6
      const sorted = parsed
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 6);

      setReports(sorted);
    } catch {
      // localStorage corrupto o vacío — silencioso
    }
  }, []);

  if (reports.length === 0) return null;

  return (
    <section className="py-16 px-4 bg-surface-container-low">
      <div className="container mx-auto max-w-5xl">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-heading-lg font-heading font-bold text-on-surface">
              Últimas Personas Reportadas
            </h2>
            <p className="text-body-md text-on-surface-variant mt-1">
              Personas que están siendo buscadas por sus familiares
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-body-sm font-semibold text-primary flex items-center gap-1">
              <span className="material-icons text-base">person_search</span>
              {reports.length} recientes
            </span>
            <Link
              to="/personas"
              className="text-body-sm font-semibold text-primary hover:underline flex items-center gap-0.5 transition-colors"
            >
              Ver todas
              <span className="material-icons text-base">arrow_forward</span>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {reports.map((r) => (
            <MissingCard key={r.id} report={r} />
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── MissingCard ──────────────────────────────────────────────────────────────

function MissingCard({ report }: { report: MissingReport }) {
  const date = new Date(report.createdAt);
  const dateStr = date.toLocaleDateString("es-ES", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const timeStr = date.toLocaleTimeString("es-ES", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const fullName = [report.firstName, report.lastName].filter(Boolean).join(" ");
  const displayName = fullName || "Nombre no proporcionado";

  const genderLabel = report.gender === "male" ? "Masculino" : report.gender === "female" ? "Femenino" : "";
  const ageInfo = [report.age, genderLabel].filter(Boolean).join(" · ");

  return (
    <Link to={`/personas/${report.id}`} className="block group">
      {/* Header */}
      <div className="flex items-start gap-3 mb-3">
        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
          <span className="material-icons text-primary text-xl">person</span>
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-body-md font-semibold text-on-surface truncate">
            {displayName}
          </h3>
          {ageInfo && (
            <p className="text-body-xs text-on-surface-variant">{ageInfo}</p>
          )}
        </div>
        <span className="text-body-xs font-medium flex items-center gap-1 whitespace-nowrap text-error">
          <span className="w-2 h-2 rounded-full bg-error shadow-sm animate-pulse" />
          Desaparecido
        </span>
      </div>

      {/* Cédula */}
      {report.cedula && (
        <p className="text-body-xs text-on-surface-variant/70 mb-1.5 flex items-center gap-1">
          <span className="material-icons text-xs">badge</span>
          {report.cedula}
        </p>
      )}

      {/* Ubicación */}
      {report.lastKnownLocation && (
        <p className="text-body-xs text-on-surface-variant/70 mb-1.5 flex items-start gap-1">
          <span className="material-icons text-xs mt-0.5">location_on</span>
          <span className="line-clamp-2">{report.lastKnownLocation}</span>
        </p>
      )}

      {/* Señas */}
      {report.distinguishingMarks && (
        <p className="text-body-xs text-on-surface-variant/70 mb-1.5 flex items-start gap-1">
          <span className="material-icons text-xs mt-0.5">visibility</span>
          <span className="line-clamp-2">{report.distinguishingMarks}</span>
        </p>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between mt-3 pt-3 border-t border-outline/5">
        <p className="text-body-xs text-on-surface-variant/50">
          {dateStr} · {timeStr}
        </p>
        {report.contact && (
          <a
            href={
              report.contact.includes("@")
                ? `mailto:${report.contact}`
                : `https://wa.me/${report.contact.replace(/[^0-9]/g, "")}`
            }
            target="_blank"
            rel="noopener noreferrer"
            className="text-body-xs text-primary hover:underline flex items-center gap-0.5"
            title="Contactar familiar"
          >
            <span className="material-icons text-xs">contact_mail</span>
            Contactar
          </a>
        )}
      </div>
    </Link>
  );
}

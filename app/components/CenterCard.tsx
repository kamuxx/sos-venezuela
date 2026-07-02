import { Link } from "react-router";
import type { CentroDeAcopio } from "@/shared/donation-form/types";

// ─── Status config ────────────────────────────────────────────────

const STATUS_STYLES: Record<string, { badge: string; indicator: string; label: string }> = {
  urgent: {
    badge: "bg-error/10 text-error border-error/20",
    indicator: "bg-error",
    label: "Urgente",
  },
  active: {
    badge: "bg-success/10 text-success border-success/20",
    indicator: "bg-success",
    label: "Activo",
  },
  closed: {
    badge: "bg-surface-container-high text-on-surface-variant border-outline/20",
    indicator: "bg-on-surface-variant",
    label: "Cerrado",
  },
};

// ─── Helpers ──────────────────────────────────────────────────────

const ITEMS_DISPLAY_LIMIT = 7;

function truncateItems(items: { name: string; priority: number }[]) {
  const sorted = [...items].sort((a, b) => a.priority - b.priority);
  const visible = sorted.slice(0, ITEMS_DISPLAY_LIMIT);
  const remaining = sorted.length - ITEMS_DISPLAY_LIMIT;
  return { visible, remaining };
}

// ─── Component ────────────────────────────────────────────────────

interface CenterCardProps {
  center: CentroDeAcopio;
}

export function CenterCard({ center }: CenterCardProps) {
  const status = STATUS_STYLES[center.status] || STATUS_STYLES.active;
  const { visible, remaining } = truncateItems(center.itemsNeeded);
  const isClosed = center.status === "closed";

  const cardContent = (
    <div
      className={`relative bg-surface rounded-xl border ${
        isClosed
          ? "border-outline/20 opacity-60"
          : "border-outline/5 hover:border-primary/30"
      } p-5 transition-all duration-300 ${
        isClosed ? "" : "hover:shadow-md hover:-translate-y-0.5"
      }`}
    >
      {/* Status badge */}
      <div className="flex items-center justify-between mb-4">
        <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-semibold ${status.badge}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${status.indicator}`} />
          {status.label}
        </div>
        {!isClosed && (
          <span className="text-on-surface-variant/50 text-[10px] font-mono">{center.uuid.slice(0, 8)}</span>
        )}
      </div>

      {/* Organization + name */}
      <h3 className={`text-body-md font-semibold ${isClosed ? "text-on-surface-variant" : "text-on-surface"} mb-0.5`}>
        {center.organization}
      </h3>
      {!isClosed && (
        <p className="text-body-sm text-primary font-medium mb-3">{center.name}</p>
      )}

      {/* Location */}
      <div className="flex items-center gap-1 text-body-xs text-on-surface-variant mb-3">
        <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        <span>{center.state} · {center.municipality}</span>
      </div>

      {/* Items needed */}
      {visible.length > 0 && (
        <div className="mb-4">
          <p className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider mb-2">Insumos necesarios</p>
          <div className="flex flex-wrap gap-1.5">
            {visible.map((item) => (
              <span
                key={item.name}
                className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-primary/10 text-primary border border-primary/20"
              >
                {item.name}
              </span>
            ))}
            {remaining > 0 && (
              <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-surface-container-high text-on-surface-variant border border-outline/20">
                +{remaining} más
              </span>
            )}
          </div>
        </div>
      )}

      {/* Hours */}
      <div className="flex items-center gap-1.5 text-body-xs text-on-surface-variant mb-4">
        <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6l4 2" />
        </svg>
        <span className="truncate">{center.hours}</span>
      </div>

      {/* Dual CTAs */}
      {!isClosed && (
        <div className="flex gap-2 pt-2 border-t border-outline/10">
          <Link
            to={`/centros-de-acopio/${center.uuid}`}
            className="flex-1 text-center px-3 py-2 rounded-lg bg-gradient-to-r from-ember-500 to-ember-600 text-white text-body-xs font-semibold transition-all hover:shadow-[0_2px_12px_rgba(212,82,10,0.3)] hover:-translate-y-0.5 active:translate-y-0"
          >
            Donar
          </Link>
          <Link
            to={`/centros-de-acopio/${center.uuid}`}
            className="flex-1 text-center px-3 py-2 rounded-lg border border-outline/20 text-on-surface-variant text-body-xs font-semibold transition-all hover:border-primary/40 hover:text-primary"
          >
            Información útil
          </Link>
        </div>
      )}

      {/* Closed indicator */}
      {isClosed && (
        <div className="flex items-center justify-center gap-1.5 pt-2 border-t border-outline/10 text-body-xs text-on-surface-variant/60">
          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m0 0v2m0-2h2m-2 0H10m9.364-7.364A9 9 0 1112 3a9 9 0 016.364 2.636z" />
          </svg>
          Centro cerrado — no recibe donaciones
        </div>
      )}
    </div>
  );

  // Closed centers render inert (no link wrapper)
  if (isClosed) {
    return <div>{cardContent}</div>;
  }

  return (
    <Link to={`/centros-de-acopio/${center.uuid}`} className="block">
      {cardContent}
    </Link>
  );
}

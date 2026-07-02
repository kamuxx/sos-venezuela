import { Link } from "react-router";
import type { ReactNode } from "react";

// ─── Tipos públicos ─────────────────────────────────────────────

interface CtaProps {
  label: string;
  href?: string;
  onClick?: () => void;
}

interface StatItem {
  value: string | number;
  label: string;
}

interface BackLinkProps {
  to: string;
  label: string;
}

interface BadgeProps {
  label: string;
  className?: string;
}

export interface HeroSectionProps {
  /** Badge de alerta (ej: "⚠ Protocolo de Emergencia Activado") */
  alertTag?: string;
  /** Título principal. Puede incluir <span> para resaltar con naranja */
  title: ReactNode;
  /** Subtítulo / descripción */
  description?: string;
  /** Estadísticas opcionales */
  stats?: StatItem[];
  /** Botón CTA principal */
  primaryCta?: CtaProps;
  /** Botón CTA secundario */
  secondaryCta?: CtaProps;
  /** Link de navegación atrás (para detalle) */
  backLink?: BackLinkProps;
  /** Badge de tipo (ej: "Hospital General") */
  badge?: BadgeProps;
  /** Texto de ubicación (ej: "Distrito Capital · Libertador") */
  location?: string;
  /** SVG personalizado. Por defecto muestra el pin + línea de vida */
  illustration?: ReactNode;
  /** Variante visual */
  variant?: "emergency" | "minimal";
  /** ClassName adicional para el contenedor */
  className?: string;
}

// ─── SVG por defecto: Pin hospital + línea de vida ──────────────

function DefaultIllustration() {
  return (
    <svg viewBox="0 0 500 500" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="hPinGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ED8936" />
          <stop offset="100%" stopColor="#C05621" />
        </linearGradient>
        <linearGradient id="hBldgGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#2D3748" />
          <stop offset="100%" stopColor="#1A202C" />
        </linearGradient>
      </defs>

      {/* Ondas sísmicas decorativas */}
      <circle cx="250" cy="210" r="170" stroke="#4A2C1A" strokeWidth="2" fill="none" opacity="0.3" />
      <circle cx="250" cy="210" r="210" stroke="#4A2C1A" strokeWidth="2" fill="none" opacity="0.2" />

      {/* Pin marcador */}
      <path d="M250 40 C145 40 80 105 80 210 C80 320 250 460 250 460 C250 460 420 320 420 210 C420 105 355 40 250 40 Z" fill="url(#hPinGrad)" />
      <circle cx="250" cy="210" r="120" fill="url(#hBldgGrad)" stroke="#FFFFFF" strokeWidth="4" />

      {/* Edificio hospital */}
      <rect x="215" y="170" width="70" height="100" rx="2" fill="#FFFFFF" />
      <path d="M205 170 L250 130 L295 170 Z" fill="#E53E3E" />

      {/* Ventanas */}
      <rect x="225" y="185" width="15" height="20" rx="1" fill="#ED8936" />
      <rect x="260" y="185" width="15" height="20" rx="1" fill="#ED8936" />
      <rect x="225" y="220" width="15" height="20" rx="1" fill="#ED8936" />
      <rect x="260" y="220" width="15" height="20" rx="1" fill="#ED8936" />

      {/* Cruz médica */}
      <rect x="242" y="245" width="16" height="25" rx="1" fill="#E53E3E" />
      <rect x="237" y="252" width="26" height="11" rx="1" fill="#E53E3E" />

      {/* Línea de pulso cardíaco */}
      <path d="M60 280 L160 280 L180 240 L200 320 L220 280 L280 280 L300 230 L320 330 L340 280 L440 280"
        stroke="#FFFFFF" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round" opacity="0.9" />

      {/* Puntos de alerta en los picos */}
      <circle cx="180" cy="240" r="4" fill="#ED8936" />
      <circle cx="300" cy="230" r="4" fill="#ED8936" />
    </svg>
  );
}

// ─── Componente principal ───────────────────────────────────────

export function HeroSection({
  alertTag,
  title,
  description,
  stats,
  primaryCta,
  secondaryCta,
  backLink,
  badge,
  location,
  illustration,
  variant = "emergency",
  className = "",
}: HeroSectionProps) {
  const isMinimal = variant === "minimal";

  return (
    <section
      className={`relative w-full overflow-hidden ${
        isMinimal ? "min-h-[200px]" : "min-h-[90vh]"
      } ${className}`}
    >
      {/* Fondo gradiente oscuro */}
      <div
        className="absolute inset-0"
        style={{
          background: isMinimal
            ? undefined
            : "radial-gradient(circle at 80% 20%, #2D3748 0%, #1A202C 60%)",
        }}
      >
        {isMinimal && (
          <div className="absolute inset-0 bg-gradient-to-br from-[#0a1628] via-[#0f1f3a] to-[#162a4a]" />
        )}
      </div>

      {/* Línea divisoria naranja */}
      <div
        className="absolute bottom-0 left-0 right-0 h-[4px]"
        style={{ backgroundColor: isMinimal ? undefined : "#ED8936" }}
      />

      {/* Contenido */}
      <div
        className={`relative z-10 container mx-auto px-4 ${
          isMinimal ? "py-10" : "py-[50px] lg:py-0 min-h-[90vh] flex items-center"
        }`}
      >
        <div
          className={`flex flex-col ${
            isMinimal ? "lg:flex-row items-start lg:items-center" : "lg:flex-row items-center"
          } justify-between gap-8 w-full`}
        >
          {/* ─── Columna de texto ─── */}
          <div className={`flex-1 ${isMinimal ? "" : "max-w-[600px]"}`}>
            {/* Back link */}
            {backLink && (
              <Link
                to={backLink.to}
                className="inline-flex items-center gap-1 text-body-sm text-blue-300 hover:text-blue-200 transition-colors mb-6"
              >
                <span className="material-icons text-sm">arrow_back</span>
                {backLink.label}
              </Link>
            )}

            {/* Alert tag */}
            {alertTag && (
              <div
                className={`inline-flex items-center gap-2 ${
                  isMinimal
                    ? "bg-red-500/10 border-red-500/20 text-red-500"
                    : "bg-[rgba(229,62,62,0.2)] border-[#E53E3E] text-[#E53E3E]"
                } border px-3 py-1.5 rounded text-xs font-bold uppercase tracking-wider mb-5`}
              >
                {alertTag}
              </div>
            )}

            {/* Badge + Location row */}
            {(badge || location) && (
              <div className="flex flex-wrap items-center gap-3 mb-2">
                {badge && (
                  <span
                    className={`px-2.5 py-0.5 rounded-full border text-[11px] font-semibold ${
                      badge.className || "bg-white/10 text-white border-white/20"
                    }`}
                  >
                    {badge.label}
                  </span>
                )}
                {location && (
                  <span className="flex items-center gap-1 text-body-xs text-blue-300/70">
                    <span className="material-icons text-sm">location_on</span>
                    {location}
                  </span>
                )}
              </div>
            )}

            {/* Título */}
            <h1
              className={`${
                isMinimal
                  ? "text-heading-lg lg:text-heading-xl font-heading font-bold text-white"
                  : "text-[clamp(2rem,4vw,3.2rem)] text-white font-bold leading-tight"
              } mb-4`}
            >
              {title}
            </h1>

            {/* Descripción */}
            {description && (
              <p
                className={`${
                  isMinimal
                    ? "text-body-md text-blue-200/80 mt-2"
                    : "text-[clamp(0.95rem,1.3vw,1.2rem)] text-[#A0AEC0] mb-6 leading-relaxed"
                }`}
              >
                {description}
              </p>
            )}

            {/* Botones CTA */}
            {(primaryCta || secondaryCta) && (
              <div className="flex flex-wrap gap-3 mb-6">
                {primaryCta && (
                  <CtaButton variant="primary" {...primaryCta} isMinimal={isMinimal} />
                )}
                {secondaryCta && (
                  <CtaButton variant="secondary" {...secondaryCta} isMinimal={isMinimal} />
                )}
              </div>
            )}

            {/* Estadísticas */}
            {stats && stats.length > 0 && (
              <div className={`flex flex-wrap ${isMinimal ? "mt-5" : "gap-8 mt-2"}`}>
                {isMinimal ? (
                  <div className="inline-flex items-center divide-x divide-white/10 bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg">
                    {stats.map((stat, i) => (
                      <StatCard
                        key={i}
                        icon={STAT_ICONS[i]}
                        value={stat.value}
                        label={stat.label}
                      />
                    ))}
                  </div>
                ) : (
                  stats.map((stat, i) => (
                    <div key={i} className="text-center">
                      <p className="font-bold font-heading text-3xl text-white">
                        {stat.value}
                      </p>
                      <p className="text-sm text-[#A0AEC0]">
                        {stat.label}
                      </p>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* ─── Columna de ilustración ─── */}
          {!isMinimal && (
            <div className="flex-1 flex justify-center items-center max-w-[500px] w-full">
              {illustration || <DefaultIllustration />}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

// ─── Iconos para stat cards ────────────────────────────────────

const STAT_ICONS = ["local_hospital", "person_off", "visibility", "group", "warning"];

// ─── Sub-componentes internos ───────────────────────────────────

function StatCard({
  icon,
  value,
  label,
}: {
  icon: string;
  value: string | number;
  label: string;
}) {
  return (
    <div className="flex items-center gap-2.5 px-4 py-2">
      <span className="material-icons text-lg text-[#ED8936]/80">{icon}</span>
      <div>
        <p className="text-lg font-bold font-heading text-white leading-none">{value}</p>
        <p className="text-[11px] text-blue-300/60 leading-tight mt-0.5 whitespace-nowrap">{label}</p>
      </div>
    </div>
  );
}

function CtaButton({
  variant,
  label,
  href,
  onClick,
  isMinimal,
}: CtaProps & { variant: "primary" | "secondary"; isMinimal: boolean }) {
  const base =
    "inline-flex items-center gap-2 px-5 py-3 rounded-lg font-semibold text-label-md transition-all duration-200";

  const styles = {
    primary: isMinimal
      ? `${base} bg-primary text-on-primary hover:bg-primary/90 shadow-lg`
      : `${base} bg-[#ED8936] text-[#1A202C] hover:bg-[#E53E3E] hover:text-white shadow-[0_4px_15px_rgba(237,137,54,0.4)]`,
    secondary: isMinimal
      ? `${base} bg-white/10 text-white border border-white/20 hover:bg-white/20 backdrop-blur-md`
      : `${base} border border-[rgba(255,255,255,0.25)] text-[#E2E8F0] hover:bg-[rgba(255,255,255,0.1)]`,
  };

  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={styles[variant]}>
        {label}
      </a>
    );
  }

  return (
    <button type="button" onClick={onClick} className={styles[variant]}>
      {label}
    </button>
  );
}

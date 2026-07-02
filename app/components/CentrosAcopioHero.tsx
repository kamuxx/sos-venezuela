import type { ReactNode } from "react";

// ─── Types ────────────────────────────────────────────────────────

interface StatItem {
  value: string | number;
  label: string;
}

interface HeroProps {
  alertTag: string;
  title: string;
  description: string;
  stats: StatItem[];
  primaryCta: { label: string; onClick?: () => void; href?: string };
  secondaryCta: { label: string; onClick?: () => void; href?: string };
  illustration?: ReactNode;
}

// ─── CSS Animations ───────────────────────────────────────────────

const heroStyles = `
@keyframes fadeInUp {
  from { opacity: 0; transform: translateY(30px); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes fadeIn {
  from { opacity: 0; }
  to   { opacity: 1; }
}
@keyframes pulseGlow {
  0%, 100% { opacity: 1; }
  50%      { opacity: 0.5; }
}
@keyframes slideInLeft {
  from { opacity: 0; transform: translateX(-30px); }
  to   { opacity: 1; transform: translateX(0); }
}
@keyframes boxFloat {
  0%, 100% { transform: translateY(0); }
  50%      { transform: translateY(-4px); }
}
@keyframes personWalk {
  0%   { transform: translateX(0); }
  100% { transform: translateX(10px); }
}
@keyframes crackPulse {
  0%, 100% { opacity: 0.6; }
  50%      { opacity: 1; }
}
@keyframes dustParticle {
  0%   { transform: translateY(0) translateX(0); opacity: 0; }
  20%  { opacity: 0.8; }
  100% { transform: translateY(-60px) translateX(15px); opacity: 0; }
}
@keyframes pinPulse {
  0%, 100% { transform: scale(1); opacity: 1; }
  50%      { transform: scale(1.25); opacity: 0.6; }
}
@keyframes noiseFlicker {
  0%   { transform: translate(0, 0); }
  10%  { transform: translate(-5%, -5%); }
  20%  { transform: translate(-10%, 5%); }
  30%  { transform: translate(5%, -10%); }
  40%  { transform: translate(-5%, 15%); }
  50%  { transform: translate(-10%, 5%); }
  60%  { transform: translate(15%, 0); }
  70%  { transform: translate(0, 10%); }
  80%  { transform: translate(-15%, 0); }
  90%  { transform: translate(10%, 5%); }
  100% { transform: translate(5%, 0); }
}
.hero-noise::after {
  content: "";
  position: absolute;
  inset: 0;
  opacity: 0.035;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  background-repeat: repeat;
  background-size: 256px 256px;
  pointer-events: none;
  animation: noiseFlicker 0.3s infinite;
  z-index: 1;
}

/* Staggered animations */
.anim-fade-up    { animation: fadeInUp 0.7s ease-out forwards; opacity: 0; }
.anim-fade-up-d1 { animation: fadeInUp 0.7s ease-out 0.15s forwards; opacity: 0; }
.anim-fade-up-d2 { animation: fadeInUp 0.7s ease-out 0.3s forwards; opacity: 0; }
.anim-fade-up-d3 { animation: fadeInUp 0.7s ease-out 0.45s forwards; opacity: 0; }
.anim-fade-up-d4 { animation: fadeInUp 0.7s ease-out 0.6s forwards; opacity: 0; }
.anim-fade-in    { animation: fadeIn 1s ease-out forwards; opacity: 0; }

/* SVG animations */
.svg-box-float1  { animation: boxFloat 3s ease-in-out infinite; }
.svg-box-float2  { animation: boxFloat 3s ease-in-out 0.5s infinite; }
.svg-box-float3  { animation: boxFloat 3s ease-in-out 1s infinite; }
.svg-person-walk { animation: personWalk 4s ease-in-out infinite alternate; }
.svg-crack-pulse { animation: crackPulse 2s ease-in-out infinite; }
.svg-pin-pulse   { animation: pinPulse 2s ease-in-out infinite; transform-origin: center; }
.svg-dust-1 { animation: dustParticle 4s ease-out infinite; }
.svg-dust-2 { animation: dustParticle 4s ease-out 0.5s infinite; }
.svg-dust-3 { animation: dustParticle 4s ease-out 1s infinite; }
.svg-dust-4 { animation: dustParticle 4s ease-out 1.5s infinite; }
.svg-dust-5 { animation: dustParticle 4s ease-out 2s infinite; }
.svg-dust-6 { animation: dustParticle 4s ease-out 2.5s infinite; }

/* Noise overlay */
.noise-overlay {
  position: absolute;
  inset: 0;
  opacity: 0.035;
  background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  background-size: 256px 256px;
  pointer-events: none;
  z-index: 2;
  animation: noiseFlicker 0.3s infinite;
}
`;

// ─── SVG Illustration ─────────────────────────────────────────────

function HeroIllustration() {
  return (
    <svg viewBox="0 0 520 520" xmlns="http://www.w3.org/2000/svg" className="w-full h-auto max-w-[520px]">
      <defs>
        <linearGradient id="bldgRoof" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3d352a" />
          <stop offset="100%" stopColor="#2e2820" />
        </linearGradient>
        <linearGradient id="bldgWall" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5a4f3e" />
          <stop offset="100%" stopColor="#3d352a" />
        </linearGradient>
        <linearGradient id="windowGlow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f4b86a" />
          <stop offset="100%" stopColor="#d4520a" />
        </linearGradient>
        <linearGradient id="lampGlow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#f09838" stopOpacity="0.8" />
          <stop offset="100%" stopColor="#f09838" stopOpacity="0" />
        </linearGradient>
        <filter id="glow">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <filter id="softGlow">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>

      {/* Background glow circles */}
      <circle cx="100" cy="200" r="120" fill="#d4520a" opacity="0.06" filter="url(#softGlow)" />
      <circle cx="420" cy="300" r="80" fill="#d4520a" opacity="0.04" filter="url(#softGlow)" />

      {/* Subtle grid background */}
      <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
        <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#5a4f3e" strokeWidth="0.5" opacity="0.2" />
      </pattern>
      <rect width="520" height="520" fill="url(#grid)" opacity="0.4" />

      {/* ─── Cracks in ground ─── */}
      <g className="svg-crack-pulse">
        <path d="M60 460 L90 440 L100 460 L120 435" stroke="#a99272" strokeWidth="1.5" fill="none" opacity="0.6" />
        <path d="M380 470 L410 450 L430 465 L450 440" stroke="#a99272" strokeWidth="1" fill="none" opacity="0.4" />
        <path d="M180 475 L210 460 L230 470" stroke="#a99272" strokeWidth="1.2" fill="none" opacity="0.5" />
      </g>

      {/* ─── Building ─── */}
      {/* Main body */}
      <rect x="160" y="140" width="200" height="260" rx="3" fill="url(#bldgWall)" stroke="#221e16" strokeWidth="2" />

      {/* Roof */}
      <path d="M145 140 L260 90 L375 140 Z" fill="url(#bldgRoof)" stroke="#221e16" strokeWidth="2" />

      {/* Sign */}
      <rect x="185" y="150" width="150" height="22" rx="3" fill="#8b2500" stroke="#b33a00" strokeWidth="1" />
      <text x="260" y="164" textAnchor="middle" fill="#f4b86a" fontSize="10" fontFamily="sans-serif" fontWeight="bold">CENTRO DE ACOPIO</text>

      {/* Windows row 1 */}
      <rect x="180" y="185" width="30" height="35" rx="2" fill="url(#windowGlow)" filter="url(#glow)" />
      <rect x="225" y="185" width="30" height="35" rx="2" fill="url(#windowGlow)" filter="url(#glow)" />
      <rect x="270" y="185" width="30" height="35" rx="2" fill="url(#windowGlow)" filter="url(#glow)" />
      <rect x="315" y="185" width="30" height="35" rx="2" fill="url(#windowGlow)" filter="url(#glow)" />
      {/* Window crosses */}
      {[180, 225, 270, 315].map((x) => (
        <g key={x}>
          <line x1={x + 15} y1="185" x2={x + 15} y2="220" stroke="#221e16" strokeWidth="1" />
          <line x1={x} y1="202" x2={x + 30} y2="202" stroke="#221e16" strokeWidth="1" />
        </g>
      ))}

      {/* Windows row 2 */}
      <rect x="180" y="240" width="30" height="35" rx="2" fill="url(#windowGlow)" filter="url(#glow)" opacity="0.7" />
      <rect x="225" y="240" width="30" height="35" rx="2" fill="url(#windowGlow)" filter="url(#glow)" opacity="0.9" />
      <rect x="270" y="240" width="30" height="35" rx="2" fill="url(#windowGlow)" filter="url(#glow)" opacity="0.6" />
      <rect x="315" y="240" width="30" height="35" rx="2" fill="url(#windowGlow)" filter="url(#glow)" opacity="0.8" />

      {/* Door */}
      <rect x="235" y="310" width="50" height="90" rx="4" fill="#221e16" stroke="#5a4f3e" strokeWidth="1.5" />
      <rect x="242" y="320" width="36" height="60" rx="2" fill="#3d352a" />

      {/* Boxes visible through door */}
      <rect x="246" y="342" width="12" height="10" rx="1" fill="#6b5a42" />
      <rect x="262" y="336" width="12" height="10" rx="1" fill="#6b5a42" />
      <rect x="246" y="356" width="12" height="10" rx="1" fill="#6b5a42" />

      {/* ─── Stacked boxes left ─── */}
      <g className="svg-box-float1">
        <rect x="100" y="310" width="45" height="35" rx="3" fill="#8a7558" stroke="#6b5a42" strokeWidth="1.5" />
        <line x1="110" y1="327" x2="135" y2="327" stroke="#6b5a42" strokeWidth="1" />
        <rect x="105" y="280" width="40" height="30" rx="3" fill="#a99272" stroke="#8a7558" strokeWidth="1.5" />
        <rect x="108" y="285" width="14" height="14" rx="2" fill="#c43333" opacity="0.8" />
        <line x1="115" y1="285" x2="115" y2="299" stroke="#fff" strokeWidth="1.5" opacity="0.5" />
        <line x1="108" y1="292" x2="122" y2="292" stroke="#fff" strokeWidth="1.5" opacity="0.5" />
      </g>

      {/* ─── Stacked boxes right ─── */}
      <g className="svg-box-float2">
        <rect x="360" y="300" width="50" height="38" rx="3" fill="#8a7558" stroke="#6b5a42" strokeWidth="1.5" />
        <line x1="370" y1="319" x2="400" y2="319" stroke="#6b5a42" strokeWidth="1" />
        <rect x="365" y="268" width="45" height="32" rx="3" fill="#a99272" stroke="#8a7558" strokeWidth="1.5" />
        <rect x="369" y="273" width="16" height="16" rx="2" fill="#c43333" opacity="0.8" />
        <line x1="377" y1="273" x2="377" y2="289" stroke="#fff" strokeWidth="1.5" opacity="0.5" />
        <line x1="369" y1="281" x2="385" y2="281" stroke="#fff" strokeWidth="1.5" opacity="0.5" />
      </g>

      {/* Single box bottom right */}
      <rect x="395" y="370" width="35" height="28" rx="2" fill="#8a7558" stroke="#6b5a42" strokeWidth="1" />

      {/* ─── Person walking (left to right) ─── */}
      <g className="svg-person-walk">
        {/* Body */}
        <circle cx="140" cy="355" r="8" fill="#a99272" />
        <line x1="140" y1="363" x2="140" y2="395" stroke="#a99272" strokeWidth="4" strokeLinecap="round" />
        {/* Arms carrying box */}
        <line x1="140" y1="370" x2="155" y2="365" stroke="#a99272" strokeWidth="3" strokeLinecap="round" />
        <line x1="140" y1="370" x2="125" y2="365" stroke="#a99272" strokeWidth="3" strokeLinecap="round" />
        {/* Small box carried */}
        <rect x="148" y="358" width="14" height="12" rx="2" fill="#6b5a42" stroke="#5a4f3e" strokeWidth="1" />
        {/* Legs */}
        <line x1="140" y1="395" x2="135" y2="410" stroke="#a99272" strokeWidth="3" strokeLinecap="round" />
        <line x1="140" y1="395" x2="145" y2="410" stroke="#a99272" strokeWidth="3" strokeLinecap="round" />
      </g>

      {/* ─── Person standing by pointing ─── */}
      <g className="svg-box-float3">
        <circle cx="440" cy="380" r="9" fill="#c4ad8e" />
        <line x1="440" y1="389" x2="440" y2="420" stroke="#c4ad8e" strokeWidth="4" strokeLinecap="round" />
        <line x1="440" y1="396" x2="460" y2="388" stroke="#c4ad8e" strokeWidth="3" strokeLinecap="round" />
        <line x1="440" y1="396" x2="423" y2="400" stroke="#c4ad8e" strokeWidth="3" strokeLinecap="round" />
        <line x1="440" y1="420" x2="434" y2="432" stroke="#c4ad8e" strokeWidth="3" strokeLinecap="round" />
        <line x1="440" y1="420" x2="446" y2="432" stroke="#c4ad8e" strokeWidth="3" strokeLinecap="round" />
      </g>

      {/* ─── Street lamp left ─── */}
      <line x1="65" y1="400" x2="65" y2="320" stroke="#8a7558" strokeWidth="3" strokeLinecap="round" />
      <path d="M55 320 Q65 305 75 320" fill="none" stroke="#8a7558" strokeWidth="2.5" />
      {/* Lamp glow */}
      <ellipse cx="65" cy="325" rx="20" ry="35" fill="url(#lampGlow)" />

      {/* ─── Street lamp right ─── */}
      <line x1="455" y1="400" x2="455" y2="330" stroke="#8a7558" strokeWidth="3" strokeLinecap="round" />
      <path d="M445 330 Q455 315 465 330" fill="none" stroke="#8a7558" strokeWidth="2.5" />
      <ellipse cx="455" cy="335" rx="20" ry="35" fill="url(#lampGlow)" />

      {/* ─── Pin marker ─── */}
      <g className="svg-pin-pulse">
        <path d="M440 130 C440 130 432 140 432 148 C432 152 436 156 440 156 C444 156 448 152 448 148 C448 140 440 130 440 130 Z" fill="#d4520a" />
        <circle cx="440" cy="148" r="3" fill="#fff" />
      </g>

      {/* ─── Floating labels ─── */}
      <g className="anim-fade-in">
        <rect x="82" y="262" width="52" height="18" rx="9" fill="#d4520a" opacity="0.85" />
        <text x="108" y="274" textAnchor="middle" fill="#fff" fontSize="9" fontFamily="sans-serif" fontWeight="bold">Insumos</text>
        <rect x="355" y="248" width="62" height="18" rx="9" fill="#d4520a" opacity="0.85" />
        <text x="386" y="260" textAnchor="middle" fill="#fff" fontSize="9" fontFamily="sans-serif" fontWeight="bold">Voluntarios</text>
      </g>

      {/* ─── Dust particles ─── */}
      <circle cx="200" cy="420" r="2" fill="#c4ad8e" className="svg-dust-1" opacity="0" />
      <circle cx="250" cy="430" r="1.5" fill="#c4ad8e" className="svg-dust-2" opacity="0" />
      <circle cx="300" cy="425" r="2" fill="#c4ad8e" className="svg-dust-3" opacity="0" />
      <circle cx="350" cy="415" r="1.5" fill="#c4ad8e" className="svg-dust-4" opacity="0" />
      <circle cx="220" cy="440" r="1" fill="#c4ad8e" className="svg-dust-5" opacity="0" />
      <circle cx="330" cy="435" r="1" fill="#c4ad8e" className="svg-dust-6" opacity="0" />
    </svg>
  );
}

// ─── Component ────────────────────────────────────────────────────

export function CentrosAcopioHero({
  alertTag,
  title,
  description,
  stats,
  primaryCta,
  secondaryCta,
}: HeroProps) {
  return (
    <>
      <style>{heroStyles}</style>
      <section className="relative w-full min-h-screen overflow-hidden bg-gradient-to-b from-[#0a0806] via-[#12100c] to-[#1a1610]">
        {/* Background grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)`,
            backgroundSize: "60px 60px",
          }}
        />

        {/* Orange glow gradients */}
        <div className="absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full bg-ember-500/5 blur-[120px]" />
        <div className="absolute -bottom-40 right-10 w-[400px] h-[400px] rounded-full bg-ember-500/4 blur-[100px]" />

        {/* Noise overlay */}
        <div className="noise-overlay" />

        {/* Orange accent line at bottom */}
        <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-gradient-to-r from-transparent via-ember-500 to-transparent z-10" />

        {/* Content */}
        <div className="relative z-10 container mx-auto px-4 min-h-screen flex items-center py-20 lg:py-0">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-10 w-full">
            {/* ─── Text column ─── */}
            <div className="flex-1 max-w-[580px]">
              {/* Emergency tag */}
              <div className="anim-fade-up inline-flex items-center gap-2 bg-blood-700/40 border border-blood-400/30 text-blood-200 px-3 py-1.5 rounded-full text-xs font-semibold uppercase tracking-wider mb-6">
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blood-300 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-blood-300" />
                </span>
                {alertTag}
              </div>

              {/* Title */}
              <h1 className="anim-fade-up-d1 text-[clamp(2.5rem,5vw,4rem)] font-heading font-bold leading-tight mb-2">
                <span className="bg-gradient-to-r from-ember-400 via-ember-300 to-dust-200 bg-clip-text text-transparent">
                  {title}
                </span>
              </h1>

              {/* Accent line */}
              <div className="anim-fade-up-d2 w-20 h-1 bg-gradient-to-r from-ember-500 to-ember-300 rounded-full mb-5" />

              {/* Description */}
              <p className="anim-fade-up-d2 text-[clamp(0.95rem,1.2vw,1.15rem)] text-dust-300/80 mb-8 leading-relaxed max-w-[520px]">
                {description}
              </p>

              {/* Buttons */}
              <div className="anim-fade-up-d3 flex flex-wrap gap-4 mb-10">
                {primaryCta && (
                  <HeroButton variant="primary" {...primaryCta} />
                )}
                {secondaryCta && (
                  <HeroButton variant="secondary" {...secondaryCta} />
                )}
              </div>

              {/* Stats */}
              <div className="anim-fade-up-d4 flex flex-wrap gap-6">
                {stats.map((stat, i) => (
                  <div key={i} className="group relative">
                    <div className="absolute -inset-2 bg-gradient-to-r from-ember-500/10 to-ember-300/5 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity blur-sm" />
                    <div className="relative">
                      <p className="text-3xl font-heading font-bold text-white">{stat.value}</p>
                      <p className="text-sm text-dust-400/80">{stat.label}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* ─── SVG column ─── */}
            <div className="anim-fade-in flex-1 flex justify-center items-center max-w-[520px] w-full">
              <HeroIllustration />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

// ─── Hero Button ──────────────────────────────────────────────────

function HeroButton({
  variant,
  label,
  onClick,
  href,
}: {
  variant: "primary" | "secondary";
  label: string;
  onClick?: () => void;
  href?: string;
}) {
  const base =
    "inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-label-md transition-all duration-300";

  const styles = {
    primary: `${base} bg-gradient-to-r from-ember-500 to-ember-600 text-white shadow-[0_4px_20px_rgba(212,82,10,0.35)] hover:shadow-[0_6px_30px_rgba(212,82,10,0.5)] hover:-translate-y-0.5 active:translate-y-0`,
    secondary: `${base} border border-dust-300/30 text-dust-200 hover:border-ember-400/50 hover:text-ember-300 hover:shadow-[0_0_20px_rgba(212,82,10,0.15)]`,
  };

  const content = (
    <>
      {label}
      {variant === "primary" && (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      )}
    </>
  );

  if (href) {
    return (
      <a href={href} className={styles[variant]}>
        {content}
      </a>
    );
  }

  return (
    <button type="button" onClick={onClick} className={styles[variant]}>
      {content}
    </button>
  );
}

import { Button } from "@/shared/Button";
import { useEffect, useRef } from "react";

export function Hero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener("resize", resize);

    // Raindrops
    const drops: { x: number; y: number; speed: number; len: number; opacity: number }[] = [];
    const dropCount = 100;
    for (let i = 0; i < dropCount; i++) {
      drops.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        speed: 4 + Math.random() * 6,
        len: 10 + Math.random() * 20,
        opacity: 0.08 + Math.random() * 0.12,
      });
    }

    let animId: number;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = "rgba(180,210,240,0.6)";
      ctx.lineWidth = 1;

      for (const d of drops) {
        d.y += d.speed;
        if (d.y > canvas.height) {
          d.y = -d.len;
          d.x = Math.random() * canvas.width;
        }
        ctx.globalAlpha = d.opacity;
        ctx.beginPath();
        ctx.moveTo(d.x, d.y);
        ctx.lineTo(d.x - 1, d.y + d.len);
        ctx.stroke();
      }
      animId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <section className="relative w-full h-screen min-h-[700px] overflow-hidden bg-[#0a0c0f] text-[#f0ece4] py-3">
      {/* SVG disaster scene background */}
      <div className="absolute inset-0 w-full h-full pointer-events-none">
        <svg
          viewBox="0 0 1920 1080"
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <filter id="hCloud" x="-20%" y="-20%" width="140%" height="140%">
              <feTurbulence type="fractalNoise" baseFrequency="0.008" numOctaves="6" seed="42" result="noise" />
              <feDisplacementMap in="SourceGraphic" in2="noise" scale="60" xChannelSelector="R" yChannelSelector="G" />
            </filter>
            <filter id="hFog">
              <feGaussianBlur stdDeviation="20" />
            </filter>
            <filter id="hGlow">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <filter id="hDebris">
              <feDropShadow dx="2" dy="4" stdDeviation="3" floodColor="#000" floodOpacity="0.5" />
            </filter>
            <linearGradient id="hSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0d1117" />
              <stop offset="30%" stopColor="#1a1e26" />
              <stop offset="60%" stopColor="#2a2020" />
              <stop offset="100%" stopColor="#1a1210" />
            </linearGradient>
            <linearGradient id="hGround" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3d2b1a" />
              <stop offset="100%" stopColor="#1a1008" />
            </linearGradient>
            <linearGradient id="hCrack" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#e8572a" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#3d2b1a" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="hBuildLeft" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#2a2420" />
              <stop offset="100%" stopColor="#1a1815" />
            </linearGradient>
            <linearGradient id="hBuildRight" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#1a1815" />
              <stop offset="100%" stopColor="#2a2420" />
            </linearGradient>
            <linearGradient id="hCollapsed" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#4a3a2a" />
              <stop offset="100%" stopColor="#2a1e14" />
            </linearGradient>
          </defs>

          {/* Sky */}
          <rect width="1920" height="1080" fill="url(#hSky)" />

          {/* Storm clouds */}
          <g filter="url(#hCloud)" opacity="0.6">
            <ellipse cx="300" cy="120" rx="350" ry="90" fill="#1e1a18" />
            <ellipse cx="800" cy="80" rx="400" ry="110" fill="#22201c" />
            <ellipse cx="1400" cy="100" rx="380" ry="95" fill="#1c1816" />
            <ellipse cx="1700" cy="160" rx="300" ry="80" fill="#201c1a" />
            <ellipse cx="550" cy="200" rx="280" ry="70" fill="#1a1614" />
            <ellipse cx="1100" cy="180" rx="320" ry="85" fill="#1e1a16" />
          </g>

          {/* Background building silhouettes */}
          <g opacity="0.35">
            <rect x="460" y="440" width="80" height="340" fill="#1a1614" />
            <rect x="560" y="400" width="60" height="380" fill="#161412" />
            <rect x="640" y="470" width="100" height="310" fill="#1a1614" />
            <rect x="760" y="420" width="70" height="360" fill="#141210" />
            <rect x="850" y="450" width="90" height="330" fill="#1a1614" />
            <rect x="960" y="410" width="65" height="370" fill="#161412" />
            <rect x="1040" y="460" width="85" height="320" fill="#1a1614" />
            <rect x="1140" y="430" width="75" height="350" fill="#141210" />
            <rect x="1230" y="470" width="95" height="310" fill="#1a1614" />
            <rect x="1340" y="440" width="60" height="340" fill="#161412" />
            <rect x="1415" y="460" width="50" height="320" fill="#1a1614" />
          </g>

          {/* Left building — damaged */}
          <path d="M120,350 L120,780 L420,780 L420,380 Z" fill="url(#hBuildLeft)" />
          <path d="M120,350 L135,330 L200,345 L250,320 L310,340 L370,315 L420,380 L420,350 L370,290 L310,310 L250,285 L200,310 L135,295 Z" fill="#2a2420" />
          <g opacity="0.5">
            {Array.from({ length: 30 }, (_, i) => (
              <rect
                key={i}
                x={145 + Math.floor(i / 5) * 45}
                y={390 + (i % 5) * 60}
                width="28"
                height="38"
                rx="1"
                fill={i % 2 === 0 ? "#0a0c0f" : "#1a2838"}
                opacity={0.6 + ((i * 7 + 13) % 100) / 100 * 0.3}
              />
            ))}
          </g>
          {/* Crack glow */}
          <g filter="url(#hGlow)" opacity="0.6">
            <path d="M250,350 L260,400 L255,440 L270,490 L265,530 L280,580" stroke="#e8572a" strokeWidth="1.5" fill="none" opacity="0.5" />
            <path d="M370,380 L365,430 L375,470 L368,520 L380,560" stroke="#e8572a" strokeWidth="1.2" fill="none" opacity="0.4" />
          </g>

          {/* Right building — partially collapsed */}
          <path d="M1480,320 L1480,780 L1750,780 L1750,360 Z" fill="url(#hBuildRight)" />
          <path d="M1480,320 L1500,305 L1560,325 L1620,300 L1680,320 L1720,310 L1750,360 L1750,340 L1720,280 L1680,290 L1620,270 L1560,295 L1500,275 Z" fill="#2a2622" />
          {/* Collapsed section */}
          <g filter="url(#hDebris)">
            <path d="M1750,520 L1800,560 L1850,540 L1920,580 L1920,780 L1750,780 Z" fill="url(#hCollapsed)" />
            <rect x="1760" y="560" width="45" height="30" rx="2" fill="#4a3e30" transform="rotate(-8,1782,575)" />
            <rect x="1810" y="545" width="55" height="25" rx="2" fill="#3a3028" transform="rotate(5,1837,557)" />
            <rect x="1785" y="600" width="60" height="35" rx="2" fill="#4a3e30" transform="rotate(-3,1815,617)" />
            <rect x="1845" y="570" width="50" height="28" rx="2" fill="#3a3028" transform="rotate(12,1880,584)" />
            <line x1="1780" y1="555" x2="1790" y2="610" stroke="#5a4a38" strokeWidth="2.5" opacity="0.6" />
            <line x1="1840" y1="540" x2="1860" y2="600" stroke="#5a4a38" strokeWidth="2" opacity="0.5" />
          </g>

          {/* Ground / cracked terrain */}
          <path d="M0,720 Q200,710 400,725 Q600,740 800,720 Q1000,700 1200,730 Q1400,760 1600,725 Q1800,700 1920,715 L1920,1080 L0,1080 Z" fill="url(#hGround)" />

          {/* Ground cracks */}
          <g filter="url(#hGlow)">
            <path d="M600,730 L650,760 L680,820 L700,880 L690,940 L720,1000 L710,1080" stroke="url(#hCrack)" strokeWidth="3" fill="none" />
            <path d="M650,760 L620,780 L590,830 L580,900" stroke="#e8572a" strokeWidth="1.5" fill="none" opacity="0.4" />
            <path d="M680,820 L730,840 L780,870 L810,920" stroke="#e8572a" strokeWidth="1.5" fill="none" opacity="0.3" />
            <path d="M1100,740 L1120,780 L1110,840 L1140,900 L1130,960 L1150,1020 L1140,1080" stroke="url(#hCrack)" strokeWidth="2.5" fill="none" />
            <path d="M1120,780 L1150,800 L1180,850" stroke="#e8572a" strokeWidth="1.2" fill="none" opacity="0.3" />
          </g>

          {/* Flood water */}
          <path
            d="M0,780 Q200,760 400,775 Q600,795 800,770 Q1000,750 1200,780 Q1400,810 1600,785 Q1800,760 1920,775 L1920,1080 L0,1080 Z"
            fill="#0e2830"
            opacity="0.75"
          />

          {/* Dust particles */}
          <g opacity="0.3">
            <circle cx="300" cy="500" r="40" fill="#8a7a60" />
            <circle cx="850" cy="550" r="35" fill="#8a7a60" />
            <circle cx="1200" cy="450" r="28" fill="#8a7a60" />
            <circle cx="1600" cy="500" r="38" fill="#8a7a60" />
          </g>

          {/* Atmosphere fog */}
          <rect x="0" y="650" width="1920" height="200" fill="#1a1e22" opacity="0.15" filter="url(#hFog)" />

          {/* Emergency light pulses */}
          <circle cx="270" cy="340" r="4" fill="#e8572a" opacity="0.9" />
          <circle cx="1600" cy="310" r="3.5" fill="#e8572a" opacity="0.8" />

          {/* Dark vignette edges */}
          <rect x="0" y="0" width="300" height="1080" fill="#0a0c0f" opacity="0.35" />
          <rect x="1620" y="0" width="300" height="1080" fill="#0a0c0f" opacity="0.35" />
        </svg>
      </div>

      {/* Rain canvas overlay */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 pointer-events-none z-10"
        aria-hidden="true"
      />

      {/* Dark overlay for readability */}
      <div
        className="absolute inset-0 pointer-events-none z-20"
        style={{
          background:
            "linear-gradient(180deg, rgba(10,12,15,0.35) 0%, rgba(10,12,15,0.15) 30%, rgba(10,12,15,0.5) 65%, rgba(10,12,15,0.95) 100%)",
        }}
      />

      {/* Hero content */}
      <div className="relative z-30 flex flex-col justify-center h-full px-[6vw]">
        <div className="flex items-start justify-between gap-12">
          {/* Left: main text */}
          <div className="max-w-[600px] flex-shrink-0">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-[rgba(232,87,42,0.15)] border border-[rgba(232,87,42,0.3)] px-4 py-1.5 rounded-full text-xs font-semibold text-[#ff6b3d] uppercase tracking-wider mb-6">
              <span className="w-2 h-2 rounded-full bg-[#e8572a] animate-pulse" />
              Sistema activo de emergencia
            </div>

            {/* Title */}
            <h1 className="font-['Bebas_Neue',sans-serif] text-[clamp(2.5rem,6vw,5.5rem)] leading-[0.95] tracking-[2px] mb-5">
              CUANDO EL<br />
              DESASTRE <span className="text-[#e8572a]">GOLPEA</span>,<br />
              NOS LEVANTAMOS
            </h1>

            {/* Subtitle */}
            <p className="text-[clamp(0.9rem,1.5vw,1.1rem)] font-light text-[#8a8578] max-w-[480px] leading-relaxed mb-8">
              Registro unificado de personas afectadas, hospitales operativos
              y centros de acopio. Información en tiempo real para coordinar
              la ayuda donde más se necesita.
            </p>

            {/* Actions */}
            <div className="flex flex-wrap gap-3">
              <Button
                variant="secondary"
                size="lg"
                className="!bg-[#e8572a] !text-white hover:!bg-[#ff6b3d] !border-none"
                onClick={() => document.getElementById("reporte-rapido")?.scrollIntoView({ behavior: "smooth" })}
              >
                Registrar Afectado
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="!border-[rgba(240,236,228,0.25)] !text-[#f0ece4] hover:!bg-[rgba(240,236,228,0.1)]"
                onClick={() => {
                  const map = document.querySelector("[class*='py-16']");
                  map?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                Ver Centros de Ayuda
              </Button>
            </div>
          </div>

          {/* Right: floating live stats */}
          <div className="hidden lg:flex flex-col gap-3 min-w-[220px] pt-16">
            <div className="backdrop-blur-md bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.06)] rounded-xl px-5 py-4 animate-[fadeIn_0.6s_ease-out]">
              <p className="text-[#e8572a] text-2xl font-bold font-['Bebas_Neue',sans-serif] tracking-wide">15,420+</p>
              <p className="text-[#8a8578] text-xs font-medium mt-0.5">Víctimas Atendidas</p>
              <div className="mt-2 h-1 bg-[rgba(232,87,42,0.15)] rounded-full overflow-hidden">
                <div className="h-full w-3/4 bg-[#e8572a] rounded-full animate-pulse" />
              </div>
            </div>

            <div className="backdrop-blur-md bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.06)] rounded-xl px-5 py-4 animate-[fadeIn_0.8s_ease-out]">
              <p className="text-[#f0ece4] text-2xl font-bold font-['Bebas_Neue',sans-serif] tracking-wide">124</p>
              <p className="text-[#8a8578] text-xs font-medium mt-0.5">Centros Activos</p>
              <div className="mt-2 h-1 bg-[rgba(255,255,255,0.06)] rounded-full overflow-hidden">
                <div className="h-full w-2/5 bg-[#f0ece4]/40 rounded-full" />
              </div>
            </div>

            <div className="backdrop-blur-md bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.06)] rounded-xl px-5 py-4 animate-[fadeIn_1s_ease-out]">
              <p className="text-[#f0ece4] text-2xl font-bold font-['Bebas_Neue',sans-serif] tracking-wide">3,850</p>
              <p className="text-[#8a8578] text-xs font-medium mt-0.5">Voluntarios Registrados</p>
              <div className="mt-2 h-1 bg-[rgba(255,255,255,0.06)] rounded-full overflow-hidden">
                <div className="h-full w-2/6 bg-[#f0ece4]/40 rounded-full" />
              </div>
            </div>

            <div className="backdrop-blur-md bg-[rgba(255,255,255,0.04)] border border-[rgba(255,255,255,0.06)] rounded-xl px-5 py-3 animate-[fadeIn_1.2s_ease-out] mt-1">
              <div className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#22c55e] animate-pulse" />
                <p className="text-[#8a8578] text-xs">Red de respuesta activa</p>
              </div>
              <p className="text-[#8a8578]/60 text-[10px] mt-1">Actualizado hace 2 min</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
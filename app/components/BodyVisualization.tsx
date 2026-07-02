/**
 * BodyVisualization.tsx
 *
 * SVG avatar dinámico que representa a la persona según los datos del reporte.
 * Inspirado en el estilo clean flat del ejemplo del usuario.
 */

import { useMemo } from "react";

// ─── Tipos ────────────────────────────────────────────────────────────────────

interface Props {
  firstName?: string;
  lastName?: string;
  age?: string;
  gender?: string;
  height?: string;
  build?: string;
  skinColor?: string;
  distinguishingMarks?: string;
}

// ─── Mapeo de colores de piel ──────────────────────────────────────────────────

const SKIN: Record<string, string> = {
  Blanca: "#f5d0b0",
  Trigueña: "#c68e5a",
  Morena: "#8d5524",
  Negra: "#3d1e0a",
};

// ─── Parseo de marcas ─────────────────────────────────────────────────────────

interface Marks {
  hair: "short" | "long" | "bald" | "none";
  glasses: boolean;
  beard: boolean;
  mustache: boolean;
  shirtColor: string;
  pantsColor: string;
  hasShoes: boolean;
  extras: string[];
}

function parse(text: string): Marks {
  const l = text.toLowerCase();
  return {
    hair: l.includes("calvo") ? "bald" : l.includes("cabello larg") ? "long" : l.includes("cabello cort") ? "short" : "short",
    glasses: l.includes("gafas") || l.includes("lentes"),
    beard: l.includes("barba"),
    mustache: l.includes("bigote"),
    shirtColor: l.includes("blanc") ? "#f5f0e8" : l.includes("azul") ? "#3b6ea0" : l.includes("negr") ? "#2a2a2a" : l.includes("roj") ? "#b84040" : l.includes("osc") ? "#3a3a3a" : "#e8e0d8",
    pantsColor: l.includes("azul") ? "#2a4a6e" : l.includes("negr") ? "#222" : l.includes("blanc") ? "#d8d0c8" : "#3a4a5a",
    hasShoes: l.includes("zapatos") || l.includes("zapatillas") || l.includes("botas"),
    extras: ["Tatuajes", "Cicatriz", "Mochila", "Bolso", "Gorra", "Casco", "Bufanda"].filter((e) => l.includes(e.toLowerCase())),
  };
}

// ─── Hair color determinístico ────────────────────────────────────────────────

function hairCol(seed: string): string {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = seed.charCodeAt(i) + ((h << 5) - h);
  return ["#1b1b1b", "#2c1810", "#4a2814", "#8b6b40", "#c4a882"][Math.abs(h) % 5];
}

// ─── Componente ───────────────────────────────────────────────────────────────

export function BodyVisualization({
  firstName, lastName, age, gender, height, build, skinColor = "Trigueña", distinguishingMarks = "",
}: Props) {
  const skin = SKIN[skinColor] || SKIN.Trigueña;
  const marks = useMemo(() => parse(distinguishingMarks), [distinguishingMarks]);
  const hair = useMemo(() => hairCol(distinguishingMarks + (gender || "")), [distinguishingMarks, gender]);

  const fullName = [firstName, lastName].filter(Boolean).join(" ") || "Nombre no disponible";
  const genderLabel = gender === "male" ? "Hombre" : gender === "female" ? "Mujer" : "";
  const ageLabel = age ? `${age} años` : "";

  // Proporciones según complexión
  const bw = build === "Delgado" ? 0.88 : build === "Robusto" ? 1.12 : 1;
  const bh = height === "Bajo" ? 0.85 : height === "Alto" ? 1.12 : 1;

  // Características para la leyenda
  const traits: string[] = [];
  if (marks.hair === "long") traits.push("Cabello largo");
  else if (marks.hair === "short") traits.push("Cabello corto");
  else if (marks.hair === "bald") traits.push("Calvo");
  if (marks.glasses) traits.push("Gafas");
  if (marks.beard) traits.push("Barba");
  if (marks.mustache) traits.push("Bigote");
  traits.push(...marks.extras);

  return (
    <div className="flex flex-col items-center">
      <svg width="320" height="520" viewBox="0 0 320 520" xmlns="http://www.w3.org/2000/svg">
        {/* Fondo */}
        <rect width="320" height="520" fill="#f5f5f5" rx="12" />

        {/* Nombre */}
        <text x="160" y="30" textAnchor="middle" fontSize="16" fontFamily="Arial, sans-serif" fontWeight="bold" fill="#1a1a1a">
          {fullName.length > 28 ? fullName.slice(0, 26) + "…" : fullName}
        </text>

        {/* Edad / Género */}
        <text x="160" y="50" textAnchor="middle" fontSize="13" fontFamily="Arial, sans-serif" fill="#666">
          {[genderLabel, ageLabel].filter(Boolean).join(" · ") || "Datos no disponibles"}
        </text>

        <g transform={`translate(0, ${10 * (1 - bh)}) scale(${bw * bh}) translate(${160 * (1 - bw * bh) / (bw * bh)}, 0)`}>
          {/* ── CABEZA ── */}
          <ellipse cx="160" cy="120" rx="45" ry="55" fill={skin} />

          {/* Cabello */}
          {marks.hair === "short" && (
            <path d="M115 105 C120 55 200 55 205 105 L205 95 C195 55 125 55 115 95 Z" fill={hair} />
          )}
          {marks.hair === "long" && (
            <>
              <path d="M115 105 C120 50 200 50 205 105 L205 95 C195 50 125 50 115 95 Z" fill={hair} />
              <path d="M108 80 Q92 140 90 180 Q88 190 92 185 Q98 150 112 100" fill={hair} />
              <path d="M212 80 Q228 140 230 180 Q232 190 228 185 Q222 150 208 100" fill={hair} />
            </>
          )}
          {marks.hair === "bald" && (
            <ellipse cx="160" cy="90" rx="40" ry="25" fill={skin} opacity="0.7" />
          )}

          {/* Orejas */}
          <ellipse cx="112" cy="122" rx="7" ry="10" fill={skin} />
          <ellipse cx="208" cy="122" rx="7" ry="10" fill={skin} />

          {/* Gafas */}
          {marks.glasses && (
            <>
              <rect x="130" y="110" width="22" height="16" rx="3" fill="none" stroke="#333" strokeWidth="2" />
              <rect x="168" y="110" width="22" height="16" rx="3" fill="none" stroke="#333" strokeWidth="2" />
              <line x1="152" y1="118" x2="168" y2="118" stroke="#333" strokeWidth="2" />
              <line x1="130" y1="116" x2="108" y2="112" stroke="#333" strokeWidth="1.5" />
              <line x1="190" y1="116" x2="212" y2="112" stroke="#333" strokeWidth="1.5" />
            </>
          )}

          {/* Ojos */}
          <circle cx="141" cy="120" r="2.5" fill="#1a1a1a" />
          <circle cx="179" cy="120" r="2.5" fill="#1a1a1a" />
          {!marks.glasses && (
            <>
              <path d="M132 113 Q141 110 150 113" stroke="#1a1a1a" strokeWidth="1" fill="none" />
              <path d="M170 113 Q179 110 188 113" stroke="#1a1a1a" strokeWidth="1" fill="none" />
            </>
          )}

          {/* Nariz */}
          <line x1="160" y1="122" x2="160" y2="140" stroke="#9b6b43" strokeWidth="1.5" />
          <path d="M155 140 Q160 144 165 140" fill="none" stroke="#9b6b43" strokeWidth="1" />

          {/* Boca */}
          <path d="M148 150 Q160 156 172 150" stroke="#8a4d3b" strokeWidth="1.5" fill="none" />

          {/* Barba */}
          {marks.beard && (
            <path d="M126 145 Q160 195 194 145 L194 170 Q160 210 126 170 Z" fill={hair} opacity="0.7" />
          )}

          {/* Bigote */}
          {marks.mustache && (
            <path d="M142 146 Q150 141 158 145 Q166 141 174 146 Q178 148 174 150 Q166 148 158 152 Q150 148 142 150 Q138 148 142 146 Z" fill={hair} opacity="0.8" />
          )}

          {/* Cuello */}
          <rect x="148" y="170" width="24" height="20" fill={skin} />

          {/* Camisa */}
          <path d="M105 195 L215 195 L235 330 L85 330 Z" fill={marks.shirtColor} stroke="#ccc" strokeWidth="0.5" />
          {/* Cuello camisa */}
          <polygon points="145,195 160,218 175,195" fill={darken(marks.shirtColor, 25)} />

          {/* Brazos */}
          <rect x="72" y="200" width="18" height="110" rx="8" fill={skin} />
          <rect x="230" y="200" width="18" height="110" rx="8" fill={skin} />
          {/* Mangas */}
          <rect x="72" y="200" width="18" height="35" rx="8" fill={marks.shirtColor} stroke="#ccc" strokeWidth="0.3" />
          <rect x="230" y="200" width="18" height="35" rx="8" fill={marks.shirtColor} stroke="#ccc" strokeWidth="0.3" />

          {/* Pantalón / Mono */}
          <rect x="110" y="330" width="45" height="120" fill={marks.pantsColor} />
          <rect x="165" y="330" width="45" height="120" fill={marks.pantsColor} />

          {/* Zapatos */}
          {marks.hasShoes ? (
            <>
              <rect x="105" y="450" width="55" height="18" rx="5" fill="#1a1a1a" />
              <rect x="160" y="450" width="55" height="18" rx="5" fill="#1a1a1a" />
            </>
          ) : (
            <>
              <ellipse cx="132" cy="458" rx="22" ry="8" fill={skin} />
              <ellipse cx="188" cy="458" rx="22" ry="8" fill={skin} />
            </>
          )}
        </g>

        {/* Información de piel */}
        <text x="20" y="488" fontSize="12" fontFamily="Arial, sans-serif" fill="#666">
          Piel: {skinColor}
        </text>

        {/* Características detectadas */}
        <text x="20" y="505" fontSize="12" fontFamily="Arial, sans-serif" fill="#666">
          {traits.length > 0 ? traits.join(" · ") : "Sin características adicionales"}
        </text>
      </svg>
    </div>
  );
}

function darken(hex: string, amount: number): string {
  const n = parseInt(hex.replace("#", ""), 16);
  const r = Math.max((n >> 16) - amount, 0);
  const g = Math.max(((n >> 8) & 0xff) - amount, 0);
  const b = Math.max((n & 0xff) - amount, 0);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}

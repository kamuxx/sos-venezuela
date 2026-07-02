import { useMemo } from "react";

// ─── Catálogo de partes del cuerpo ───────────────────────────────

export const BODY_PARTS = [
  "Cabeza",
  "Cuello",
  "Hombro derecho",
  "Hombro izquierdo",
  "Tórax",
  "Abdomen",
  "Espalda",
  "Pelvis",
  "Brazo derecho",
  "Brazo izquierdo",
  "Antebrazo derecho",
  "Antebrazo izquierdo",
  "Mano derecha",
  "Mano izquierda",
  "Pierna derecha",
  "Pierna izquierda",
  "Pie derecho",
  "Pie izquierdo",
] as const;

export type BodyPart = (typeof BODY_PARTS)[number];

// ─── Props ───────────────────────────────────────────────────────

interface Props {
  value: string[];
  onChange: (parts: string[]) => void;
  readonly?: boolean;
}

// ─── Zonas SVG: [id, etiqueta, path] ───────────────────────────

// Escala: viewBox="0 0 240 520"
type Zone = [string, string, string];

const FRONT_ZONES: Zone[] = [
  [
    "Cabeza",
    "Cabeza",
    "M120,45 C100,45 88,65 88,90 C88,112 100,130 120,130 C140,130 152,112 152,90 C152,65 140,45 120,45 Z",
  ],
  [
    "Cuello",
    "Cuello",
    "M112,130 L128,130 L130,150 L110,150 Z",
  ],
  [
    "Hombro izquierdo",
    "H. Izq.",
    "M58,150 L90,150 L85,168 L48,165 Z",
  ],
  [
    "Hombro derecho",
    "H. Der.",
    "M150,150 L182,150 L192,165 L155,168 Z",
  ],
  [
    "Tórax",
    "Tórax",
    "M90,150 L150,150 L155,210 L145,240 L95,240 L85,210 Z",
  ],
  [
    "Abdomen",
    "Abdomen",
    "M95,240 L145,240 L150,290 L90,290 Z",
  ],
  [
    "Pelvis",
    "Pelvis",
    "M90,290 L150,290 L160,330 L140,340 L100,340 L80,330 Z",
  ],
  [
    "Brazo izquierdo",
    "Brazo izq.",
    "M48,168 L82,172 L76,240 L36,230 Z",
  ],
  [
    "Brazo derecho",
    "Brazo der.",
    "M158,172 L192,168 L204,230 L164,240 Z",
  ],
  [
    "Antebrazo izquierdo",
    "Ant. izq.",
    "M36,230 L76,240 L68,310 L30,295 Z",
  ],
  [
    "Antebrazo derecho",
    "Ant. der.",
    "M164,240 L204,230 L210,295 L172,310 Z",
  ],
  [
    "Mano izquierda",
    "Mano izq.",
    "M30,295 L68,310 L64,330 L26,315 Z",
  ],
  [
    "Mano derecha",
    "Mano der.",
    "M172,310 L210,295 L214,315 L176,330 Z",
  ],
  [
    "Pierna izquierda",
    "Pierna izq.",
    "M100,340 L140,340 L136,440 L96,440 Z",
  ],
  [
    "Pierna derecha",
    "Pierna der.",
    "M140,340 L160,330 L164,440 L144,440 Z",
  ],
  [
    "Pie izquierdo",
    "Pie izq.",
    "M96,440 L136,440 L140,460 L86,460 Z",
  ],
  [
    "Pie derecho",
    "Pie der.",
    "M144,440 L164,440 L174,460 L140,460 Z",
  ],
];

const BACK_ZONES: Zone[] = [
  [
    "Cabeza",
    "Cabeza",
    "M120,45 C100,45 88,65 88,90 C88,112 100,130 120,130 C140,130 152,112 152,90 C152,65 140,45 120,45 Z",
  ],
  [
    "Cuello",
    "Cuello",
    "M112,130 L128,130 L130,152 L110,152 Z",
  ],
  [
    "Hombro izquierdo",
    "H. Izq.",
    "M58,152 L90,152 L85,170 L48,167 Z",
  ],
  [
    "Hombro derecho",
    "H. Der.",
    "M150,152 L182,152 L192,167 L155,170 Z",
  ],
  [
    "Espalda",
    "Espalda",
    "M90,152 L150,152 L155,230 L145,300 L95,300 L85,230 Z",
  ],
  [
    "Pelvis",
    "Pelvis",
    "M90,300 L150,300 L160,330 L140,340 L100,340 L80,330 Z",
  ],
  [
    "Brazo izquierdo",
    "Brazo izq.",
    "M48,170 L82,174 L76,242 L36,232 Z",
  ],
  [
    "Brazo derecho",
    "Brazo der.",
    "M158,174 L192,170 L204,232 L164,242 Z",
  ],
  [
    "Antebrazo izquierdo",
    "Ant. izq.",
    "M36,232 L76,242 L68,312 L30,297 Z",
  ],
  [
    "Antebrazo derecho",
    "Ant. der.",
    "M164,242 L204,232 L210,297 L172,312 Z",
  ],
  [
    "Mano izquierda",
    "Mano izq.",
    "M30,297 L68,312 L64,332 L26,317 Z",
  ],
  [
    "Mano derecha",
    "Mano der.",
    "M172,312 L210,297 L214,317 L176,332 Z",
  ],
  [
    "Pierna izquierda",
    "Pierna izq.",
    "M100,340 L140,340 L136,440 L96,440 Z",
  ],
  [
    "Pierna derecha",
    "Pierna der.",
    "M140,340 L160,330 L164,440 L144,440 Z",
  ],
  [
    "Pie izquierdo",
    "Pie izq.",
    "M96,440 L136,440 L140,460 L86,460 Z",
  ],
  [
    "Pie derecho",
    "Pie der.",
    "M144,440 L164,440 L174,460 L140,460 Z",
  ],
];

// ─── Zonas que existen en ambas vistas ──────────────────────────
// Mapa para sincronizar: partes que se comparten entre front/back
const SHARED_SYNC = new Set([
  "Cabeza", "Cuello", "Pelvis", "Hombro derecho", "Hombro izquierdo",
  "Brazo derecho", "Brazo izquierdo", "Antebrazo derecho", "Antebrazo izquierdo",
  "Mano derecha", "Mano izquierda", "Pierna derecha", "Pierna izquierda",
  "Pie derecho", "Pie izquierdo",
]);

// ─── Componente ──────────────────────────────────────────────────

export default function BodyPartSelector({ value, onChange, readonly = false }: Props) {
  const selected = useMemo(() => new Set(value), [value]);

  const toggle = (part: string) => {
    if (readonly) return;
    const updated = selected.has(part)
      ? value.filter((p) => p !== part)
      : [...value, part];
    onChange(updated);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative">
        <svg
          width="200"
          height="440"
          viewBox="60 40 130 430"
          xmlns="http://www.w3.org/2000/svg"
          className="select-none"
        >
          {/* Silueta de fondo (guía) */}
          <g opacity="0.04" fill="none" stroke="currentColor" strokeWidth="1">
            {/* Contorno del cuerpo */}
            <path d="M120,45 C100,45 88,65 88,90 C88,112 100,130 120,130 L130,150 L150,150 L155,210 L150,290 L160,330 L164,440 L140,460 L86,460 L96,440 L100,340 L90,290 L85,210 L90,150 L110,150 L112,130 C120,130 140,130 152,112 C152,90 140,65 120,45 Z" />
            {/* Brazos */}
            <path d="M90,150 L48,165 L36,230 L30,295 L26,315 L64,332 L76,310 L82,172" />
            <path d="M150,150 L192,165 L204,230 L210,295 L214,315 L176,332 L172,310 L158,172" />
          </g>

          {/* Zonas clickeables - Front */}
          {FRONT_ZONES.map(([id, label, d]) => {
            const isSel = selected.has(id);
            return (
              <g
                key={id}
                onClick={() => toggle(id)}
                className={readonly ? "" : "cursor-pointer"}
                role="button"
                aria-label={id}
                style={{ transition: "opacity 0.15s" }}
              >
                <path
                  d={d}
                  fill={isSel ? "#e53935" : "transparent"}
                  fillOpacity={isSel ? 0.35 : 0}
                  stroke={isSel ? "#e53935" : "#94a3b8"}
                  strokeWidth={isSel ? 2 : 1}
                  strokeOpacity={isSel ? 1 : 0.3}
                  className="transition-all duration-150"
                  onMouseEnter={(e) => {
                    if (!readonly) {
                      (e.currentTarget as SVGPathElement).style.strokeOpacity = "0.7";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!readonly && !isSel) {
                      (e.currentTarget as SVGPathElement).style.strokeOpacity = "0.3";
                    }
                  }}
                />
                {/* Label para zonas grandes */}
                {(id === "Cabeza" || id === "Tórax" || id === "Abdomen" || id === "Espalda" || id === "Pierna izquierda" || id === "Pierna derecha") && (
                  <text
                    x={(() => {
                      const bbox = getApproxCenter(d);
                      return bbox.cx;
                    })()}
                    y={(() => {
                      const bbox = getApproxCenter(d);
                      return bbox.cy;
                    })()}
                    textAnchor="middle"
                    dy="0.35em"
                    fontSize="9"
                    fontFamily="system-ui, sans-serif"
                    fill={isSel ? "#e53935" : "#64748b"}
                    fontWeight={isSel ? "bold" : "normal"}
                    style={{ pointerEvents: "none" }}
                  >
                    {isSel ? "✓" : label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Lista de partes seleccionadas */}
      {value.length > 0 && (
        <div className="flex flex-wrap gap-1.5 justify-center">
          {value.map((part) => (
            <button
              key={part}
              type="button"
              onClick={() => toggle(part)}
              disabled={readonly}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-body-xs font-medium border transition-all ${
                readonly
                  ? "bg-error/10 border-error/20 text-error cursor-default"
                  : "bg-error/10 border-error/20 text-error hover:bg-error/20"
              }`}
            >
              <span className="material-icons text-xs">close</span>
              {part}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Helper: centro aproximado de un path SVG simple ────────────

function getApproxCenter(d: string): { cx: number; cy: number } {
  // Extraer coordenadas numéricas del path
  const nums = d.match(/[\d.]+/g)?.map(Number) || [];
  if (nums.length < 2) return { cx: 120, cy: 200 };

  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (let i = 0; i < nums.length - 1; i += 2) {
    const x = nums[i];
    const y = nums[i + 1];
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }

  return {
    cx: Math.round((minX + maxX) / 2),
    cy: Math.round((minY + maxY) / 2),
  };
}

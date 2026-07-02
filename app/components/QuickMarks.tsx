/**
 * QuickMarks.tsx
 *
 * Chips de señas particulares para agilizar el registro.
 * Cada chip agrega o quita su texto del textarea.
 * El textarea sigue siendo editable para contenido custom.
 */

import { useState } from "react";

// ─── Categorías y marcas ──────────────────────────────────────────────────────

interface Mark {
  label: string;
  keywords: string[]; // para matching al remover
}

interface Category {
  name: string;
  icon: string;
  marks: Mark[];
}

const CATEGORIES: Category[] = [
  {
    name: "Prenda superior",
    icon: "checkroom",
    marks: [
      { label: "Camisa blanca", keywords: ["camisa blanc"] },
      { label: "Camisa azul", keywords: ["camisa azul"] },
      { label: "Camisa negra", keywords: ["camisa negr"] },
      { label: "Camisa roja", keywords: ["camisa roj"] },
      { label: "Franela blanca", keywords: ["franela blanc"] },
      { label: "Franela oscura", keywords: ["franela oscur", "franela negr"] },
      { label: "Chemise", keywords: ["chemise"] },
      { label: "Chaqueta", keywords: ["chaqueta"] },
      { label: "Suéter", keywords: ["suéter", "sueter"] },
    ],
  },
  {
    name: "Prenda inferior",
    icon: "screenshot_region",
    marks: [
      { label: "Jean azul", keywords: ["jean azul"] },
      { label: "Jean negro", keywords: ["jean negr"] },
      { label: "Mono", keywords: ["mono"] },
      { label: "Short", keywords: ["short"] },
      { label: "Falda", keywords: ["falda"] },
      { label: "Jogging", keywords: ["jogging"] },
      { label: "Bermuda", keywords: ["bermuda"] },
    ],
  },
  {
    name: "Calzado",
    icon: "steps",
    marks: [
      { label: "Zapatos", keywords: ["zapatos"] },
      { label: "Zapatillas", keywords: ["zapatillas", "tenis"] },
      { label: "Sandalias", keywords: ["sandalias", "cholas"] },
      { label: "Botas", keywords: ["botas"] },
    ],
  },
  {
    name: "Físico / Señas",
    icon: "face",
    marks: [
      { label: "Tatuajes visibles", keywords: ["tatuaj"] },
      { label: "Cicatriz", keywords: ["cicatriz"] },
      { label: "Barba", keywords: ["barba"] },
      { label: "Bigote", keywords: ["bigote"] },
      { label: "Cabello largo", keywords: ["cabello larg"] },
      { label: "Cabello corto", keywords: ["cabello cort"] },
      { label: "Calvo", keywords: ["calvo"] },
      { label: "Gafas / Lentes", keywords: ["gafas", "lentes"] },
      { label: "Embarazada", keywords: ["embarazada"] },
    ],
  },
  {
    name: "Accesorios",
    icon: "backpack",
    marks: [
      { label: "Mochila", keywords: ["mochila"] },
      { label: "Bolso", keywords: ["bolso"] },
      { label: "Casco", keywords: ["casco"] },
      { label: "Gorra", keywords: ["gorra"] },
      { label: "Bufanda", keywords: ["bufanda"] },
    ],
  },
];

// ─── Utils ────────────────────────────────────────────────────────────────────

/** Determina si una marca está presente en el texto */
function isMarkActive(text: string, mark: Mark): boolean {
  const lower = text.toLowerCase();
  return mark.keywords.some((kw) => lower.includes(kw));
}

/** Agrega una marca al texto respetando comas */
function addMark(text: string, mark: Mark): string {
  const trimmed = text.trim();
  if (!trimmed) return mark.label;
  // Si ya termina en coma o punto, agrega directo
  if (/[,.\s]$/.test(trimmed)) return `${trimmed} ${mark.label}`;
  return `${trimmed}, ${mark.label}`;
}

/** Elimina una marca del texto */
function removeMark(text: string, mark: Mark): string {
  let result = text;
  for (const kw of mark.keywords) {
    // Regex: palabra clave con posible coma/punto después, case-insensitive
    const regex = new RegExp(
      `(?:,\\s*)?${escapeRegex(kw)}\\w*(?:\\.|,|\\s|$)`,
      "gi"
    );
    result = result.replace(regex, "").trim();
    // Limpia comas dobles o espacios residuales
    result = result.replace(/,{2,}/g, ",").replace(/,\s*,/g, ",").replace(/^,|,$/g, "").trim();
  }
  return result;
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// ─── Componente ───────────────────────────────────────────────────────────────

interface QuickMarksProps {
  value: string;
  onChange: (value: string) => void;
}

export function QuickMarks({ value, onChange }: QuickMarksProps) {
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const handleToggle = (categoryIdx: number, markIdx: number) => {
    const mark = CATEGORIES[categoryIdx].marks[markIdx];
    if (isMarkActive(value, mark)) {
      onChange(removeMark(value, mark));
    } else {
      onChange(addMark(value, mark));
    }
  };

  const toggleCategory = (name: string) => {
    setCollapsed((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  return (
    <div className="space-y-3 mb-3">
      <p className="text-label-sm font-semibold text-on-surface-variant flex items-center gap-1">
        <span className="material-icons text-base">bolt</span>
        Marcas rápidas — haz clic para agregar o quitar
      </p>

      <div className="space-y-2">
        {CATEGORIES.map((cat, ci) => {
          const isCollapsed = collapsed[cat.name] ?? false;

          return (
            <div key={cat.name}>
              <button
                type="button"
                onClick={() => toggleCategory(cat.name)}
                className="flex items-center gap-1 text-body-xs font-semibold text-on-surface-variant/70 hover:text-on-surface transition-colors w-full text-left"
              >
                <span className="material-icons text-sm">{isCollapsed ? "chevron_right" : "expand_more"}</span>
                <span className="material-icons text-sm">{cat.icon}</span>
                {cat.name}
              </button>

              {!isCollapsed && (
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {cat.marks.map((mark, mi) => {
                    const active = isMarkActive(value, mark);
                    return (
                      <button
                        key={mark.label}
                        type="button"
                        onClick={() => handleToggle(ci, mi)}
                        className={`px-2.5 py-1 rounded-full text-body-xs font-medium border transition-all ${
                          active
                            ? "bg-primary/10 border-primary text-primary shadow-sm"
                            : "bg-surface-container-high/50 border-outline/10 text-on-surface-variant hover:border-outline/30 hover:text-on-surface"
                        }`}
                      >
                        {active && (
                          <span className="material-icons text-xs align-middle mr-0.5">check</span>
                        )}
                        {mark.label}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Hook para usar QuickMarks con un textarea ────────────────────────────────

/**
 * Integración rápida: usa este hook para conectar QuickMarks a un textarea.
 *
 * @example
 *   const { marksValue, setMarksValue, marksProps } = useQuickMarks();
 *   // ...
 *   <QuickMarks {...marksProps} />
 *   <Textarea value={marksValue} onChange={(e) => setMarksValue(e.target.value)} />
 */
export function useQuickMarks(initialValue = "") {
  const [marksValue, setMarksValue] = useState(initialValue);

  const marksProps: QuickMarksProps = {
    value: marksValue,
    onChange: setMarksValue,
  };

  return { marksValue, setMarksValue, marksProps };
}

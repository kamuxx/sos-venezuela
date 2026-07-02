/**
 * LocationSelect.tsx
 *
 * Dropdowns en cascada: Estado → Municipio → Parroquia
 * Carga datos desde venezuela-locations.json
 * Soporta auto-selección desde geolocalización (Nominatim).
 */

import { useState, useEffect, useMemo } from "react";
import locationsData from "@/data/venezuela-locations.json";

// ─── Tipos ────────────────────────────────────────────────────────────────────

interface LocationData {
  state: string;
  municipalities: string[];
}

interface LocationSelectProps {
  state: string;
  municipality: string;
  onChange: (state: string, municipality: string) => void;
}

// ─── Normalizar nombre para matching ──────────────────────────────────────────

function normalize(name: string): string {
  return name
    .toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");
}

// ─── Componente ───────────────────────────────────────────────────────────────

export function LocationSelect({ state: currentState, municipality: currentMunicipality, onChange }: LocationSelectProps) {
  const data = locationsData as LocationData[];

  const states = useMemo(() => data.map((d) => d.state), [data]);

  const municipalities = useMemo(() => {
    const selected = data.find((d) => d.state === currentState);
    return selected?.municipalities || [];
  }, [data, currentState]);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div className="space-y-1">
        <label className="text-body-xs text-on-surface-variant font-semibold">Estado</label>
        <select
          value={currentState}
          onChange={(e) => onChange(e.target.value, "")}
          className="w-full px-3 py-2 rounded-lg border border-outline/20 bg-surface text-body-sm text-on-surface focus:outline-2 focus:outline-primary transition-colors"
        >
          <option value="">Selecciona un estado</option>
          {states.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </div>

      <div className="space-y-1">
        <label className="text-body-xs text-on-surface-variant font-semibold">Municipio</label>
        <select
          value={currentMunicipality}
          onChange={(e) => onChange(currentState, e.target.value)}
          disabled={!currentState}
          className="w-full px-3 py-2 rounded-lg border border-outline/20 bg-surface text-body-sm text-on-surface focus:outline-2 focus:outline-primary transition-colors disabled:opacity-50"
        >
          <option value="">{currentState ? "Selecciona un municipio" : "Primero selecciona un estado"}</option>
          {municipalities.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
      </div>
    </div>
  );
}

// ─── Buscar estado/municipio desde texto de Nominatim ─────────────────────────

interface GeoMatch {
  state: string;
  municipality: string;
}

/**
 * Intenta encontrar estado y municipio desde los datos de geolocalización.
 *
 * @param stateText  Ej: "Estado Miranda", "Miranda", "Edo. Miranda"
 * @param cityText   Ej: "Municipio Zamora", "Parroquia Guatire", "Guarenas"
 */
export function matchLocation(stateText?: string, cityText?: string): GeoMatch {
  const data = locationsData as LocationData[];

  const result: GeoMatch = { state: "", municipality: "" };

  if (!stateText) return result;

  const stateNorm = normalize(stateText).replace(/^estado|^edo\s*/i, "").trim();

  // Buscar estado
  const matchedState = data.find((d) => {
    const dNorm = normalize(d.state);
    return dNorm === stateNorm || dNorm.includes(stateNorm) || stateNorm.includes(dNorm);
  });

  if (matchedState) {
    result.state = matchedState.state;

    // Buscar municipio dentro del estado
    if (cityText) {
      const cityNorm = normalize(cityText).replace(/^municipio|^parroquia\s*/i, "").trim();
      const matchedMun = matchedState.municipalities.find((m) => {
        const mNorm = normalize(m);
        return mNorm === cityNorm || cityNorm.includes(mNorm) || mNorm.includes(cityNorm);
      });
      if (matchedMun) result.municipality = matchedMun;
    }
  }

  return result;
}

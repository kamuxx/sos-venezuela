import { useState, useCallback } from "react";
import type { SearchResult, UnifiedPerson } from "@/context/DataContext";

// ─── State ──────────────────────────────────────────────────────

interface LookupState {
  /** Cédula consultada */
  cedula: string;
  /** Resultado completo (todas las fuentes) */
  result: SearchResult | null;
  /** Paciente seleccionable (primer match) */
  patient: (UnifiedPerson & { hospitalized?: boolean }) | null;
  /** Para auto-fill en formulario */
  autoFill: {
    firstName: string;
    lastName: string;
    cedula: string;
  } | null;
  loading: boolean;
  error: string | null;
}

const INITIAL: LookupState = {
  cedula: "",
  result: null,
  patient: null,
  autoFill: null,
  loading: false,
  error: null,
};

// ─── Hook ───────────────────────────────────────────────────────

interface UseLookupParams {
  searchByCedula: (cedula: string) => SearchResult | null;
  findPatientByCedula: (cedula: string) => { firstName?: string; lastName?: string } | undefined;
}

export function usePatientLookup({
  searchByCedula,
  findPatientByCedula,
}: UseLookupParams) {
  const [state, setState] = useState<LookupState>(INITIAL);

  const lookup = useCallback(
    (cedula: string) => {
      const raw = cedula.trim();
      if (!raw) {
        setState(INITIAL);
        return;
      }

      setState((s) => ({ ...s, loading: true, error: null }));

      // La búsqueda es síncrona en localStorage — pero mantenemos la
      // interfaz con loading para que sea preparada para API futura.
      try {
        const result = searchByCedula(raw);

        if (!result || result.matches.length === 0) {
          setState({
            ...INITIAL,
            cedula: raw,
            loading: false,
            error: "No se encontraron registros para esta cédula",
          });
          return;
        }

        const first = result.matches[0];

        // Verificar si ya existe como paciente hospitalizado
        const existingPatient = findPatientByCedula(raw);
        const hospitalized = !!existingPatient;

        setState({
          cedula: raw,
          result,
          patient: { ...first, hospitalized },
          autoFill: {
            firstName: first.firstName || "",
            lastName: first.lastName || "",
            cedula: first.cedula,
          },
          loading: false,
          error: null,
        });
      } catch {
        setState({
          ...INITIAL,
          cedula: raw,
          loading: false,
          error: "Error al buscar la cédula",
        });
      }
    },
    [searchByCedula, findPatientByCedula],
  );

  const reset = useCallback(() => setState(INITIAL), []);

  return {
    ...state,
    lookup,
    reset,
  };
}

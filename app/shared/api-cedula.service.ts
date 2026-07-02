/**
 * api-cedula.service.ts
 *
 * Servicio unificado para consulta de datos por cédula de identidad (Venezuela).
 * Diseñado con arquitectura de proveedores intercambiables.
 *
 * Uso:
 *   import { searchPerson } from "@/shared/api-cedula.service";
 *   const result = await searchPerson({ nationality: "V", document: "16301291" });
 */

// ─── Tipos públicos ───────────────────────────────────────────────────────────

export interface SearchPersonRequest {
  nationality: "V" | "E";
  document: string;
}

export interface PersonResult {
  success: boolean;
  source: string;
  nationality: "V" | "E";
  document: string;
  fullName?: string;
  firstName?: string;
  secondName?: string;
  lastName?: string;
  secondLastName?: string;
  state?: string;
  municipality?: string;
  parish?: string;
  rawData?: unknown;
  error?: string;
}

// ─── Proveedores ──────────────────────────────────────────────────────────────

interface ProviderConfig {
  name: string;
  enabled: boolean;
}

interface CedulaProvider {
  config: ProviderConfig;
  fetch(request: SearchPersonRequest, signal?: AbortSignal): Promise<PersonResult>;
}

// ─── Proveedor: api.cedula.com.ve ─────────────────────────────────────────────

interface CedulaComVeResponse {
  error: boolean;
  data: null | {
    nombre?: string;
    cedula?: string;
    edad?: string;
    sexo?: string;
    [key: string]: unknown;
  };
  error_str?: string;
}

const cedulaComVeProvider: CedulaProvider = {
  config: {
    name: "cedula.com.ve",
    enabled: false, // requiere APP_ID + TOKEN
  },

  async fetch(request: SearchPersonRequest, signal?: AbortSignal): Promise<PersonResult> {
    const APP_ID = ""; // TODO: configurar
    const TOKEN = ""; // TODO: configurar

    if (!APP_ID || !TOKEN) {
      return {
        success: false,
        source: "cedula.com.ve",
        nationality: request.nationality,
        document: request.document,
        error: "API no configurada — falta APP_ID o TOKEN",
      };
    }

    try {
      const url = new URL("https://api.cedula.com.ve/api/v1");
      url.searchParams.set("app_id", APP_ID);
      url.searchParams.set("token", TOKEN);
      url.searchParams.set("cedula", request.document);

      const res = await fetch(url.toString(), {
        signal,
        headers: { Accept: "application/json" },
      });

      if (!res.ok) {
        return {
          success: false,
          source: "cedula.com.ve",
          nationality: request.nationality,
          document: request.document,
          error: `HTTP ${res.status}: ${res.statusText}`,
        };
      }

      const json: CedulaComVeResponse = await res.json();

      if (json.error || !json.data) {
        return {
          success: false,
          source: "cedula.com.ve",
          nationality: request.nationality,
          document: request.document,
          error: json.error_str || "Datos no encontrados",
        };
      }

      return {
        success: true,
        source: "cedula.com.ve",
        nationality: request.nationality,
        document: request.document,
        fullName: json.data.nombre || undefined,
        rawData: json.data,
      };
    } catch (err) {
      return {
        success: false,
        source: "cedula.com.ve",
        nationality: request.nationality,
        document: request.document,
        error: err instanceof DOMException && err.name === "AbortError"
          ? "Consulta cancelada"
          : "Error de conexión",
      };
    }
  },
};

// ─── Proveedor: CNE (Consejo Nacional Electoral) ─────────────────────────────

const cneProvider: CedulaProvider = {
  config: {
    name: "cne.gob.ve",
    enabled: false, // requiere backend proxy (CORS + disponibilidad)
  },

  async fetch(request: SearchPersonRequest, signal?: AbortSignal): Promise<PersonResult> {
    // TODO: implementar cuando tengamos un backend intermediario
    return {
      success: false,
      source: "cne.gob.ve",
      nationality: request.nationality,
      document: request.document,
      error: "Proveedor CNE requiere backend proxy. No implementado aún.",
    };
  },
};

// ─── Proveedor: Dateas.com ────────────────────────────────────────────────────

const dateasProvider: CedulaProvider = {
  config: {
    name: "dateas.com",
    enabled: false, // requiere backend proxy + reCAPTCHA + pago
  },

  async fetch(request: SearchPersonRequest, signal?: AbortSignal): Promise<PersonResult> {
    // TODO: implementar cuando tengamos un backend con puppeteer/scraper
    return {
      success: false,
      source: "dateas.com",
      nationality: request.nationality,
      document: request.document,
      error: "Proveedor Dateas requiere backend con scraper. No implementado aún.",
    };
  },
};

// ─── Registro de proveedores ──────────────────────────────────────────────────

const providers: CedulaProvider[] = [
  cedulaComVeProvider,
  cneProvider,
  dateasProvider,
];

// ─── Función principal ────────────────────────────────────────────────────────

/**
 * Busca datos de una persona por cédula de identidad (Venezuela).
 *
 * Recorre los proveedores habilitados en orden de prioridad.
 * Si el primero falla, intenta con el siguiente (failover automático).
 *
 * @example
 *   const result = await searchPerson({ nationality: "V", document: "16301291" });
 *   if (result.success) console.log(result.fullName);
 */
export async function searchPerson(
  request: SearchPersonRequest,
  signal?: AbortSignal
): Promise<PersonResult> {
  const cleaned = request.document.replace(/[^0-9]/g, "");
  if (cleaned.length < 6) {
    return {
      success: false,
      source: "none",
      nationality: request.nationality,
      document: request.document,
      error: "El documento debe tener al menos 6 dígitos",
    };
  }

  const enabled = providers.filter((p) => p.config.enabled);

  if (enabled.length === 0) {
    return {
      success: false,
      source: "none",
      nationality: request.nationality,
      document: request.document,
      error:
        "Ningún proveedor de cédula está habilitado. " +
        "Configura uno en api-cedula.service.ts o espera a que esté disponible.",
    };
  }

  for (const provider of enabled) {
    const result = await provider.fetch(
      { ...request, document: cleaned },
      signal
    );
    if (result.success) return result;
  }

  const lastResult = await enabled[enabled.length - 1].fetch(
    { ...request, document: cleaned },
    signal
  );
  return lastResult;
}

// ─── Utilidad: habilitar/deshabilitar proveedores ─────────────────────────────

/**
 * Habilita un proveedor por nombre para activarlo en las consultas.
 * Útil para switchear entre fuentes sin recargar.
 */
export function enableProvider(name: string): boolean {
  const provider = providers.find((p) => p.config.name === name);
  if (!provider) return false;
  provider.config.enabled = true;
  return true;
}

export function disableProvider(name: string): boolean {
  const provider = providers.find((p) => p.config.name === name);
  if (!provider) return false;
  provider.config.enabled = false;
  return true;
}

export function getProviders(): { name: string; enabled: boolean }[] {
  return providers.map((p) => ({ name: p.config.name, enabled: p.config.enabled }));
}

export function isAnyProviderEnabled(): boolean {
  return providers.some((p) => p.config.enabled);
}

// ─── Validación de cédula venezolana ──────────────────────────────────────────

export interface CedulaParsed {
  nationality: "V" | "E";
  document: string;
  valid: boolean;
  error?: string;
}

/**
 * Parsea y valida una cédula de identidad venezolana.
 *
 * Acepta formatos: V12345678, V-12345678, E123456789, E-123456789, 12345678
 * - Venezolanos (V): 6 a 9 dígitos
 * - Extranjeros (E): 7 a 10 dígitos
 * - Sin prefijo: se asume V
 */
export function parseCedula(raw: string): CedulaParsed {
  const cleaned = raw.replace(/[^0-9VEve]/g, "").toUpperCase();

  if (!cleaned) {
    return { nationality: "V", document: "", valid: false, error: "Ingresa un número de cédula" };
  }

  const nat: "V" | "E" = cleaned.startsWith("E") ? "E" : "V";
  const digits = cleaned.replace(/[^0-9]/g, "");

  if (!digits) {
    return { nationality: nat, document: "", valid: false, error: "Debe contener al menos un dígito" };
  }

  if (nat === "V" && (digits.length < 6 || digits.length > 9)) {
    return {
      nationality: nat,
      document: digits,
      valid: false,
      error: "La cédula venezolana debe tener entre 6 y 9 dígitos",
    };
  }

  if (nat === "E" && (digits.length < 7 || digits.length > 10)) {
    return {
      nationality: nat,
      document: digits,
      valid: false,
      error: "La cédula de extranjero debe tener entre 7 y 10 dígitos",
    };
  }

  return { nationality: nat, document: digits, valid: true };
}

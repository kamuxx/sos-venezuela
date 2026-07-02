export interface PersonData {
  nombre: string;
  cedula: string;
  edad?: string;
  sexo?: string;
}

/**
 * Busca datos de una persona por su cédula (Venezuela) usando API pública.
 * Endpoint configurable — cambiar aquí si se migra a otro proveedor.
 */
const API_BASE = "https://api.rfctr.com.ve";

export async function fetchPersonByCedula(
  cedula: string,
  signal?: AbortSignal
): Promise<PersonData | null> {
  const cleaned = cedula.replace(/[^0-9]/g, "");
  if (cleaned.length < 6) return null;

  try {
    const res = await fetch(`${API_BASE}/cedula/${cleaned}`, {
      signal,
      headers: { Accept: "application/json" },
    });

    if (!res.ok) return null;

    const data = await res.json();
    if (!data?.nombre) return null;

    return {
      nombre: data.nombre || "",
      cedula: cleaned,
      edad: data.edad || data.age || undefined,
      sexo: data.sexo || data.gender || undefined,
    };
  } catch {
    return null;
  }
}

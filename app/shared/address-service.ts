export interface AddressSuggestion {
  lat: string;
  lng: string;
  displayName: string;
  sector: string;
  city: string;
  state: string;
  countryCode: string;
  postcode: string;
}

export interface AddressInfo {
  sector: string;
  city: string;
  state: string;
  countryCode: string;
  postcode: string;
  full: string;
}

/**
 * Construye una dirección limpia tipo Google:
 *   "Av Principal Ruiz Pineda, Guarenas 1220, Miranda"
 *   "27 de Febrero, Sabana de Parra, Yaracuy"
 */
function buildShortAddress(data: {
  address?: Record<string, string>;
  display_name?: string;
}): string {
  const a = data.address || {};
  const road = a.road || "";
  const houseNumber = a.house_number || "";

  // Si tiene calle/avenida → formato tipo dirección
  if (road) {
    const street = houseNumber ? `${road} ${houseNumber}` : road;
    const city = a.city || a.town || a.municipality || "";
    const postcode = a.postcode || "";
    const cityPart = postcode ? `${city} ${postcode}` : city;
    return [street, cityPart, a.state].filter(Boolean).join(", ");
  }

  // Sin calle → usar display_name recortado a 3 partes
  const parts = data.display_name?.split(",").map((s: string) => s.trim()) || [];
  const country = parts[parts.length - 1] || "";
  // Filtrar país y palabras administrativas repetitivas
  const clean = parts
    .slice(0, -1)
    .filter((p: string) => !/^(Venezuela|República|Estado|Municipio|Parroquia)$/i.test(p))
    .slice(0, 3);
  if (clean.length === 0) return data.display_name?.split(",").slice(0, 3).join(",") || "";
  return clean.join(", ");
}

function parseAddress(data: {
  address?: Record<string, string>;
  display_name?: string;
}): {
  sector: string;
  city: string;
  state: string;
  countryCode: string;
  postcode: string;
  full: string;
} {
  const a = data.address || {};
  const road = a.road || a.suburb || a.neighbourhood || a.hamlet || a.village || "";
  const sector = [a.neighbourhood, a.suburb, a.road, a.hamlet, a.village]
    .filter(Boolean)
    .join(", ");
  const city = a.city || a.town || a.municipality || "";
  const state = a.state || "";
  return {
    sector: sector || a.county || "",
    city,
    state,
    countryCode: a.country_code || "",
    postcode: a.postcode || "",
    full: buildShortAddress(data),
  };
}

/**
 * Autocomplete: busca direcciones mientras el usuario escribe.
 * `countryCodes` opcional: "ve", "co", "us" — restringe resultados a ese país.
 */
export async function searchAddressAutocomplete(
  query: string,
  signal?: AbortSignal,
  countryCodes?: string
): Promise<AddressSuggestion[]> {
  if (query.trim().length < 3) return [];

  let url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=10&addressdetails=1`;
  if (countryCodes) url += `&countrycodes=${countryCodes}`;

  const res = await fetch(url, {
    signal,
    headers: {
      "User-Agent": "SOSVenezuela/1.0 (sosvenezuela.app)",
    },
  });

  if (!res.ok) return [];

  const data: any[] = await res.json();
  return data.map((item) => {
    const parsed = parseAddress(item);
    return {
      lat: item.lat,
      lng: item.lon,
      displayName: parsed.full,
      ...parsed,
    };
  });
}

/**
 * Reverse geocoding: coordenadas → dirección (sector, ciudad, estado, país).
 */
export async function fetchAddressFromCoords(
  lat: string,
  lng: string,
  signal?: AbortSignal
): Promise<AddressInfo | null> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`,
      {
        signal,
        headers: {
          "User-Agent": "SOSVenezuela/1.0 (sosvenezuela.app)",
        },
      }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const parsed = parseAddress(data);
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Forward geocoding: dirección → coordenadas + dirección estructurada.
 */
export async function searchAddress(
  query: string,
  signal?: AbortSignal
): Promise<{ lat: string; lng: string; address: AddressInfo } | null> {
  if (!query.trim()) return null;

  const res = await fetch(
    `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&limit=1&addressdetails=1`,
    {
      signal,
      headers: {
        "User-Agent": "SOSVenezuela/1.0 (sosvenezuela.app)",
      },
    }
  );

  if (!res.ok) return null;
  const data = await res.json();
  if (!data?.[0]) return null;

  const address = parseAddress(data[0]);
  return { lat: data[0].lat, lng: data[0].lon, address };
}

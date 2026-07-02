import { useState, useEffect, useCallback, useRef } from "react";
import { Button, Input, Textarea, FormGroup, FileUpload, AddressAutocomplete } from "@/shared";
import { QuickMarks } from "./QuickMarks";
import { LocationSelect, matchLocation } from "./LocationSelect";
import {
  fetchAddressFromCoords,
  searchPerson,
  isAnyProviderEnabled,
} from "@/shared";
import type { AddressSuggestion, AddressInfo, PersonResult } from "@/shared";

// ─── Tipos ────────────────────────────────────────────────────────────────────

type FormMode = "search" | "sighting";
type PhysicalState = "uninjured" | "minor" | "major" | "deceased";

interface SearchData {
  cedula: string;
  nationality: "V" | "E";
  firstName: string;
  lastName: string;
  age: string;
  height: string;
  build: string;
  skinColor: string;
  gender: string;
  distinguishingMarks: string;
  lastKnownLocation: string;
  latitude: string;
  longitude: string;
  photoFile: File | null;
  photoBase64: string;
  photoIsRecent: boolean;
  locationState: string;
  locationMunicipality: string;
  email: string;
  contact: string;
}

interface SightingData {
  cedula: string;
  nationality: "V" | "E";
  personDescription: string;
  photoFile: File | null;
  photoBase64: string;
  photoIsRecent: boolean;
  locationState: string;
  locationMunicipality: string;
  latitude: string;
  longitude: string;
  physicalState: PhysicalState | "";
  transferredTo: string;
  notes: string;
}

// ─── Constantes ───────────────────────────────────────────────────────────────

const PHYSICAL_STATES: { value: PhysicalState; label: string; desc: string }[] = [
  { value: "uninjured", label: "Sin lesiones", desc: "Sana e ilesa" },
  { value: "minor", label: "Lesiones menores", desc: "Heridas leves, consciente" },
  { value: "major", label: "Lesiones mayores", desc: "Fracturas, amputaciones, inconsciente" },
  { value: "deceased", label: "Caso fatal", desc: "Fallecida" },
];

const GENDERS = [
  { value: "male", label: "Masculino" },
  { value: "female", label: "Femenino" },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatCedula(nat: "V" | "E", digits: string): string {
  return `${nat}-${digits}`;
}

/**
 * Valida un contacto venezolano: teléfono móvil/local o correo electrónico.
 * Acepta: +584121234567, 0412-1234567, 04121234567, +58 412 1234567, email@example.com
 */
function isValidContact(value: string): boolean {
  const trimmed = value.trim();

  // Si contiene @, validar como email
  if (trimmed.includes("@")) {
    return /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,}$/.test(trimmed);
  }

  // Teléfono venezolano — quitar espacios, guiones, paréntesis, +
  const digits = trimmed.replace(/[\s\-\(\)\+]/g, "");
  // Formatos: 04121234567, +584121234567, 584121234567, 584121234567
  // Movil: 412, 414, 416, 424, 426
  // Fijo: 212, 241, 251, 261, 281, 271
  return /^(?:58)?0?(?:4(?:12|14|16|24|26)\d{7}|2(?:12|41|51|61|71|81)\d{7})$/.test(digits);
}

function initialSearchData(): SearchData {
  return {
    cedula: "",
    nationality: "V",
    firstName: "",
    lastName: "",
    age: "",
    height: "",
    build: "",
    skinColor: "",
    gender: "",
    distinguishingMarks: "",
    lastKnownLocation: "",
    latitude: "",
    longitude: "",
    photoFile: null,
    photoBase64: "",
    photoIsRecent: true,
    locationState: "",
    locationMunicipality: "",
    email: "",
    contact: "",
  };
}

function initialSightingData(): SightingData {
  return {
    cedula: "",
    nationality: "V",
    personDescription: "",
    photoFile: null,
    photoBase64: "",
    photoIsRecent: true,
    locationState: "",
    locationMunicipality: "",
    latitude: "",
    longitude: "",
    physicalState: "",
    transferredTo: "",
    notes: "",
  };
}

// ─── Sub-componentes ──────────────────────────────────────────────────────────

interface GeoState {
  loading: boolean;
  reverseLoading: boolean;
  latitude: string;
  longitude: string;
  address: AddressInfo | null;
  error: string;
}

function useGeolocation() {
  const [geo, setGeo] = useState<GeoState>({
    loading: false,
    reverseLoading: false,
    latitude: "",
    longitude: "",
    address: null,
    error: "",
  });

  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setGeo((prev) => ({ ...prev, error: "Geolocalización no disponible en este navegador" }));
      return;
    }

    setGeo({ loading: true, reverseLoading: false, latitude: "", longitude: "", address: null, error: "" });

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude.toFixed(6);
        const lng = position.coords.longitude.toFixed(6);

        setGeo((prev) => ({
          ...prev,
          loading: false,
          reverseLoading: true,
          latitude: lat,
          longitude: lng,
        }));

        const address = await fetchAddressFromCoords(lat, lng);
        setGeo((prev) => ({
          ...prev,
          reverseLoading: false,
          address,
        }));
      },
      (error) => {
        const messages: Record<number, string> = {
          1: "Permiso de ubicación denegado. Actívalo en la configuración del navegador.",
          2: "No se pudo obtener la ubicación. Intenta de nuevo.",
          3: "La solicitud de ubicación expiró. Intenta de nuevo.",
        };
        setGeo((prev) => ({
          ...prev,
          loading: false,
          error: messages[error.code] || "Error al obtener ubicación.",
        }));
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, []);

  return { geo, requestLocation, setGeo };
}

function MapEmbed({ lat, lng, label }: { lat: string; lng: string; label?: string }) {
  const bbox = `${+lng - 0.003},${+lat - 0.003},${+lng + 0.003},${+lat + 0.003}`;
  const src = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lng}`;

  return (
    <div className="mt-3 rounded-lg overflow-hidden border border-outline/20">
      <iframe
        title={label || "Ubicación en mapa"}
        src={src}
        width="100%"
        height="200"
        className="block"
        loading="lazy"
        referrerPolicy="no-referrer"
      />
    </div>
  );
}

// ─── Componente principal ─────────────────────────────────────────────────────

export function MissingPersonForm() {
  const [mode, setMode] = useState<FormMode>("search");
  const [searchData, setSearchData] = useState<SearchData>(initialSearchData);
  const [sightingData, setSightingData] = useState<SightingData>(initialSightingData);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [locationDesc, setLocationDesc] = useState("");

  // Cédula flow
  const [manualMode, setManualMode] = useState(!isAnyProviderEnabled());
  const [apiResult, setApiResult] = useState<PersonResult | null>(null);
  const [apiLoading, setApiLoading] = useState(false);
  const [apiAttempted, setApiAttempted] = useState(false);
  const [cedulaInput, setCedulaInput] = useState("");
  const [cedulaNationality, setCedulaNationality] = useState<"V" | "E">("V");
  const cedulaTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const { geo, requestLocation, setGeo } = useGeolocation();

  const apiAvailable = isAnyProviderEnabled();
  const cedulaValid = cedulaInput.length >= 6 && cedulaInput.length <= (cedulaNationality === "V" ? 9 : 10);

  // Determina si los campos manuales deben mostrarse
  const showManualFields = manualMode || !apiAvailable || (apiAttempted && !apiResult?.success);

  // ─── Efecto: auto-detectar ubicación al montar ─────────────────────────────

  useEffect(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude.toFixed(6);
        const lng = pos.coords.longitude.toFixed(6);
        const address = await fetchAddressFromCoords(lat, lng);
        if (address) {
          setGeo((prev) => ({
            ...prev,
            latitude: lat,
            longitude: lng,
            address,
          }));
          setSearchData((prev) => ({ ...prev, lastKnownLocation: address.full }));
        }
      },
      () => {},
      { enableHighAccuracy: false, timeout: 8000 }
    );
  }, []);

  // ─── Efecto: buscar cédula cuando cambia el input ──────────────────────────

  useEffect(() => {
    if (cedulaTimer.current) clearTimeout(cedulaTimer.current);

    if (!manualMode && apiAvailable && cedulaValid && cedulaInput.length >= 7) {
      setApiLoading(true);
      setApiAttempted(true);
      setApiResult(null);

      cedulaTimer.current = setTimeout(async () => {
        const result = await searchPerson(
          { nationality: cedulaNationality, document: cedulaInput }
        );

        if (result.success) {
          setApiResult(result);

          // Auto-fill según el modo activo
          if (mode === "search") {
            setSearchData((prev) => ({
              ...prev,
              firstName: result.firstName || result.fullName || prev.firstName,
              lastName: result.lastName || result.fullName || prev.lastName,
              nationality: cedulaNationality,
              cedula: formatCedula(cedulaNationality, cedulaInput),
            }));
          } else {
            setSightingData((prev) => ({
              ...prev,
              personDescription:
                [result.firstName, result.lastName].filter(Boolean).join(" ") ||
                result.fullName ||
                prev.personDescription,
              nationality: cedulaNationality,
              cedula: formatCedula(cedulaNationality, cedulaInput),
            }));
          }
        } else {
          setApiResult(result);
        }
        setApiLoading(false);
      }, 600);
    } else {
      setApiLoading(false);
      if (!cedulaValid || cedulaInput.length < 7) {
        setApiAttempted(false);
        setApiResult(null);
      }
    }

    return () => {
      if (cedulaTimer.current) clearTimeout(cedulaTimer.current);
    };
  }, [cedulaInput, cedulaNationality, manualMode, apiAvailable, mode]);

  // Sincronizar nationality cuando se cambia el switch
  useEffect(() => {
    const formatted = formatCedula(cedulaNationality, cedulaInput);
    if (mode === "search") {
      setSearchData((prev) => ({ ...prev, nationality: cedulaNationality, cedula: formatted }));
    } else {
      setSightingData((prev) => ({ ...prev, nationality: cedulaNationality, cedula: formatted }));
    }
  }, [cedulaNationality]);

  // ─── Handlers ──────────────────────────────────────────────────────────────

  const handleCedulaChange = (digits: string) => {
    const cleaned = digits.replace(/[^0-9]/g, "");
    setCedulaInput(cleaned);

    const formatted = formatCedula(cedulaNationality, cleaned);
    if (mode === "search") {
      setSearchData((prev) => ({
        ...prev,
        cedula: formatted,
        nationality: cedulaNationality,
      }));
    } else {
      setSightingData((prev) => ({
        ...prev,
        cedula: formatted,
        nationality: cedulaNationality,
      }));
    }
  };

  const toggleManualMode = () => {
    setManualMode((prev) => !prev);
    if (!manualMode) {
      // Si activa manual, limpia resultado de API
      setApiResult(null);
      setApiAttempted(false);
    }
  };

  const updateSearch = <K extends keyof SearchData>(field: K, value: SearchData[K]) => {
    setSearchData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const handleSearchPhoto = (file: File | null) => {
    updateSearch("photoFile", file);
    if (file) {
      const reader = new FileReader();
      reader.onload = () => updateSearch("photoBase64", reader.result as string);
      reader.readAsDataURL(file);
    } else {
      updateSearch("photoBase64", "");
    }
  };

  const handleSightingPhoto = (file: File | null) => {
    updateSighting("photoFile", file);
    if (file) {
      const reader = new FileReader();
      reader.onload = () => updateSighting("photoBase64", reader.result as string);
      reader.readAsDataURL(file);
    } else {
      updateSighting("photoBase64", "");
    }
  };

  const updateSighting = <K extends keyof SightingData>(field: K, value: SightingData[K]) => {
    setSightingData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  // ─── Validación ────────────────────────────────────────────────────────────

  const validateSearch = (): boolean => {
    const errs: Record<string, string> = {};

    if (!searchData.firstName.trim()) errs.firstName = "El nombre es obligatorio";
    if (!searchData.lastName.trim()) errs.lastName = "El apellido es obligatorio";
    if (!searchData.age.trim()) errs.age = "Indica la edad o un rango aproximado";
    if (!searchData.distinguishingMarks.trim())
      errs.distinguishingMarks = "Las señas particulares son obligatorias";
    if (!searchData.email.trim()) errs.email = "El correo es obligatorio";
    else if (!/^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,}$/.test(searchData.email))
      errs.email = "Correo electrónico no válido";

    if (searchData.contact.trim() && !isValidContact(searchData.contact)) {
      errs.contact = "Teléfono venezolano (+58 412...) o correo electrónico";
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const validateSighting = (): boolean => {
    const errs: Record<string, string> = {};

    if (!sightingData.personDescription.trim())
      errs.personDescription = "La descripción de la persona es obligatoria";
    if (!sightingData.photoFile && !sightingData.photoBase64) errs.photoFile = "La foto es obligatoria para reportar un avistamiento";
    if (!sightingData.latitude || !sightingData.longitude)
      errs.location = "La ubicación es obligatoria";

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  // ─── Submit ────────────────────────────────────────────────────────────────

  const submitSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");
    if (!validateSearch()) return;

    const report = {
      type: "search",
      ...searchData,
      photoFile: undefined,
      latitude: geo.latitude || searchData.latitude,
      longitude: geo.longitude || searchData.longitude,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      status: "active",
    };

    try {
      const existing = JSON.parse(localStorage.getItem("sv_search_reports") || "[]");
      existing.push(report);
      localStorage.setItem("sv_search_reports", JSON.stringify(existing));

      setSubmitted(true);
      setSearchData(initialSearchData());
      setCedulaInput("");
      setApiResult(null);
      setApiAttempted(false);
    } catch {
      setSubmitError("Error al guardar el reporte. Intenta de nuevo.");
    }
  };

  const submitSighting = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");
    if (!validateSighting()) return;

    const report = {
      type: "sighting",
      ...sightingData,
      photoFile: undefined,
      latitude: geo.latitude || sightingData.latitude,
      longitude: geo.longitude || sightingData.longitude,
      locationDescription: locationDesc,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      status: "pending_review",
    };

    try {
      const existing = JSON.parse(localStorage.getItem("sv_sighting_reports") || "[]");
      existing.push(report);
      localStorage.setItem("sv_sighting_reports", JSON.stringify(existing));

      setSubmitted(true);
      setSightingData(initialSightingData());
      setLocationDesc("");
      setCedulaInput("");
      setApiResult(null);
      setApiAttempted(false);
    } catch {
      setSubmitError("Error al guardar el reporte. Intenta de nuevo.");
    }
  };

  // ─── Render: pantalla de éxito ─────────────────────────────────────────────

  if (submitted) {
    return (
      <section className="py-16 px-4 bg-surface-container-low">
        <div className="container mx-auto max-w-xl bg-surface-container-lowest p-8 rounded-xl shadow-sm border border-outline/5 text-center">
          <span className="material-icons text-6xl text-primary mb-4">check_circle</span>
          <h2 className="text-heading-lg font-heading font-bold mb-2 text-on-surface">
            ¡Reporte registrado!
          </h2>
          <p className="text-body-md text-on-surface-variant mb-6">
            {mode === "search"
              ? "Hemos recibido tu reporte de persona extraviada. Te notificaremos al correo si hay algún avistamiento."
              : "Gracias por reportar. Un voluntario validará la información antes de publicarla."}
          </p>
          <div className="flex gap-3 justify-center">
            <Button variant="primary" onClick={() => { setSubmitted(false); setMode("search"); }}>
              Nuevo reporte de extravío
            </Button>
            <Button variant="outline" onClick={() => { setSubmitted(false); setMode("sighting"); }}>
              Reportar avistamiento
            </Button>
          </div>
        </div>
      </section>
    );
  }

  // ─── Render: formulario ────────────────────────────────────────────────────

  return (
    <section className="py-16 px-4 bg-surface-container-low">
      <div className="container mx-auto max-w-2xl">
        <div className="bg-surface-container-lowest p-8 rounded-xl shadow-sm border border-outline/5">
          <h2 className="text-heading-lg font-heading font-bold text-center mb-2 text-on-surface">
            Búsqueda de Personas
          </h2>
          <p className="text-body-md text-on-surface-variant text-center mb-6">
            {mode === "search"
              ? "Reporta a una persona que no has podido contactar tras el terremoto"
              : "Reporta a una persona que has visto o encontrado"}
          </p>

          {/* ── Mode toggle ── */}
          <div className="flex rounded-lg border border-outline/20 p-1 mb-6 bg-surface-container-high">
            <button
              type="button"
              onClick={() => { setMode("search"); setErrors({}); }}
              className={`flex-1 py-2.5 px-4 rounded-md text-label-md font-semibold transition-all ${
                mode === "search"
                  ? "bg-primary text-on-primary shadow-sm"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              <span className="material-icons align-middle mr-1 text-lg">person_search</span>
              Reportar Extravío
            </button>
            <button
              type="button"
              onClick={() => { setMode("sighting"); setErrors({}); }}
              className={`flex-1 py-2.5 px-4 rounded-md text-label-md font-semibold transition-all ${
                mode === "sighting"
                  ? "bg-primary text-on-primary shadow-sm"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              <span className="material-icons align-middle mr-1 text-lg">visibility</span>
              Reportar Avistamiento
            </button>
          </div>

          {submitError && (
            <div className="mb-4 p-3 rounded-lg bg-error/10 border border-error/30 text-body-sm text-error">
              {submitError}
            </div>
          )}

          {mode === "search" ? (
            // ════════════════════════════════════════════════════════════════
            //  EXTRANVÍO
            // ════════════════════════════════════════════════════════════════
            <form onSubmit={submitSearch} className="space-y-5" noValidate>
              {/* ── Cédula ── */}
              <CedulaSection
                value={cedulaInput}
                onChange={handleCedulaChange}
                nationality={cedulaNationality}
                onNationalityChange={setCedulaNationality}
                apiLoading={apiLoading}
                apiResult={apiResult}
                apiAttempted={apiAttempted}
                manualMode={manualMode}
                apiAvailable={apiAvailable}
                onToggleManual={toggleManualMode}
              />

              {/* ── Campos manuales ── */}
              {showManualFields && (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormGroup label="Nombres" required>
                      <Input
                        placeholder="Ej: María José"
                        value={searchData.firstName}
                        onChange={(e) => updateSearch("firstName", e.target.value)}
                        error={errors.firstName}
                      />
                    </FormGroup>
                    <FormGroup label="Apellidos" required>
                      <Input
                        placeholder="Ej: Pérez López"
                        value={searchData.lastName}
                        onChange={(e) => updateSearch("lastName", e.target.value)}
                        error={errors.lastName}
                      />
                    </FormGroup>
                  </div>

                  <AgeSelector
                    value={searchData.age}
                    onChange={(v) => updateSearch("age", v)}
                    error={errors.age}
                  />

                  {/* ── Altura, complexión, color de piel ── */}
                  <PillGroup label="Altura" icon="straighten">
                    {["Bajo", "Medio", "Alto"].map((v) => (
                      <Pill key={v} active={searchData.height === v} onClick={() => updateSearch("height", searchData.height === v ? "" : v)}>{v}</Pill>
                    ))}
                  </PillGroup>

                  <PillGroup label="Complexión" icon="accessibility_new">
                    {["Delgado", "Normal", "Robusto"].map((v) => (
                      <Pill key={v} active={searchData.build === v} onClick={() => updateSearch("build", searchData.build === v ? "" : v)}>{v}</Pill>
                    ))}
                  </PillGroup>

                  <PillGroup label="Color de piel" icon="palette">
                    {["Blanca", "Trigueña", "Morena", "Negra"].map((v) => (
                      <Pill key={v} active={searchData.skinColor === v} onClick={() => updateSearch("skinColor", searchData.skinColor === v ? "" : v)}>{v}</Pill>
                    ))}
                  </PillGroup>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormGroup label="Género">
                      <div className="grid grid-cols-2 gap-2 mt-1">
                        {GENDERS.map((g) => {
                          const isSelected = searchData.gender === g.value;
                          return (
                            <label
                              key={g.value}
                              className={`flex items-center justify-center p-3 rounded-lg border-2 cursor-pointer transition-all text-label-md font-semibold ${
                                isSelected
                                  ? "border-primary bg-primary text-on-primary shadow-sm"
                                  : "border-outline/10 bg-surface-container-high/50 text-on-surface-variant hover:border-outline/30"
                              }`}
                            >
                              <input
                                type="radio"
                                name="gender"
                                value={g.value}
                                checked={isSelected}
                                onChange={() => updateSearch("gender", g.value)}
                                className="sr-only"
                              />
                              {g.label}
                            </label>
                          );
                        })}
                      </div>
                    </FormGroup>
                  </div>

                  {/* ── Estado / Municipio ── */}
                  <LocationSelect
                    state={searchData.locationState}
                    municipality={searchData.locationMunicipality}
                    onChange={(st, mun) => {
                      updateSearch("locationState", st);
                      updateSearch("locationMunicipality", mun);
                    }}
                  />

                  <FormGroup label="Señas particulares / ropa que vestía" required>
                    <QuickMarks
                      value={searchData.distinguishingMarks}
                      onChange={(v) => updateSearch("distinguishingMarks", v)}
                    />
                    <Textarea
                      rows={3}
                      placeholder="Ej: Camisa azul, pantalón beige, tatuaje en brazo derecho, aproximadamente 1.70m"
                      value={searchData.distinguishingMarks}
                      onChange={(e) => updateSearch("distinguishingMarks", e.target.value)}
                      error={errors.distinguishingMarks}
                    />
                  </FormGroup>
                </>
              )}

              {/* ── Geolocalización ── */}
              <GeolocationSection
                geo={geo}
                requestLocation={requestLocation}
                onAddressSelect={(suggestion) => {
                  setGeo((prev) => ({
                    ...prev,
                    latitude: suggestion.lat,
                    longitude: suggestion.lng,
                    address: {
                      sector: suggestion.sector,
                      city: suggestion.city,
                      state: suggestion.state,
                      countryCode: suggestion.countryCode,
                      postcode: suggestion.postcode,
                      full: suggestion.displayName,
                    },
                    error: "",
                  }));
                  updateSearch("latitude", suggestion.lat);
                  updateSearch("longitude", suggestion.lng);
                  // Auto-detectar estado/municipio
                  const geoMatch = matchLocation(suggestion.state, suggestion.city);
                  if (geoMatch.state) updateSearch("locationState", geoMatch.state);
                  if (geoMatch.municipality) updateSearch("locationMunicipality", geoMatch.municipality);
                }}
                addressValue={searchData.lastKnownLocation}
                onAddressChange={(v) => updateSearch("lastKnownLocation", v)}
                mapLabel="Ubicación del extravío"
              />

              {/* ── Foto ── */}
              <FileUpload
                label="Foto de la persona (opcional)"
                value={searchData.photoFile}
                onChange={handleSearchPhoto}
              />
              <PhotoRecencyToggle
                value={searchData.photoIsRecent}
                onChange={(v) => updateSearch("photoIsRecent", v)}
              />

              {/* ── Email ── */}
              <FormGroup label="Correo electrónico" required>
                <Input
                  type="email"
                  placeholder="tu@correo.com"
                  value={searchData.email}
                  onChange={(e) => updateSearch("email", e.target.value)}
                  error={errors.email}
                />
                <p className="text-body-xs text-on-surface-variant/60 mt-1">
                  Te notificaremos aquí si hay un avistamiento compatible
                </p>
              </FormGroup>

              {/* ── Contacto ── */}
              <FormGroup label="Contacto visible" error={errors.contact}>
                <Input
                  placeholder="Teléfono o WhatsApp: +58 412 1234567"
                  value={searchData.contact}
                  onChange={(e) => updateSearch("contact", e.target.value)}
                />
                <p className="text-body-xs text-on-surface-variant/60 mt-1">
                  Este contacto se mostrará como enlace para que quien tenga información pueda comunicarse rápido
                </p>
                {searchData.contact && (
                  <p className="text-body-xs mt-1">
                    Vista previa:{' '}
                    <a
                      href={
                        searchData.contact.includes("@")
                          ? `mailto:${searchData.contact}`
                          : `https://wa.me/${searchData.contact.replace(/[^0-9]/g, "")}`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-primary hover:underline"
                    >
                      {searchData.contact.includes("@")
                        ? searchData.contact
                        : `WhatsApp: ${searchData.contact}`}
                    </a>
                  </p>
                )}
              </FormGroup>

              <Button type="submit" variant="primary" size="lg" className="w-full font-bold shadow-md">
                Reportar Persona Extraviada
              </Button>
            </form>
          ) : (
            // ════════════════════════════════════════════════════════════════
            //  AVISTAMIENTO
            // ════════════════════════════════════════════════════════════════
            <form onSubmit={submitSighting} className="space-y-5" noValidate>
              {/* ── Cédula ── */}
              <CedulaSection
                value={cedulaInput}
                onChange={handleCedulaChange}
                nationality={cedulaNationality}
                onNationalityChange={setCedulaNationality}
                apiLoading={apiLoading}
                apiResult={apiResult}
                apiAttempted={apiAttempted}
                manualMode={manualMode}
                apiAvailable={apiAvailable}
                onToggleManual={toggleManualMode}
              />

              {/* ── Campos manuales ── */}
              {showManualFields && (
                <FormGroup label="Descripción de la persona encontrada" required>
                  <Textarea
                    rows={3}
                    placeholder="Nombre, edad aproximada, señas particulares, ropa que lleva..."
                    value={sightingData.personDescription}
                    onChange={(e) => updateSighting("personDescription", e.target.value)}
                    error={errors.personDescription}
                  />
                </FormGroup>
              )}

              {/* ── Estado / Municipio ── */}
              <LocationSelect
                state={sightingData.locationState}
                municipality={sightingData.locationMunicipality}
                onChange={(st, mun) => {
                  updateSighting("locationState", st);
                  updateSighting("locationMunicipality", mun);
                }}
              />

              {/* ── Foto ── */}
              <FileUpload
                label="Foto de la persona (obligatoria)"
                value={sightingData.photoFile}
                onChange={handleSightingPhoto}
                error={errors.photoFile}
              />
              <PhotoRecencyToggle
                value={sightingData.photoIsRecent}
                onChange={(v) => updateSighting("photoIsRecent", v)}
              />

              {/* ── Geolocalización ── */}
              <GeolocationSection
                geo={geo}
                requestLocation={requestLocation}
                onAddressSelect={(suggestion) => {
                  setGeo((prev) => ({
                    ...prev,
                    latitude: suggestion.lat,
                    longitude: suggestion.lng,
                    address: {
                      sector: suggestion.sector,
                      city: suggestion.city,
                      state: suggestion.state,
                      countryCode: suggestion.countryCode,
                      postcode: suggestion.postcode,
                      full: suggestion.displayName,
                    },
                    error: "",
                  }));
                  updateSighting("latitude", suggestion.lat);
                  updateSighting("longitude", suggestion.lng);
                  const geoMatch = matchLocation(suggestion.state, suggestion.city);
                  if (geoMatch.state) updateSighting("locationState", geoMatch.state);
                  if (geoMatch.municipality) updateSighting("locationMunicipality", geoMatch.municipality);
                }}
                addressValue={locationDesc}
                onAddressChange={setLocationDesc}
                mapLabel="Ubicación del avistamiento"
              />
              {errors.location && (
                <p className="text-body-sm text-error -mt-3">{errors.location}</p>
              )}

              {/* ── Estado físico ── */}
              <FormGroup label="Estado físico">
                <div className="grid grid-cols-2 gap-2 mt-1">
                  {PHYSICAL_STATES.map((s) => {
                    const isSelected = sightingData.physicalState === s.value;
                    const colors: Record<string, { base: string; selected: string }> = {
                      uninjured: {
                        base: "border-success/20 bg-success/5 text-success",
                        selected: "border-success bg-success text-on-primary",
                      },
                      minor: {
                        base: "border-tertiary/20 bg-tertiary/5 text-tertiary",
                        selected: "border-tertiary bg-tertiary text-on-primary",
                      },
                      major: {
                        base: "border-warning/20 bg-warning/5 text-warning",
                        selected: "border-warning bg-warning text-on-primary",
                      },
                      deceased: {
                        base: "border-on-surface/15 bg-on-surface/5 text-on-surface-variant",
                        selected: "border-on-surface bg-on-surface text-inverse-on-surface",
                      },
                    };
                    return (
                      <label
                        key={s.value}
                        className={`flex items-center justify-center p-3 rounded-lg border-2 cursor-pointer transition-all text-label-md font-semibold ${
                          isSelected ? colors[s.value].selected : `${colors[s.value].base} hover:border-outline/30`
                        }`}
                      >
                        <input
                          type="radio"
                          name="physicalState"
                          value={s.value}
                          checked={isSelected}
                          onChange={() => updateSighting("physicalState", s.value)}
                          className="sr-only"
                        />
                        {s.label}
                      </label>
                    );
                  })}
                </div>
              </FormGroup>

              <FormGroup label="Trasladado a">
                <Input
                  placeholder="Hospital, refugio o centro de atención"
                  value={sightingData.transferredTo}
                  onChange={(e) => updateSighting("transferredTo", e.target.value)}
                />
              </FormGroup>

              <FormGroup label="Notas adicionales">
                <Textarea
                  rows={2}
                  placeholder="Cualquier información relevante..."
                  value={sightingData.notes}
                  onChange={(e) => updateSighting("notes", e.target.value)}
                />
              </FormGroup>

              <Button type="submit" variant="primary" size="lg" className="w-full font-bold shadow-md">
                Reportar Avistamiento
              </Button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

// ─── Sub-componentes extraídos ────────────────────────────────────────────────

interface CedulaSectionProps {
  value: string;
  onChange: (raw: string) => void;
  nationality: "V" | "E";
  onNationalityChange: (n: "V" | "E") => void;
  apiLoading: boolean;
  apiResult: PersonResult | null;
  apiAttempted: boolean;
  manualMode: boolean;
  apiAvailable: boolean;
  onToggleManual: () => void;
}

function CedulaSection({
  value,
  onChange,
  nationality,
  onNationalityChange,
  apiLoading,
  apiResult,
  apiAttempted,
  manualMode,
  apiAvailable,
  onToggleManual,
}: CedulaSectionProps) {
  const digitsValid = value.length >= 6 && value.length <= (nationality === "V" ? 9 : 10);
  const natLabel = nationality === "V" ? "Venezolano" : "Extranjero";
  const statusIcon = apiLoading ? "autorenew" : apiResult?.success ? "check_circle" : "search";

  return (
    <div className="space-y-3">
      {/* ── Nacionalidad switch ── */}
      <div className="flex items-center gap-3 p-3 rounded-lg bg-surface-container-high/50 border border-outline/10">
        <span className="text-body-xs font-semibold text-on-surface-variant uppercase tracking-wider min-w-[90px]">
          Nacionalidad
        </span>
        <div className="flex rounded-lg border border-outline/15 p-0.5 bg-surface">
          <button
            type="button"
            onClick={() => onNationalityChange("V")}
            className={`px-3 py-1.5 rounded-md text-label-sm font-semibold transition-all ${
              nationality === "V"
                ? "bg-primary text-on-primary shadow-sm"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            🇻🇪 Venezolano
          </button>
          <button
            type="button"
            onClick={() => onNationalityChange("E")}
            className={`px-3 py-1.5 rounded-md text-label-sm font-semibold transition-all ${
              nationality === "E"
                ? "bg-primary text-on-primary shadow-sm"
                : "text-on-surface-variant hover:text-on-surface"
            }`}
          >
            🌍 Extranjero
          </button>
        </div>
      </div>

      {/* ── Cédula ── */}
      <FormGroup label="Cédula de identidad">
        <div className="relative">
          <div className="flex items-center gap-0">
            <span className="inline-flex items-center px-3 py-2.5 rounded-l-lg border border-r-0 border-outline/20 bg-surface-container-high text-label-md font-semibold text-on-surface-variant">
              {nationality}-
            </span>
            <Input
              placeholder={nationality === "V" ? "12345678" : "123456789"}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              className={`rounded-l-none !border-l-0 ${!digitsValid && value ? "border-warning" : ""}`}
            />
          </div>
          {apiLoading && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2">
              <span className="material-icons text-sm text-on-surface-variant animate-spin">autorenew</span>
            </span>
          )}
        </div>

        {/* Validación */}
        {value && !digitsValid && (
          <p className="text-body-xs text-warning mt-1">
            {nationality === "V"
              ? "La cédula venezolana debe tener entre 6 y 9 dígitos"
              : "La cédula de extranjero debe tener entre 7 y 10 dígitos"}
          </p>
        )}

        {/* Vista previa */}
        {value.length >= 3 && (
          <p className="text-body-xs text-on-surface-variant/60 mt-0.5">
            {natLabel} · {nationality}-{value}
          </p>
        )}

        {/* Resultado de API exitoso */}
        {apiResult?.success && (
          <div className="mt-2 p-3 rounded-lg bg-success/10 border border-success/20 text-body-sm">
            <span className="material-icons text-sm text-success align-middle mr-1">check_circle</span>
            <span className="font-medium text-success">Datos encontrados:</span>
            <p className="text-on-surface mt-0.5">{apiResult.fullName}</p>
          </div>
        )}

        {/* API intentó pero no encontró */}
        {apiAttempted && !apiLoading && !apiResult?.success && !manualMode && (
          <p className="text-body-xs text-warning mt-1">
            No se encontraron datos automáticos para esta cédula.
            {apiAvailable ? " Activa el registro manual para llenar los datos." : ""}
          </p>
        )}
      </FormGroup>

      {/* Checkbox registro manual */}
      {apiAvailable && (
        <label className="flex items-start gap-2 cursor-pointer group">
          <input
            type="checkbox"
            checked={manualMode}
            onChange={onToggleManual}
            className="mt-0.5 accent-primary"
          />
          <div>
            <span className="text-label-md font-semibold text-on-surface group-hover:text-primary transition-colors">
              Registro manual
            </span>
            <p className="text-body-xs text-on-surface-variant/60">
              Activa para llenar los datos personales manualmente sin buscar en la API
            </p>
          </div>
        </label>
      )}

      {/* Sin API disponible */}
      {!apiAvailable && (
        <div className="p-3 rounded-lg bg-surface-container-high/50 border border-outline/10">
          <p className="text-body-xs text-on-surface-variant flex items-center gap-1">
            <span className="material-icons text-sm">info</span>
            No hay proveedor de cédula configurado. Los datos se llenan manualmente.
          </p>
        </div>
      )}
    </div>
  );
}

interface GeolocationSectionProps {
  geo: GeoState;
  requestLocation: () => void;
  onAddressSelect: (suggestion: AddressSuggestion) => void;
  addressValue: string;
  onAddressChange: (value: string) => void;
  mapLabel: string;
}

function GeolocationSection({
  geo,
  requestLocation,
  onAddressSelect,
  addressValue,
  onAddressChange,
  mapLabel,
}: GeolocationSectionProps) {
  return (
    <FormGroup label="Ubicación">
      <div className="flex flex-col gap-2">
        <AddressAutocomplete
          value={addressValue}
          onChange={onAddressChange}
          onSelect={onAddressSelect}
          placeholder="Dirección, sector o punto de referencia"
          countryCodes={geo.address?.countryCode || "ve"}
        />
        <Button
          type="button"
          variant="outline"
          onClick={requestLocation}
          disabled={geo.loading}
          className="w-full sm:w-auto self-start px-3"
          title="Usar mi ubicación actual"
        >
          <span className={`material-icons ${geo.loading ? "animate-spin" : ""}`}>
            {geo.loading ? "autorenew" : "my_location"}
          </span>
        </Button>
      </div>

      {geo.reverseLoading && (
        <p className="text-body-xs text-on-surface-variant mt-1 flex items-center gap-1">
          <span className="material-icons text-sm animate-spin">autorenew</span>
          Obteniendo dirección...
        </p>
      )}

      {geo.address && (
        <div className="mt-2 space-y-1">
          <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-body-xs text-on-surface-variant">
            {geo.address.sector && (
              <span className="font-medium text-on-surface">{geo.address.sector}</span>
            )}
            {geo.address.city && <span>{geo.address.city}</span>}
            {geo.address.state && <span>{geo.address.state}</span>}
            {geo.address.postcode && (
              <span className="opacity-60">C.P. {geo.address.postcode}</span>
            )}
          </div>
          <div className="flex gap-2 text-body-xs">
            <span className="text-on-surface-variant/60">
              {geo.latitude}, {geo.longitude}
            </span>
            {geo.address.sector && (
              <span className="text-success flex items-center gap-0.5">
                <span className="material-icons text-xs">check_circle</span>
                Sector detectado
              </span>
            )}
          </div>
          <MapEmbed lat={geo.latitude} lng={geo.longitude} label={mapLabel} />
        </div>
      )}

      {geo.error && <p className="text-body-sm text-error mt-1">{geo.error}</p>}
    </FormGroup>
  );
}

// ─── PhotoRecencyToggle ───────────────────────────────────────────────────────

interface PhotoRecencyToggleProps {
  value: boolean;
  onChange: (value: boolean) => void;
}

function PhotoRecencyToggle({ value, onChange }: PhotoRecencyToggleProps) {
  return (
    <div className="flex items-center gap-3 mt-2 mb-1">
      <button
        type="button"
        role="switch"
        aria-checked={value}
        onClick={() => onChange(!value)}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
          value ? "bg-primary" : "bg-outline/20"
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm ring-0 transition duration-200 ease-in-out ${
            value ? "translate-x-5" : "translate-x-0"
          }`}
        />
      </button>
      <div className="flex flex-col">
        <span className="text-label-sm font-semibold text-on-surface">
          Foto {value ? "reciente" : "antigua"}
        </span>
        <span className="text-body-xs text-on-surface-variant/60">
          {value
            ? "La foto fue tomada recientemente y representa el aspecto actual"
            : "La foto es de archivo y puede no reflejar la apariencia actual"}
        </span>
      </div>
    </div>
  );
}

// ─── PillGroup / Pill ─────────────────────────────────────────────────────────

interface PillGroupProps {
  label: string;
  icon: string;
  children: React.ReactNode;
}

function PillGroup({ label, icon, children }: PillGroupProps) {
  return (
    <div className="space-y-1.5">
      <p className="text-label-sm font-semibold text-on-surface-variant flex items-center gap-1">
        <span className="material-icons text-base">{icon}</span>
        {label}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {children}
      </div>
    </div>
  );
}

interface PillProps {
  active: boolean;
  onClick: () => void;
  children: string;
}

function Pill({ active, onClick, children }: PillProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-3 py-1.5 rounded-full text-body-xs font-medium border transition-all ${
        active
          ? "bg-primary/10 border-primary text-primary shadow-sm"
          : "bg-surface-container-high/50 border-outline/10 text-on-surface-variant hover:border-outline/30 hover:text-on-surface"
      }`}
    >
      {active && <span className="material-icons text-xs align-middle mr-0.5">check</span>}
      {children}
    </button>
  );
}

// ─── AgeSelector ──────────────────────────────────────────────────────────────

const AGE_RANGES = [
  "0-5", "6-12", "13-17", "18-24", "25-34",
  "35-44", "45-54", "55-64", "65-74", "75-84", "85+",
];

/** Detecta si un valor corresponde a un rango predefinido */
function isAgeRange(val: string): boolean {
  return AGE_RANGES.includes(val);
}

interface AgeSelectorProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

function AgeSelector({ value, onChange, error }: AgeSelectorProps) {
  const isRange = isAgeRange(value);
  const exactAge = !isRange && value;

  return (
    <FormGroup label="Edad" required error={error}>
      {/* Input exacto */}
      <div className="flex items-center gap-3 mb-3">
        <div className="relative flex-1 max-w-[160px]">
          <Input
            type="number"
            min={0}
            max={120}
            placeholder="Edad exacta"
            value={isRange ? "" : value}
            onChange={(e) => onChange(e.target.value)}
            className={exactAge ? "" : "text-on-surface-variant/50"}
          />
          {exactAge && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-body-xs text-on-surface-variant/50">
              años
            </span>
          )}
        </div>
        {isRange && (
          <span className="text-body-xs text-primary font-semibold flex items-center gap-1">
            <span className="material-icons text-sm">check_circle</span>
            Rango seleccionado
          </span>
        )}
      </div>

      {/* Separador o hint */}
      <p className="text-body-xs text-on-surface-variant/50 mb-2 flex items-center gap-1">
        <span className="material-icons text-sm">arrow_downward</span>
        O selecciona un rango aproximado si no sabes la edad exacta:
      </p>

      {/* Pills de rangos */}
      <div className="flex flex-wrap gap-1.5">
        {AGE_RANGES.map((range) => {
          const active = value === range;
          return (
            <button
              key={range}
              type="button"
              onClick={() => onChange(active ? "" : range)}
              className={`px-3 py-1.5 rounded-full text-body-xs font-medium border transition-all ${
                active
                  ? "bg-primary/10 border-primary text-primary shadow-sm"
                  : "bg-surface-container-high/50 border-outline/10 text-on-surface-variant hover:border-outline/30 hover:text-on-surface"
              }`}
            >
              {active && (
                <span className="material-icons text-xs align-middle mr-0.5">check</span>
              )}
              {range}{range !== "85+" ? " años" : ""}
            </button>
          );
        })}
      </div>
    </FormGroup>
  );
}

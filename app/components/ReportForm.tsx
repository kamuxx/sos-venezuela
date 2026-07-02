import { useState } from "react";
import { Button, Input, Textarea, FormGroup } from "@/shared";
import { MissingPersonForm } from "./MissingPersonForm";

const EMERGENCY_TYPES = [
  { value: "food", label: "Alimentación", icon: "restaurant", color: "text-amber-600 bg-amber-500/10" },
  { value: "health", label: "Salud / Medicina", icon: "local_hospital", color: "text-red-600 bg-red-500/10" },
  { value: "shelter", label: "Refugio", icon: "home", color: "text-blue-600 bg-blue-500/10" },
  // "Búsqueda" moved to its own dedicated module below
];

interface GeoState {
  loading: boolean;
  latitude: string;
  longitude: string;
  address: string;
  error: string;
}

export function ReportForm() {
  const [showSearch, setShowSearch] = useState(false);
  const [location, setLocation] = useState("");
  const [geo, setGeo] = useState<GeoState>({
    loading: false, latitude: "", longitude: "", address: "", error: "",
  });
  const [selectedEmergency, setSelectedEmergency] = useState("");
  const [description, setDescription] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const requestLocation = () => {
    if (!navigator.geolocation) {
      setGeo((prev) => ({
        ...prev,
        error: "Geolocalización no disponible en este navegador.",
      }));
      return;
    }

    setGeo({ loading: true, latitude: "", longitude: "", address: "", error: "" });
    setLocation("Obteniendo ubicación...");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        setGeo((prev) => ({
          ...prev,
          loading: false,
          latitude: latitude.toFixed(6),
          longitude: longitude.toFixed(6),
        }));

        // Reverse geocoding for address
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=10`,
            { signal: AbortSignal.timeout(5000) }
          );
          const data = await response.json();
          const city = data.address?.city || data.address?.town || data.address?.village || data.address?.state || "Ubicación detectada";
          setLocation(city);
          setGeo((prev) => ({ ...prev, address: city }));
        } catch {
          setLocation(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
        }
      },
      (error) => {
        const messages: Record<number, string> = {
          1: "Permiso de ubicación denegado. Actívalo en la configuración del navegador.",
          2: "No se pudo obtener la ubicación. Intenta de nuevo.",
          3: "La solicitud expiró. Asegúrate de tener señal GPS.",
        };
        const msg = messages[error.code] || "Error al obtener ubicación.";
        setLocation("");
        setGeo((prev) => ({ ...prev, loading: false, error: msg }));
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    if (!selectedEmergency) errs.emergency = "Selecciona un tipo de emergencia";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError("");
    if (!validate()) return;

    const report = {
      type: selectedEmergency,
      location,
      latitude: geo.latitude,
      longitude: geo.longitude,
      description,
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    };

    try {
      const existing = JSON.parse(localStorage.getItem("sv_emergency_reports") || "[]");
      existing.push(report);
      localStorage.setItem("sv_emergency_reports", JSON.stringify(existing));
      setSubmitted(true);
    } catch {
      setSubmitError("Error al guardar el reporte. Intenta de nuevo.");
    }
  };

  if (showSearch) {
    return (
      <>
        <div className="container mx-auto max-w-2xl px-4 pt-4">
          <button
            type="button"
            onClick={() => setShowSearch(false)}
            className="flex items-center gap-1 text-body-sm text-primary hover:underline mb-4"
          >
            <span className="material-icons text-base">arrow_back</span>
            Volver a Reporte Rápido
          </button>
        </div>
        <MissingPersonForm />
      </>
    );
  }

  if (submitted) {
    return (
    <section id="reporte-rapido" className="py-16 px-4 bg-surface-container-low">
        <div className="container mx-auto max-w-xl bg-surface-container-lowest p-8 rounded-xl shadow-sm border border-outline/5 text-center">
          <span className="material-icons text-6xl text-primary mb-4">check_circle</span>
          <h2 className="text-heading-lg font-heading font-bold mb-2 text-on-surface">
            ¡Reporte enviado!
          </h2>
          <p className="text-body-md text-on-surface-variant mb-6">
            Tu reporte ha sido registrado. La información será canalizada a los equipos de asistencia.
          </p>
          <Button variant="primary" onClick={() => { setSubmitted(false); resetForm(); }}>
            Nuevo reporte
          </Button>
        </div>
      </section>
    );
  }

  const resetForm = () => {
    setSelectedEmergency("");
    setDescription("");
    setLocation("");
    setGeo({ loading: false, latitude: "", longitude: "", address: "", error: "" });
    setErrors({});
    setSubmitError("");
  };

  return (
    <section id="reporte-rapido" className="py-16 px-4 bg-surface-container-low">
      <div className="container mx-auto max-w-xl bg-surface-container-lowest p-8 rounded-xl shadow-sm border border-outline/5">
        <h2 className="text-heading-lg font-heading font-bold text-center mb-2 text-on-surface">
          Reporte Rápido
        </h2>
        <p className="text-body-md text-on-surface-variant text-center mb-8">
          Envía información en tiempo real para canalizar asistencia inmediata.
        </p>

        {/* Missing Persons CTA — prominent, styled as a banner */}
        <div className="mb-8 p-4 rounded-xl bg-purple-600/10 border border-purple-600/20">
          <div className="flex items-start gap-3">
            <span className="material-icons text-purple-600 text-2xl mt-0.5">person_search</span>
            <div className="flex-1">
              <h3 className="text-label-md font-bold text-purple-700 dark:text-purple-300">
                ¿Buscas a un familiar?
              </h3>
              <p className="text-body-sm text-on-surface-variant mt-1 mb-3">
                Si no has podido contactar a alguien tras el terremoto, usa nuestro módulo especializado de búsqueda de personas.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowSearch(true)}
                className="border-purple-600 text-purple-600 hover:bg-purple-600/10"
              >
                <span className="material-icons text-lg">person_search</span>
                Ir a Búsqueda de Personas
              </Button>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Geolocation */}
          <FormGroup label="Ubicación de la Emergencia">
            <div className="flex flex-col sm:flex-row gap-2">
              <Input
                placeholder="Ciudad, estado o coordenadas"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full sm:flex-1"
                disabled={geo.loading}
              />
              <Button
                type="button"
                variant="outline"
                onClick={requestLocation}
                disabled={geo.loading}
                className="px-3 w-full sm:w-auto"
                title="Usar mi ubicación actual"
              >
                <span className={`material-icons ${geo.loading ? "animate-spin" : ""}`}>
                  {geo.loading ? "autorenew" : "my_location"}
                </span>
              </Button>
            </div>
            {geo.latitude && geo.longitude && (
              <a
                href={`https://www.google.com/maps?q=${geo.latitude},${geo.longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-body-xs text-primary hover:underline mt-1 inline-block"
              >
                Coordenadas precisas: {geo.latitude}, {geo.longitude} — Ver en mapa ↗
              </a>
            )}
            {geo.error && (
              <p className="text-body-sm text-error mt-1">{geo.error}</p>
            )}
          </FormGroup>

          {/* Emergency type selector */}
          <FormGroup label="Tipo de Emergencia" required>
            {errors.emergency && (
              <p className="text-body-sm text-error mb-2">{errors.emergency}</p>
            )}
            <div className="grid grid-cols-3 gap-3 mt-1">
              {EMERGENCY_TYPES.map((type) => {
                const isSelected = selectedEmergency === type.value;
                return (
                  <label
                    key={type.value}
                    className={`flex flex-col items-center justify-center p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      isSelected
                        ? "border-primary bg-primary/5 text-primary scale-[1.02] shadow-sm"
                        : "border-outline/10 hover:border-outline/30 text-on-surface-variant hover:bg-surface-container-low"
                    }`}
                  >
                    <input
                      type="radio"
                      name="emergencyType"
                      value={type.value}
                      checked={isSelected}
                      onChange={() => setSelectedEmergency(type.value)}
                      className="sr-only"
                    />
                    <span className={`material-icons text-3xl p-2 rounded-full mb-2 ${type.color}`}>
                      {type.icon}
                    </span>
                    <span className="text-label-md font-semibold text-center">{type.label}</span>
                  </label>
                );
              })}
            </div>
          </FormGroup>

          {/* Description */}
          <FormGroup label="Descripción Breve (Opcional)">
            <Textarea
              rows={3}
              placeholder="¿Qué asistencia se necesita con mayor urgencia?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </FormGroup>

          {submitError && (
            <div className="p-3 rounded-lg bg-error/10 border border-error/30 text-body-sm text-error">
              {submitError}
            </div>
          )}

          {/* Submit */}
          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full font-bold shadow-md"
            disabled={geo.loading || !selectedEmergency}
          >
            Enviar Reporte Rápido
          </Button>
        </form>
      </div>
    </section>
  );
}

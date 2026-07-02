import { useState, useCallback, useEffect } from "react";
import { AddressAutocomplete, fetchAddressFromCoords } from "@/shared";
import type { AddressSuggestion } from "@/shared";
import type { SightingReport } from "@/context/DataContext";

interface Props {
  open: boolean;
  onClose: () => void;
  /** Persona desaparecida para pre‑cargar el formulario */
  person: { cedula: string; firstName: string; lastName: string } | null;
  onSave: (sighting: SightingReport) => void;
}

const PHYSICAL_STATES = [
  { key: "uninjured", label: "Sin lesiones", icon: "favorite", color: "text-success" },
  { key: "minor", label: "Lesiones menores", icon: "bandage", color: "text-tertiary" },
  { key: "major", label: "Lesiones mayores", icon: "local_hospital", color: "text-warning" },
  { key: "deceased", label: "Caso fatal", icon: "heart_broken", color: "text-on-surface-variant" },
] as const;

export default function SightingReportModal({ open, onClose, person, onSave }: Props) {
  const [description, setDescription] = useState("");
  const [physicalState, setPhysicalState] = useState("uninjured");
  const [transferredTo, setTransferredTo] = useState("");
  const [notes, setNotes] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [locationText, setLocationText] = useState("");
  const [geoLoading, setGeoLoading] = useState(false);
  const [geoError, setGeoError] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Reset cuando se abre
  useEffect(() => {
    if (!open) return;
    setDescription(person ? `${person.firstName} ${person.lastName}` : "");
    setPhysicalState("uninjured");
    setTransferredTo("");
    setNotes("");
    setLatitude("");
    setLongitude("");
    setLocationText("");
    setGeoError("");
    setError("");
  }, [open, person]);

  const requestGeo = useCallback(() => {
    if (!navigator.geolocation) {
      setGeoError("Geolocalización no disponible");
      return;
    }
    setGeoLoading(true);
    setGeoError("");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude.toFixed(6);
        const lng = pos.coords.longitude.toFixed(6);
        const addr = await fetchAddressFromCoords(lat, lng);
        setLatitude(lat);
        setLongitude(lng);
        setLocationText(addr?.full || `${lat}, ${lng}`);
        setGeoLoading(false);
      },
      () => { setGeoError("No se pudo obtener la ubicación"); setGeoLoading(false); },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }, []);

  const handleSave = useCallback(() => {
    if (!description.trim()) { setError("La descripción es obligatoria"); return; }
    setSaving(true);
    const sighting: SightingReport = {
      id: `sight-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      cedula: person?.cedula || "",
      personDescription: description.trim(),
      latitude,
      longitude,
      physicalState,
      transferredTo: transferredTo.trim(),
      notes: notes.trim(),
      createdAt: new Date().toISOString(),
      status: "pending_review",
    };
    onSave(sighting);
    setSaving(false);
    onClose();
  }, [description, latitude, longitude, notes, onClose, onSave, person, physicalState, transferredTo]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-4 pb-4 sm:pt-8 sm:pb-8 overflow-y-auto bg-black/40 backdrop-blur-sm">
      <div className="relative bg-surface rounded-2xl shadow-xl w-full max-w-lg mx-4">
        {/* Header */}
        <div className="sticky top-0 bg-surface z-10 flex items-center justify-between px-6 pt-5 pb-3 border-b border-outline/10 rounded-t-2xl">
          <h2 className="text-heading-sm font-heading font-bold text-on-surface">Reportar avistamiento</h2>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-surface-container-high transition-colors">
            <span className="material-icons text-on-surface-variant">close</span>
          </button>
        </div>

        <div className="px-6 py-4 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-error/10 border border-error/30 text-body-sm text-error">{error}</div>
          )}

          {/* Descripción del avistamiento */}
          <div className="space-y-1">
            <p className="text-body-xs text-on-surface-variant font-semibold">Descripción *</p>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 rounded-lg border border-outline/20 bg-surface text-body-md text-on-surface focus:outline-none focus:border-primary resize-y"
              placeholder="Describe lo que se observó..."
            />
          </div>

          {/* Estado físico */}
          <div className="space-y-1">
            <p className="text-body-xs text-on-surface-variant font-semibold">Estado físico</p>
            <div className="flex flex-wrap gap-2">
              {PHYSICAL_STATES.map((st) => (
                <button
                  key={st.key}
                  type="button"
                  onClick={() => setPhysicalState(st.key)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-body-xs font-medium border transition-all ${
                    physicalState === st.key
                      ? "bg-primary/10 border-primary text-primary shadow-sm"
                      : "bg-surface-container-high/50 border-outline/10 text-on-surface-variant hover:border-outline/30"
                  }`}
                >
                  <span className="material-icons text-sm">{st.icon}</span>
                  {st.label}
                </button>
              ))}
            </div>
          </div>

          {/* Trasladado a */}
          <div className="space-y-1">
            <p className="text-body-xs text-on-surface-variant font-semibold">Trasladado a (opcional)</p>
            <input
              type="text"
              value={transferredTo}
              onChange={(e) => setTransferredTo(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-outline/20 bg-surface text-body-md text-on-surface focus:outline-none focus:border-primary"
              placeholder="Hospital, refugio, comando…"
            />
          </div>

          {/* Notas */}
          <div className="space-y-1">
            <p className="text-body-xs text-on-surface-variant font-semibold">Notas adicionales (opcional)</p>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              className="w-full px-3 py-2 rounded-lg border border-outline/20 bg-surface text-body-md text-on-surface focus:outline-none focus:border-primary resize-y"
              placeholder="Información relevante…"
            />
          </div>

          {/* Ubicación */}
          <div className="space-y-1">
            <p className="text-body-xs text-on-surface-variant font-semibold">Ubicación del avistamiento</p>
            <AddressAutocomplete
              value={locationText}
              onChange={setLocationText}
              onSelect={(suggestion: AddressSuggestion) => {
                setLocationText(suggestion.displayName);
                setLatitude(suggestion.lat);
                setLongitude(suggestion.lng);
              }}
              placeholder="Dirección o sitio cercano"
              countryCodes="ve"
            />
            <div className="flex items-center gap-2 mt-1">
              <button
                type="button"
                onClick={requestGeo}
                disabled={geoLoading}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 text-primary text-body-xs font-semibold hover:bg-primary/20 transition-colors disabled:opacity-50"
              >
                <span className={`material-icons text-sm ${geoLoading ? "animate-spin" : ""}`}>
                  {geoLoading ? "autorenew" : "my_location"}
                </span>
                {geoLoading ? "Obteniendo…" : "Usar mi ubicación"}
              </button>
              {latitude && longitude && (
                <span className="text-body-xs text-on-surface-variant/60">
                  {parseFloat(latitude).toFixed(4)}, {parseFloat(longitude).toFixed(4)}
                </span>
              )}
            </div>
            {geoError && <p className="text-body-xs text-error mt-1">{geoError}</p>}
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-surface border-t border-outline/10 px-6 py-3 flex justify-end gap-3 rounded-b-2xl">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-outline/20 text-body-sm font-semibold text-on-surface hover:bg-surface-container-high transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-4 py-2 rounded-lg bg-primary text-on-primary text-body-sm font-semibold hover:brightness-110 transition-all disabled:opacity-50 flex items-center gap-1.5"
          >
            {saving ? (
              <><span className="material-icons text-sm animate-spin">autorenew</span> Guardando…</>
            ) : (
              "Guardar avistamiento"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

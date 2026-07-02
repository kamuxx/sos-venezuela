import { useState, useCallback, useEffect, useRef, useMemo } from "react";
import type { Hospital } from "@/context/DataContext";
import BodyPartSelector from "@/components/BodyPartSelector";
import venezuelaLocations from "@/data/venezuela-locations.json";

interface Props {
  open: boolean;
  onClose: () => void;
  /** Persona desaparecida para pre‑cargar el formulario */
  person: { cedula: string; firstName: string; lastName: string; contact?: string } | null;
  /** Lista de hospitales desde el contexto */
  hospitals: Hospital[];
  /** Callback cuando se guarda el encuentro */
  onSave: (data: {
    firstName: string;
    lastName: string;
    cedula: string;
    phone: string;
    hospitalId?: string;
    hospitalName?: string;
    conditions: string[];
    injuredParts: string[];
    state: string;
    municipality: string;
    notes: string;
    source: "quick" | "care_center";
  }) => void;
}

const CONDITION_OPTIONS = [
  "Sin lesiones",
  "Lesiones menores",
  "Lesiones mayores",
  "Fractura",
  "Quemaduras",
  "Deshidratación",
  "Traumatismo",
  "Hemorragia",
  "Infección",
  "Embarazo",
  "Enfermedad crónica",
  "Salud mental",
  "Desorientación",
  "Otro",
] as const;

export default function EncounterRegistrationModal({ open, onClose, person, hospitals, onSave }: Props) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [selectedHospitalId, setSelectedHospitalId] = useState("");
  const [customHospital, setCustomHospital] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const autocompleteRef = useRef<HTMLDivElement>(null);
  const [conditions, setConditions] = useState<string[]>([]);
  const [injuredParts, setInjuredParts] = useState<string[]>([]);
  // Estado autocomplete
  const [stateSearch, setStateSearch] = useState("");
  const [selectedState, setSelectedState] = useState("");
  const [showStateDropdown, setShowStateDropdown] = useState(false);
  const stateRef = useRef<HTMLDivElement>(null);
  // Municipio autocomplete
  const [municipalitySearch, setMunicipalitySearch] = useState("");
  const [selectedMunicipality, setSelectedMunicipality] = useState("");
  const [showMunicipalityDropdown, setShowMunicipalityDropdown] = useState(false);
  const municipalityRef = useRef<HTMLDivElement>(null);
  const [stateVal, setStateVal] = useState("");
  const [municipality, setMunicipality] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Reset cuando se abre
  useEffect(() => {
    if (!open) return;
    setFirstName(person?.firstName || "");
    setLastName(person?.lastName || "");
    setPhone(person?.contact || "");
    setSelectedHospitalId("");
    setCustomHospital("");
    setSearchTerm("");
    setShowDropdown(false);
    setConditions([]);
    setInjuredParts([]);
    setStateSearch("");
    setSelectedState("");
    setShowStateDropdown(false);
    setMunicipalitySearch("");
    setSelectedMunicipality("");
    setShowMunicipalityDropdown(false);
    setStateVal("");
    setMunicipality("");
    setNotes("");
    setError("");
  }, [open, person]);

  // Estados desde venezuela-locations
  const statesList = useMemo(() => venezuelaLocations.map((l) => l.state), []);

  // Estados filtrados por búsqueda
  const filteredStates = useMemo(
    () =>
      stateSearch.trim()
        ? statesList.filter((s) =>
            s.toLowerCase().includes(stateSearch.toLowerCase()),
          )
        : statesList,
    [statesList, stateSearch],
  );

  // Municipios del estado seleccionado, filtrados por búsqueda
  const filteredMunicipalities = useMemo(() => {
    if (!selectedState) return [];
    const location = venezuelaLocations.find((l) => l.state === selectedState);
    if (!location) return [];
    return municipalitySearch.trim()
      ? location.municipalities.filter((m) =>
          m.toLowerCase().includes(municipalitySearch.toLowerCase()),
        )
      : location.municipalities;
  }, [selectedState, municipalitySearch]);

  // Hospitales filtrados por búsqueda + estado/municipio
  const filteredHospitals = useMemo(() => {
    if (!searchTerm.trim()) return [];
    return hospitals.filter((h) => {
      const matchesName = h.name.toLowerCase().includes(searchTerm.toLowerCase());
      if (!selectedState) return matchesName;
      if (h.state !== selectedState) return false;
      if (!selectedMunicipality) return matchesName;
      return matchesName && h.municipality === selectedMunicipality;
    });
  }, [hospitals, searchTerm, selectedState, selectedMunicipality]);

  // Cerrar dropdowns al hacer clic fuera
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (autocompleteRef.current && !autocompleteRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
      if (stateRef.current && !stateRef.current.contains(e.target as Node)) {
        setShowStateDropdown(false);
      }
      if (municipalityRef.current && !municipalityRef.current.contains(e.target as Node)) {
        setShowMunicipalityDropdown(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  // Seleccionar un estado del dropdown
  const handleSelectState = useCallback((st: string) => {
    setSelectedState(st);
    setStateSearch(st);
    setStateVal(st);
    setSelectedMunicipality("");
    setMunicipalitySearch("");
    setMunicipality("");
    setShowStateDropdown(false);
    // Si había un hospital seleccionado de otro estado, limpiarlo
    setSelectedHospitalId("");
    setSearchTerm("");
    setCustomHospital("");
  }, []);

  // Seleccionar un municipio del dropdown
  const handleSelectMunicipality = useCallback((mun: string) => {
    setSelectedMunicipality(mun);
    setMunicipalitySearch(mun);
    setMunicipality(mun);
    setShowMunicipalityDropdown(false);
    // Si había un hospital seleccionado, verificar que pertenezca
    setSelectedHospitalId("");
    setSearchTerm("");
    setCustomHospital("");
  }, []);

  // Seleccionar un hospital del dropdown
  const handleSelectHospital = useCallback((h: Hospital) => {
    setSelectedHospitalId(h.id);
    setSearchTerm(h.name);
    setCustomHospital("");
    setSelectedState(h.state);
    setStateSearch(h.state);
    setStateVal(h.state);
    setSelectedMunicipality(h.municipality);
    setMunicipalitySearch(h.municipality);
    setMunicipality(h.municipality);
    setShowDropdown(false);
  }, []);

  // Escribir en el input de búsqueda
  const handleSearchChange = useCallback((value: string) => {
    setSearchTerm(value);
    setShowDropdown(value.trim().length > 0);
    if (!value.trim()) {
      setSelectedHospitalId("");
      setCustomHospital("");
      setStateVal("");
      setMunicipality("");
    } else {
      // Si no hay selección activa, se trata como hospital personalizado
      setSelectedHospitalId("");
      setCustomHospital(value);
    }
  }, []);

  // Limpiar selección al borrar el input de hospital
  const handleClear = useCallback(() => {
    handleSearchChange("");
  }, [handleSearchChange]);

  // Escribir en el input de estado
  const handleStateChange = useCallback((value: string) => {
    setStateSearch(value);
    setShowStateDropdown(true);
    if (!value.trim()) {
      setSelectedState("");
      setStateVal("");
      setSelectedMunicipality("");
      setMunicipalitySearch("");
      setMunicipality("");
    } else if (selectedState && value !== selectedState) {
      // El usuario está escribiendo algo distinto al estado seleccionado
      setSelectedState("");
      setStateVal(value);
      setSelectedMunicipality("");
      setMunicipalitySearch("");
      setMunicipality("");
    }
  }, [selectedState]);

  // Escribir en el input de municipio
  const handleMunicipalityChange = useCallback((value: string) => {
    setMunicipalitySearch(value);
    setShowMunicipalityDropdown(true);
    if (!value.trim()) {
      setSelectedMunicipality("");
      setMunicipality("");
    } else if (selectedMunicipality && value !== selectedMunicipality) {
      setSelectedMunicipality("");
      setMunicipality(value);
    }
  }, [selectedMunicipality]);

  const toggleCondition = useCallback((cond: string) => {
    setConditions((prev) =>
      prev.includes(cond) ? prev.filter((c) => c !== cond) : [...prev, cond],
    );
  }, []);

  const handleSave = useCallback(() => {
    if (!firstName.trim()) { setError("El nombre es obligatorio"); return; }
    if (!selectedHospitalId && !customHospital.trim()) { setError("Selecciona un hospital o escribe el nombre"); return; }
    setSaving(true);

    const hospital = selectedHospitalId
      ? hospitals.find((h) => h.id === selectedHospitalId)
      : undefined;

    onSave({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      cedula: person?.cedula || "",
      phone: phone.trim(),
      hospitalId: hospital?.id,
      hospitalName: hospital?.name || customHospital.trim(),
      conditions,
      injuredParts,
      state: stateVal || hospital?.state || "",
      municipality: municipality || hospital?.municipality || "",
      notes: notes.trim(),
      source: selectedHospitalId ? "care_center" : "quick",
    });

    setSaving(false);
    onClose();
  }, [firstName, lastName, person, phone, selectedHospitalId, customHospital, conditions, stateVal, municipality, notes, hospitals, onSave, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-4 pb-4 sm:pt-8 sm:pb-8 overflow-y-auto bg-black/40 backdrop-blur-sm">
      <div className="relative bg-surface rounded-2xl shadow-xl w-full max-w-lg mx-4">
        {/* Header */}
        <div className="sticky top-0 bg-surface z-10 flex items-center justify-between px-6 pt-5 pb-3 border-b border-outline/10 rounded-t-2xl">
          <h2 className="text-heading-sm font-heading font-bold text-on-surface">Registrar encuentro clínico</h2>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-surface-container-high transition-colors">
            <span className="material-icons text-on-surface-variant">close</span>
          </button>
        </div>

        <div className="px-6 py-4 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-error/10 border border-error/30 text-body-sm text-error">{error}</div>
          )}

          {/* Nombre completo */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <p className="text-body-xs text-on-surface-variant font-semibold">Nombre *</p>
              <input
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-outline/20 bg-surface text-body-md text-on-surface focus:outline-none focus:border-primary"
                placeholder="Nombres"
              />
            </div>
            <div className="space-y-1">
              <p className="text-body-xs text-on-surface-variant font-semibold">Apellidos</p>
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-outline/20 bg-surface text-body-md text-on-surface focus:outline-none focus:border-primary"
                placeholder="Apellidos"
              />
            </div>
          </div>

          {/* Cédula y teléfono */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <p className="text-body-xs text-on-surface-variant font-semibold">Cédula</p>
              <input
                type="text"
                value={person?.cedula || ""}
                disabled
                className="w-full px-3 py-2 rounded-lg border border-outline/10 bg-surface-container-high/50 text-body-md text-on-surface/50 cursor-not-allowed"
              />
            </div>
            <div className="space-y-1">
              <p className="text-body-xs text-on-surface-variant font-semibold">Teléfono</p>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-outline/20 bg-surface text-body-md text-on-surface focus:outline-none focus:border-primary"
                placeholder="+58 412 1234567"
              />
            </div>
          </div>

          {/* Hospital autocomplete — filtrado por estado/municipio si están seleccionados */}
          <div className="space-y-1" ref={autocompleteRef}>
            <p className="text-body-xs text-on-surface-variant font-semibold">
              Hospital / Centro de salud *
              {selectedState && (
                <span className="font-normal text-on-surface-variant/60 ml-1">
                  en {selectedState}{selectedMunicipality ? `, ${selectedMunicipality}` : ""}
                </span>
              )}
            </p>
            <div className="relative">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => handleSearchChange(e.target.value)}
                onFocus={() => { if (searchTerm.trim()) setShowDropdown(true); }}
                className="w-full px-3 py-2 pr-8 rounded-lg border border-outline/20 bg-surface text-body-md text-on-surface focus:outline-none focus:border-primary"
                placeholder={selectedState ? "Buscar hospital en este estado…" : "Buscar hospital por nombre…"}
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={handleClear}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded-full hover:bg-surface-container-high transition-colors"
                >
                  <span className="material-icons text-sm text-on-surface-variant">close</span>
                </button>
              )}
              {/* Dropdown */}
              {showDropdown && filteredHospitals.length > 0 && (
                <div className="absolute z-20 mt-1 w-full max-h-48 overflow-y-auto rounded-lg border border-outline/10 bg-surface shadow-lg">
                  {filteredHospitals.map((h) => {
                    const idx = h.name.toLowerCase().indexOf(searchTerm.toLowerCase());
                    const before = idx > 0 ? h.name.slice(0, idx) : "";
                    const match = searchTerm ? h.name.slice(idx, idx + searchTerm.length) : "";
                    const after = idx + (searchTerm?.length || 0) < h.name.length ? h.name.slice(idx + (searchTerm?.length || 0)) : "";
                    return (
                      <button
                        key={h.id}
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => handleSelectHospital(h)}
                        className="w-full text-left px-3 py-2 text-body-sm text-on-surface hover:bg-surface-container-high transition-colors flex flex-col"
                      >
                        <span>
                          {before}<strong className="text-primary">{match}</strong>{after}
                        </span>
                        <span className="text-body-xs text-on-surface-variant/60">{h.state} — {h.municipality}</span>
                      </button>
                    );
                  })}
                </div>
              )}
              {showDropdown && searchTerm.trim() && filteredHospitals.length === 0 && (
                <div className="absolute z-20 mt-1 w-full rounded-lg border border-outline/10 bg-surface shadow-lg px-3 py-2 text-body-xs text-on-surface-variant">
                  Usando nombre personalizado: <strong>{searchTerm}</strong>
                </div>
              )}
            </div>
            {selectedHospitalId && (
              <p className="text-body-xs text-success mt-1 flex items-center gap-1">
                <span className="material-icons text-sm">check_circle</span>
                {
                  (() => {
                    const h = hospitals.find((x) => x.id === selectedHospitalId);
                    return h ? `${h.name} — ${h.state}` : "";
                  })()
                }
              </p>
            )}
          </div>

          {/* Condiciones médicas */}
          <div className="space-y-1">
            <p className="text-body-xs text-on-surface-variant font-semibold">Condiciones médicas</p>
            <div className="flex flex-wrap gap-1.5">
              {CONDITION_OPTIONS.map((cond) => (
                <button
                  key={cond}
                  type="button"
                  onClick={() => toggleCondition(cond)}
                  className={`px-2.5 py-1 rounded-full text-body-xs font-medium border transition-all ${
                    conditions.includes(cond)
                      ? "bg-primary/10 border-primary text-primary shadow-sm"
                      : "bg-surface-container-high/50 border-outline/10 text-on-surface-variant hover:border-outline/30"
                  }`}
                >
                  {conditions.includes(cond) && <span className="material-icons text-xs align-middle mr-0.5">check</span>}
                  {cond}
                </button>
              ))}
            </div>
          </div>

          {/* Partes del cuerpo lesionadas — visible si hay condiciones activas (excluyendo "Sin lesiones") */}
          {conditions.length > 0 && !conditions.includes("Sin lesiones") && (
            <div className="space-y-2 pt-1">
              <p className="text-body-xs text-on-surface-variant font-semibold">
                Partes del cuerpo afectadas
                <span className="font-normal text-on-surface-variant/60 ml-1">(opcional — selecciona las zonas)</span>
              </p>
              <BodyPartSelector
                value={injuredParts}
                onChange={setInjuredParts}
              />
            </div>
          )}

          {/* Estado / Municipio — autocompletes en cascada */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1" ref={stateRef}>
              <p className="text-body-xs text-on-surface-variant font-semibold">Estado</p>
              <div className="relative">
                <input
                  type="text"
                  value={stateSearch}
                  onChange={(e) => handleStateChange(e.target.value)}
                  onFocus={() => setShowStateDropdown(true)}
                  className="w-full px-3 py-2 rounded-lg border border-outline/20 bg-surface text-body-md text-on-surface focus:outline-none focus:border-primary"
                  placeholder="Ej: Miranda"
                />
                {selectedState && (
                  <button
                    type="button"
                    onClick={() => { handleStateChange(""); setShowStateDropdown(false); }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded-full hover:bg-surface-container-high transition-colors"
                  >
                    <span className="material-icons text-sm text-on-surface-variant">close</span>
                  </button>
                )}
                {showStateDropdown && filteredStates.length > 0 && (
                  <div className="absolute z-20 mt-1 w-full max-h-48 overflow-y-auto rounded-lg border border-outline/10 bg-surface shadow-lg">
                    {filteredStates.map((st) => {
                      const idx = st.toLowerCase().indexOf(stateSearch.toLowerCase());
                      const before = idx > 0 ? st.slice(0, idx) : "";
                      const match = stateSearch ? st.slice(idx, idx + stateSearch.length) : "";
                      const after = idx + (stateSearch?.length || 0) < st.length ? st.slice(idx + (stateSearch?.length || 0)) : "";
                      return (
                        <button
                          key={st}
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => handleSelectState(st)}
                          className={`w-full text-left px-3 py-2 text-body-sm transition-colors ${
                            st === selectedState
                              ? "bg-primary/10 text-primary"
                              : "text-on-surface hover:bg-surface-container-high"
                          }`}
                        >
                          {before}<strong className="text-primary">{match}</strong>{after}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
            <div className="space-y-1" ref={municipalityRef}>
              <p className="text-body-xs text-on-surface-variant font-semibold">Municipio</p>
              <div className="relative">
                <input
                  type="text"
                  value={municipalitySearch}
                  onChange={(e) => handleMunicipalityChange(e.target.value)}
                  onFocus={() => { if (selectedState) setShowMunicipalityDropdown(true); }}
                  className="w-full px-3 py-2 rounded-lg border border-outline/20 bg-surface text-body-md text-on-surface focus:outline-none focus:border-primary disabled:opacity-50"
                  placeholder={selectedState ? "Ej: Sucre" : "Selecciona un estado primero"}
                  disabled={!selectedState}
                />
                {selectedMunicipality && (
                  <button
                    type="button"
                    onClick={() => { handleMunicipalityChange(""); setShowMunicipalityDropdown(false); }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded-full hover:bg-surface-container-high transition-colors"
                  >
                    <span className="material-icons text-sm text-on-surface-variant">close</span>
                  </button>
                )}
                {showMunicipalityDropdown && filteredMunicipalities.length > 0 && (
                  <div className="absolute z-20 mt-1 w-full max-h-48 overflow-y-auto rounded-lg border border-outline/10 bg-surface shadow-lg">
                    {filteredMunicipalities.map((mun) => {
                      const idx = mun.toLowerCase().indexOf(municipalitySearch.toLowerCase());
                      const before = idx > 0 ? mun.slice(0, idx) : "";
                      const match = municipalitySearch ? mun.slice(idx, idx + municipalitySearch.length) : "";
                      const after = idx + (municipalitySearch?.length || 0) < mun.length ? mun.slice(idx + (municipalitySearch?.length || 0)) : "";
                      return (
                        <button
                          key={mun}
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => handleSelectMunicipality(mun)}
                          className={`w-full text-left px-3 py-2 text-body-sm transition-colors ${
                            mun === selectedMunicipality
                              ? "bg-primary/10 text-primary"
                              : "text-on-surface hover:bg-surface-container-high"
                          }`}
                        >
                          {before}<strong className="text-primary">{match}</strong>{after}
                        </button>
                      );
                    })}
                  </div>
                )}
                {showMunicipalityDropdown && municipalitySearch.trim() && filteredMunicipalities.length === 0 && (
                  <div className="absolute z-20 mt-1 w-full rounded-lg border border-outline/10 bg-surface shadow-lg px-3 py-2 text-body-xs text-on-surface-variant">
                    Usando nombre personalizado: <strong>{municipalitySearch}</strong>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Notas */}
          <div className="space-y-1">
            <p className="text-body-xs text-on-surface-variant font-semibold">Notas (opcional)</p>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              className="w-full px-3 py-2 rounded-lg border border-outline/20 bg-surface text-body-md text-on-surface focus:outline-none focus:border-primary resize-y"
              placeholder="Información adicional sobre la atención…"
            />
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
            className="px-4 py-2 rounded-lg bg-tertiary text-white text-body-sm font-semibold hover:brightness-110 transition-all disabled:opacity-50 flex items-center gap-1.5"
          >
            {saving ? (
              <><span className="material-icons text-sm animate-spin">autorenew</span> Guardando…</>
            ) : (
              "Registrar encuentro"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

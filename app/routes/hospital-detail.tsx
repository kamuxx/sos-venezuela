import { useMemo } from "react";
import { Link, useParams } from "react-router";
import type { Route } from "./+types/hospital-detail";
import hospitalsData from "@/data/hospitales.json";
import { HeroSection } from "@/components/HeroSection";
import { HospitalCases } from "@/components/HospitalCases";

interface Hospital {
  id: string;
  name: string;
  type: string;
  address: string;
  latitude: string;
  longitude: string;
  state: string;
  municipality: string;
}

const TYPE_COLORS: Record<string, string> = {
  "Hospital General": "bg-error/10 text-error border-error/20",
  "Hospital Universitario": "bg-primary/10 text-primary border-primary/20",
  "Hospital Pediátrico": "bg-tertiary/10 text-tertiary border-tertiary/20",
  "Hospital Oncológico": "bg-warning/10 text-warning border-warning/20",
  "Hospital Militar": "bg-on-surface/10 text-on-surface border-on-surface/20",
  "Clínica Privada": "bg-success/10 text-success border-success/20",
  "Ambulatorio": "bg-surface-container-high text-on-surface-variant border-outline/20",
  "CDI": "bg-surface-container-high text-on-surface-variant border-outline/20",
};

export function meta({}: Route.MetaArgs) {
  return [{ title: "Hospital — SOSVenezuela" }];
}

export default function HospitalDetail() {
  const { id } = useParams();
  const allHospitals = hospitalsData as Hospital[];
  const hospital = useMemo(() => allHospitals.find((h) => h.id === id), [id]);

  if (!hospital) {
    return (
      <section className="py-20 px-4 bg-surface min-h-screen">
        <div className="container mx-auto max-w-lg text-center">
          <span className="material-icons text-6xl text-on-surface-variant/30 mb-4">local_hospital</span>
          <h1 className="text-heading-md font-heading font-bold text-on-surface mb-2">Centro no encontrado</h1>
          <p className="text-body-md text-on-surface-variant mb-6">El centro médico que buscas no está registrado.</p>
          <Link to="/hospitales" className="inline-flex items-center gap-1 text-primary hover:underline text-body-md font-semibold">
            <span className="material-icons">arrow_back</span> Volver a Hospitales
          </Link>
        </div>
      </section>
    );
  }

  // Totals from localStorage (lightweight, only counts)
  const totals = useMemo(() => {
    let vinculados = 0, desaparecidos = 0, avistamientos = 0;
    const nl = hospital.name.toLowerCase();
    try {
      const sights: any[] = JSON.parse(localStorage.getItem("sv_sighting_reports") || "[]");
      for (const s of sights) {
        const t = (s.transferredTo || "").toLowerCase();
        const n = (s.notes || "").toLowerCase();
        if (t.includes(nl) || n.includes(nl)) avistamientos++;
      }
    } catch {}
    vinculados = avistamientos;
    return { vinculados, desaparecidos, avistamientos };
  }, [hospital.name]);

  const typeColor = TYPE_COLORS[hospital.type] || "bg-surface-container-high text-on-surface-variant";
  const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${hospital.latitude},${hospital.longitude}`;

  return (
    <>
      {/* ═══ HERO SECTION ═══ */}
      <HeroSection
        variant="minimal"
        title={hospital.name}
        description={hospital.address}
        backLink={{ to: "/hospitales", label: "Volver a Hospitales" }}
        badge={{ label: hospital.type, className: typeColor }}
        location={`${hospital.state} · ${hospital.municipality}`}
        primaryCta={{ label: "Cómo llegar", href: googleMapsUrl }}
        stats={[
          { value: totals.vinculados, label: "casos vinculados" },
          { value: totals.desaparecidos, label: "desaparecidos" },
          { value: totals.avistamientos, label: "avistamientos" },
        ]}
      />

      {/* ═══ MAIN CONTENT ═══ */}
      <section className="py-12 px-4 bg-surface min-h-screen">
        <div className="container mx-auto max-w-6xl">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Columna principal */}
            <div className="lg:col-span-2 space-y-6">
              {/* Información */}
              <div className="bg-surface rounded-xl shadow-sm border border-outline/5 p-6">
                <h2 className="text-label-md font-semibold text-on-surface mb-4 flex items-center gap-1.5">
                  <span className="material-icons text-primary text-lg">info</span>
                  Información del centro
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <InfoRow icon="map" label="Estado" value={hospital.state} />
                  <InfoRow icon="map" label="Municipio" value={hospital.municipality} />
                  <InfoRow icon="category" label="Tipo" value={hospital.type} />
                  <InfoRow icon="pin_drop" label="Coordenadas" value={`${hospital.latitude}, ${hospital.longitude}`} />
                </div>
              </div>

              {/* Mapa */}
              <div className="bg-surface rounded-xl shadow-sm border border-outline/5 p-6">
                <h2 className="text-label-md font-semibold text-on-surface mb-3 flex items-center gap-1.5">
                  <span className="material-icons text-primary text-lg">map</span>
                  Ubicación
                </h2>
                <div className="rounded-lg overflow-hidden border border-outline/10">
                  <iframe
                    title="Mapa"
                    src={`https://www.openstreetmap.org/export/embed.html?bbox=${+hospital.longitude - 0.004},${+hospital.latitude - 0.004},${+hospital.longitude + 0.004},${+hospital.latitude + 0.004}&layer=mapnik&marker=${hospital.latitude},${hospital.longitude}`}
                    width="100%" height="300" className="block" loading="lazy" referrerPolicy="no-referrer"
                  />
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Casos vinculados al centro */}
              <HospitalCases
                hospitalName={hospital.name}
              />

              {/* Enlaces rápidos */}
              <div className="bg-surface rounded-xl shadow-sm border border-outline/5 p-5">
                <h2 className="text-label-md font-semibold text-on-surface mb-3 flex items-center gap-1.5">
                  <span className="material-icons text-primary">link</span>
                  Enlaces rápidos
                </h2>
                <div className="space-y-2">
                  <a href={googleMapsUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-body-sm text-primary hover:underline">
                    <span className="material-icons text-base">directions</span>
                    Abrir en Google Maps
                  </a>
                  <Link to={`/hospitales/${hospital.id}/casos`} className="flex items-center gap-2 text-body-sm text-primary hover:underline">
                    <span className="material-icons text-base">person_search</span>
                    Ver casos relacionados
                  </Link>
                  <Link
                    to={`/hospitales/registro?hospitalId=${hospital.id}`}
                    className="mt-1 flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-lg bg-primary text-on-primary text-label-md font-semibold hover:brightness-110 transition-all shadow-sm"
                  >
                    <span className="material-icons text-lg">person_add</span>
                    Registrar paciente
                  </Link>
                  <Link to="/hospitales" className="flex items-center gap-2 text-body-sm text-primary hover:underline">
                    <span className="material-icons text-base">local_hospital</span>
                    Ver todos los centros
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function InfoRow({ icon, label, value }: { icon: string; label: string; value: string }) {
  return (
    <div className="flex items-start gap-2">
      <span className="material-icons text-base text-on-surface-variant/50 mt-0.5">{icon}</span>
      <div>
        <p className="text-body-xs text-on-surface-variant/60">{label}</p>
        <p className="text-body-sm font-medium text-on-surface">{value}</p>
      </div>
    </div>
  );
}

import { useParams, Link } from "react-router";
import type { Route } from "./+types/centro-detail";
import centersData from "@/data/centros-de-acopio.json";
import type { CentroDeAcopio } from "@/shared/donation-form/types";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Centro de Acopio — SOSVenezuela" }];
}

export default function CentroDetail() {
  const { uuid } = useParams();
  const centers = centersData as CentroDeAcopio[];
  const center = centers.find((c) => c.uuid === uuid);

  if (!center) {
    return (
      <section className="py-20 px-4 bg-surface min-h-screen">
        <div className="container mx-auto max-w-xl text-center">
          <h1 className="text-heading-lg font-heading font-bold text-on-surface mb-4">
            Centro no encontrado
          </h1>
          <p className="text-body-md text-on-surface-variant mb-6">
            El centro de acopio que buscas no existe o ha sido removido.
          </p>
          <Link
            to="/centros-de-acopio"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary text-on-primary text-body-sm font-semibold"
          >
            Volver a centros de acopio
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 px-4 bg-surface min-h-screen">
      <div className="container mx-auto max-w-3xl">
        <Link
          to="/centros-de-acopio"
          className="inline-flex items-center gap-1 text-body-sm text-on-surface-variant hover:text-primary mb-6 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Volver a centros de acopio
        </Link>

        <div className="bg-surface rounded-xl shadow-sm border border-outline/5 p-8">
          <h1 className="text-heading-lg font-heading font-bold text-on-surface mb-1">
            {center.organization}
          </h1>
          <p className="text-body-md text-primary font-medium mb-6">{center.name}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <p className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider mb-1">
                Ubicación
              </p>
              <p className="text-body-sm text-on-surface">{center.state} · {center.municipality}</p>
              <p className="text-body-xs text-on-surface-variant mt-1">{center.address}</p>
            </div>
            <div>
              <p className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider mb-1">
                Horario
              </p>
              <p className="text-body-sm text-on-surface">{center.hours}</p>
            </div>
            <div>
              <p className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider mb-1">
                Contacto
              </p>
              <p className="text-body-sm text-on-surface">{center.phone}</p>
              <p className="text-body-xs text-on-surface-variant truncate">{center.email}</p>
            </div>
          </div>

          <div className="flex gap-3 pt-4 border-t border-outline/10">
            <Link
              to={`/centros-de-acopio/${center.uuid}/donar`}
              className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-ember-500 to-ember-600 text-white text-body-sm font-semibold transition-all hover:shadow-[0_2px_12px_rgba(212,82,10,0.3)]"
            >
              Donar ahora
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

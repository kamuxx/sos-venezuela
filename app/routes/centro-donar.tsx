import { useParams, Link } from "react-router";
import type { Route } from "./+types/centro-donar";
import centersData from "@/data/centros-de-acopio.json";
import type { CentroDeAcopio } from "@/shared/donation-form/types";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Donar — Centro de Acopio — SOSVenezuela" }];
}

export default function CentroDonar() {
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
      <div className="container mx-auto max-w-2xl">
        <Link
          to={`/centros-de-acopio/${center.uuid}`}
          className="inline-flex items-center gap-1 text-body-sm text-on-surface-variant hover:text-primary mb-6 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
          Volver al centro
        </Link>

        <div className="bg-surface rounded-xl shadow-sm border border-outline/5 p-8">
          <h1 className="text-heading-lg font-heading font-bold text-on-surface mb-1">
            Donar a {center.organization}
          </h1>
          <p className="text-body-md text-on-surface-variant mb-8">{center.name}</p>

          <div className="mb-6">
            <p className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider mb-3">
              Insumos necesarios
            </p>
            <div className="flex flex-wrap gap-2">
              {center.itemsNeeded
                .sort((a, b) => a.priority - b.priority)
                .map((item) => (
                  <span
                    key={item.name}
                    className="px-3 py-1.5 rounded-lg text-body-sm font-medium bg-primary/10 text-primary border border-primary/20"
                  >
                    {item.name}
                  </span>
                ))}
            </div>
          </div>

          <div className="p-4 rounded-lg bg-surface-container-low border border-outline/10 mb-6">
            <p className="text-[11px] font-semibold text-on-surface-variant uppercase tracking-wider mb-2">
              Instrucciones para donar
            </p>
            <p className="text-body-sm text-on-surface">{center.donationInstructions}</p>
          </div>

          <div className="flex gap-2 pt-4 border-t border-outline/10">
            <Link
              to="#"
              className="flex-1 text-center px-4 py-2.5 rounded-lg bg-gradient-to-r from-ember-500 to-ember-600 text-white text-body-sm font-semibold transition-all hover:shadow-[0_2px_12px_rgba(212,82,10,0.3)]"
            >
              Confirmar donación
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

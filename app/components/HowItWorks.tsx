const steps = [
  { icon: "edit_document", title: "Reporte", desc: "Documente la situación o víctima a través de nuestro formulario seguro y verificado." },
  { icon: "verified", title: "Validación", desc: "Nuestro equipo de moderación valida los datos para garantizar la veracidad de la ayuda." },
  { icon: "map", title: "Canalización", desc: "Asignamos los casos a los centros de apoyo o unidades de respuesta más cercanas." },
  { icon: "volunteer_activism", title: "Asistencia", desc: "La ayuda llega a quienes más la necesitan gracias a nuestra red de logística." },
];

export function HowItWorks() {
  return (
    <section className="py-16 px-4 bg-surface">
      <div className="container mx-auto max-w-4xl">
        <h2 className="text-heading-lg font-heading font-bold text-center mb-12 text-on-surface">
          Cómo Funciona la Plataforma
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {steps.map((s, i) => (
            <StepCard key={i} step={i + 1} icon={s.icon} title={s.title} desc={s.desc} />
          ))}
        </div>
      </div>
    </section>
  );
}

// --- StepCard ---
type StepCardProps = { step: number; icon: string; title: string; desc: string };

export function StepCard({ step, icon, title, desc }: StepCardProps) {
  return (
    <div className="text-center p-6 rounded-lg bg-surface-container-lowest shadow-sm">
      <span className="flex items-center justify-center w-12 h-12 rounded-full bg-primary text-on-primary text-body-lg font-bold mx-auto mb-3">
        {String(step).padStart(2, "0")}
      </span>
      <span className="material-icons text-3xl text-primary mb-2">{icon}</span>
      <h3 className="text-heading-sm font-heading font-semibold mb-2">{title}</h3>
      <p className="text-body-md text-on-surface-variant">{desc}</p>
    </div>
  );
}
const testimonials = [
  {
    quote: "Gracias a SOSVenezuela pudimos localizar el centro de salud más cercano cuando no teníamos suministros. El tiempo de respuesta fue vital para mi familia.",
    name: "María Corina",
    location: "Caracas, Distrito Capital",
  },
  {
    quote: "Como voluntario, esta plataforma me permite saber exactamente dónde se necesita mi ayuda. Es una herramienta tecnológica con alma humana.",
    name: "Juan Luis",
    location: "Valencia, Carabobo",
  },
  {
    quote: "Logramos canalizar más de 500 donaciones de medicinas en una semana gracias a la transparencia del mapa de centros de acopio.",
    name: "Ricardo P.",
    location: "Director de ONG Local",
  },
];

export function Testimonials() {
  return (
    <section className="py-16 px-4 bg-surface-container-low">
      <div className="container mx-auto max-w-5xl">
        <h2 className="text-heading-lg font-heading font-bold text-center mb-12 text-on-surface">
          Testimonios de Impacto
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((t, i) => (
            <TestimonialCard key={i} quote={t.quote} name={t.name} location={t.location} />
          ))}
        </div>
      </div>
    </section>
  );
}

// --- TestimonialCard ---
type TestimonialCardProps = { quote: string; name: string; location: string };

export function TestimonialCard({ quote, name, location }: TestimonialCardProps) {
  return (
    <article className="p-6 rounded-lg bg-surface shadow-sm">
      <span className="material-icons text-primary mb-2">format_quote</span>
      <blockquote className="text-body-md italic text-on-surface mb-4">“{quote}”</blockquote>
      <footer>
        <p className="text-body-sm font-semibold text-on-surface">{name}</p>
        <p className="text-body-sm text-on-surface-variant">{location}</p>
      </footer>
    </article>
  );
}
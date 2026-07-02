const faqs = [
  {
    question: "¿Cómo se verifican los reportes?",
    answer: "Contamos con una red de validadores en terreno y algoritmos de validación cruzada para asegurar que cada reporte sea legítimo antes de ser publicado en el mapa global.",
  },
  {
    question: "¿Mis datos están seguros?",
    answer: "Sí. SOSVenezuela utiliza encriptación de nivel bancario y políticas de privacidad estrictas. Los datos sensibles solo son accesibles por personal humanitario autorizado.",
  },
  {
    question: "¿Cómo puedo ser voluntario?",
    answer: "Puede registrarse en nuestra sección de 'Voluntariado' especificando sus habilidades y disponibilidad horaria. Una vez validado su perfil, podrá ver tareas asignadas.",
  },
];

export function FAQ() {
  return (
    <section className="py-16 px-4 bg-surface">
      <div className="container mx-auto max-w-3xl">
        <h2 className="text-heading-lg font-heading font-bold text-center mb-8 text-on-surface">
          Preguntas Frecuentes
        </h2>
        <div className="space-y-2">
          {faqs.map((f, i) => (
            <FAQItem key={i} question={f.question} answer={f.answer} />
          ))}
        </div>
      </div>
    </section>
  );
}

// --- FAQItem ---
type FAQItemProps = { question: string; answer: string };

export function FAQItem({ question, answer }: FAQItemProps) {
  return (
    <details className="group rounded-lg bg-surface-container-low overflow-hidden">
      <summary className="flex items-center justify-between p-4 cursor-pointer text-body-md font-medium text-on-surface hover:bg-surface-container transition-colors">
        {question}
        <span className="material-icons transition-transform group-open:rotate-180">expand_more</span>
      </summary>
      <div className="px-4 pb-4 text-body-md text-on-surface-variant">{answer}</div>
    </details>
  );
}
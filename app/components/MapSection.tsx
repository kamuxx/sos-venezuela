export function MapSection() {
  return (
    <section className="py-16 px-4 bg-surface">
      <div className="container mx-auto max-w-5xl">
        <h2 className="text-heading-lg font-heading font-bold text-center mb-8 text-on-surface">
          Mapa de Impacto
        </h2>
        <div className="aspect-video bg-surface-container-high rounded-lg flex items-center justify-center">
          <div className="text-center text-on-surface-variant">
            <span className="material-icons text-6xl mb-2">map</span>
            <p className="text-body-md">Mapa Interactivo Cargando…</p>
          </div>
        </div>
      </div>
    </section>
  );
}
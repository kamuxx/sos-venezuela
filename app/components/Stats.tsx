const stats = [
  { icon: "volunteer_activism", value: "15,420+", label: "Víctimas Atendidas" },
  { icon: "home_health", value: "124", label: "Centros Activos" },
  { icon: "groups", value: "3,850", label: "Voluntarios Registrados" },
];

export function Stats() {
  return (
    <section className="py-16 px-4 bg-surface-container-low">
      <div className="container mx-auto grid grid-cols-1 md:grid-cols-3 gap-8">
        {stats.map((s) => (
          <StatCard key={s.label} icon={s.icon} value={s.value} label={s.label} />
        ))}
      </div>
    </section>
  );
}

// --- StatCard ---
type StatCardProps = { icon: string; value: string; label: string };

export function StatCard({ icon, value, label }: StatCardProps) {
  return (
    <div className="text-center p-6 rounded-lg bg-surface shadow-sm">
      <span className="material-icons text-4xl text-primary mb-2">{icon}</span>
      <p className="text-heading-md font-heading font-bold text-on-surface">{value}</p>
      <p className="text-body-md text-on-surface-variant">{label}</p>
    </div>
  );
}
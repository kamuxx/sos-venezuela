# Home Components — SOSVenezuela

Basado en la pantalla **SOSVenezuela – Inicio** de Stitch (project ID: `11167330334388453614`).

## Árbol de componentes

```
Layout
├── Header
│   ├── Logo
│   └── NavBar
│       ├── NavLink (Inicio, Centros, Mapa, Acerca de, Contacto)
│       └── Button "Registrar Víctima"
├── Hero
│   ├── Heading "Respuesta Humanitaria Inmediata"
│   ├── Description
│   ├── Button "Donar Ahora"
│   └── Button "Solicitar Ayuda"
├── Stats
│   └── StatCard ×3 (víctimas atendidas, centros activos, voluntarios)
├── HowItWorks
│   └── StepCard ×4 (Reporte, Validación, Canalización, Asistencia)
├── ReportForm
│   ├── Input (Ubicación)
│   ├── Select (Tipo de emergencia)
│   ├── Textarea (Descripción breve)
│   └── Button "Enviar Reporte"
├── MapSection
│   └── Mapa interactivo (placeholder)
├── Testimonials
│   └── TestimonialCard ×3
├── FAQ
│   └── FAQItem ×3
└── Footer
    ├── Copyright
    └── FooterNav
```

---

## Componentes

### 1. Layout

```tsx
// app/layout/Layout.tsx
import { Outlet } from "react-router";
import { Header } from "./Header";
import { Footer } from "./Footer";

export function Layout() {
  return (
    <div className="min-h-screen flex flex-col bg-surface">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
```

---

### 2. Header

```tsx
// app/layout/Header.tsx
import { NavBar } from "../components/Navbar";

export function Header() {
  return (
    <header className="sticky top-0 z-50 bg-surface/80 backdrop-blur-md border-b border-outline/10">
      <NavBar />
    </header>
  );
}
```

---

### 3. NavBar

```tsx
// app/components/Navbar.tsx
import { Link } from "react-router";

const links = [
  { label: "Inicio", to: "/" },
  { label: "Centros", to: "/centros" },
  { label: "Mapa", to: "/mapa" },
  { label: "Acerca de", to: "/acerca" },
  { label: "Contacto", to: "/contacto" },
];

export function NavBar() {
  return (
    <nav className="container mx-auto flex items-center justify-between px-4 py-3">
      <Link to="/" className="text-heading-lg font-heading font-bold text-primary">
        SOSVenezuela
      </Link>

      <ul className="hidden md:flex gap-6">
        {links.map((l) => (
          <li key={l.to}>
            <Link to={l.to} className="text-body-md text-on-surface hover:text-primary transition-colors">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>

      <Button variant="primary" size="sm" className="hidden md:inline-flex">
        Registrar Víctima
      </Button>

      {/* Mobile menu button */}
      <button className="md:hidden p-2" aria-label="Menú">
        <span className="material-icons">menu</span>
      </button>
    </nav>
  );
}
```

---

### 4. Hero

```tsx
// app/components/Hero.tsx
export function Hero() {
  return (
    <section className="bg-gradient-to-br from-primary to-primary-container text-on-primary py-20 px-4">
      <div className="container mx-auto text-center max-w-3xl">
        <h1 className="text-heading-xl font-heading font-bold mb-4">
          Respuesta Humanitaria Inmediata
        </h1>
        <p className="text-body-lg mb-8 opacity-90">
          SOSVenezuela es la plataforma centralizada para la gestión de crisis,
          facilitando el reporte de víctimas, la ubicación de centros de acopio
          y la coordinación de voluntarios en todo el territorio nacional.
        </p>
        <div className="flex flex-wrap gap-4 justify-center">
          <Button variant="secondary" size="lg">Donar Ahora</Button>
          <Button variant="outline" size="lg">Solicitar Ayuda</Button>
        </div>
      </div>
    </section>
  );
}
```

---

### 5. Stats

```tsx
// app/components/Stats.tsx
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
```

---

### 6. HowItWorks

```tsx
// app/components/HowItWorks.tsx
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
```

---

### 7. ReportForm

```tsx
// app/components/ReportForm.tsx
export function ReportForm() {
  return (
    <section className="py-16 px-4 bg-surface-container-low">
      <div className="container mx-auto max-w-xl">
        <h2 className="text-heading-lg font-heading font-bold text-center mb-8 text-on-surface">
          Reporte Rápido
        </h2>
        <form className="space-y-4">
          <FormGroup label="Ubicación Actual">
            <Input placeholder="Ciudad, estado o coordenadas" />
          </FormGroup>

          <FormGroup label="Tipo de Emergencia">
            <Select>
              <option value="">Seleccionar…</option>
              <option value="food">Alimentación</option>
              <option value="health">Salud / Medicina</option>
              <option value="shelter">Refugio</option>
              <option value="search">Búsqueda de personas</option>
            </Select>
          </FormGroup>

          <FormGroup label="Descripción Breve">
            <Textarea rows={3} placeholder="Describa la situación…" />
          </FormGroup>

          <Button type="submit" variant="primary" size="lg" className="w-full">
            Enviar Reporte
          </Button>
        </form>
      </div>
    </section>
  );
}
```

---

### 8. MapSection

```tsx
// app/components/MapSection.tsx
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
```

---

### 9. Testimonials

```tsx
// app/components/Testimonials.tsx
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
```

---

### 10. FAQ

```tsx
// app/components/FAQ.tsx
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
```

---

### 11. Footer

```tsx
// app/layout/Footer.tsx
export function Footer() {
  return (
    <footer className="bg-primary-container text-on-primary-container py-8 px-4">
      <div className="container mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <p className="text-body-sm">© 2024 SOSVenezuela. Todos los derechos reservados.</p>
        <nav className="flex gap-6 text-body-sm">
          <a href="/privacidad" className="hover:underline">Privacidad</a>
          <a href="/terminos" className="hover:underline">Términos</a>
          <a href="/donar" className="hover:underline">Donar</a>
          <a href="/voluntariado" className="hover:underline">Voluntariado</a>
        </nav>
      </div>
    </section>
  );
}
```

---

## Vínculo con shared-commons

Los componentes marcados como `Button`, `Input`, `Select`, `Textarea`, `FormGroup`, `Card`, `Icon` etc. se definen en `shared-commons.md` y deben ser componentes puramente visuales y reutilizables. Todos los componentes de arriba deben importarlos desde `../shared/`.



export function Footer() {
  return (
    <footer className="bg-primary-container text-on-primary-container py-8 px-4">
      <div className="container mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        <p className="text-body-sm">© {new Date().getFullYear()} SOSVenezuela. Todos los derechos reservados.</p>
        <nav className="flex gap-6 text-body-sm">
          <a href="/privacidad" className="hover:underline">Privacidad</a>
          <a href="/terminos" className="hover:underline">Términos</a>
          <a href="/donar" className="hover:underline">Donar</a>
          <a href="/voluntariado" className="hover:underline">Voluntariado</a>
        </nav>
      </div>
    </footer>
  );
}
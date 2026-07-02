import { useState } from "react";
import { Button } from "@/shared/Button";
import { Link } from "react-router";

type PropLink = {
  label: string;
  to: string;
};

const links: PropLink[] = [
  {
    label: "Inicio",
    to: "/",
  },
  {
    label: "Personas",
    to: "/personas",
  },
  {
    label: "Hospitales",
    to: "/hospitales",
  },
  {
    label: "Centros de acopio",
    to: "/centros-de-acopio",
  },
];

export function NavBar() {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="container mx-auto flex items-center justify-between px-4 py-3 relative">
      <Link
        to="/"
        className="text-heading-lg font-heading font-bold text-primary"
        onClick={closeMenu}
      >
        SOSVenezuela
      </Link>

      {/* Desktop menu */}
      <ul className="hidden md:flex gap-6">
        {links.map((l) => (
          <li key={l.to}>
            <Link
              to={l.to}
              className="text-body-md text-on-surface hover:text-primary transition-colors"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>

      <Button
        variant="primary"
        size="sm"
        className="hidden md:inline-flex"
        onClick={() => {
          closeMenu();
          document.getElementById("reporte-rapido")?.scrollIntoView({ behavior: "smooth" });
        }}
      >
        Reporte Rápido
      </Button>

      {/* Hamburger button */}
      <button
        className="md:hidden p-2"
        aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
        onClick={() => setMenuOpen((prev) => !prev)}
      >
        <span className="material-icons">{menuOpen ? "close" : "menu"}</span>
      </button>

      {/* Mobile menu panel */}
      {menuOpen && (
        <div className="absolute top-full left-0 w-full bg-surface border-b border-outline/10 shadow-lg md:hidden z-50">
          <ul className="flex flex-col py-2">
            {links.map((l) => (
              <li key={l.to}>
                <Link
                  to={l.to}
                  onClick={closeMenu}
                  className="block px-4 py-3 text-body-md text-on-surface hover:bg-surface-container-high transition-colors"
                >
                  {l.label}
                </Link>
              </li>
            ))}
            <li className="px-4 pt-2 pb-3">
              <Button
                variant="primary"
                size="sm"
                className="w-full"
                onClick={() => {
                  closeMenu();
                  document.getElementById("reporte-rapido")?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                Reporte Rápido
              </Button>
            </li>
          </ul>
        </div>
      )}
    </div>
  );
}

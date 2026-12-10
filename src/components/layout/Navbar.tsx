import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";
import { useProfile } from "../../context/ProfileContext";
import { cn } from "../../lib/utils";

const NAV_LINKS = [
  { to: "/", label: "Índice", end: true },
  { to: "/blog", label: "Publicaciones", end: false },
  { to: "/proyectos", label: "Proyectos", end: false },
  { to: "/carrera", label: "Carrera", end: false },
];

export function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { profile } = useProfile();
  const [mobileOpen, setMobileOpen] = useState(false);

  const brandSlug = (profile?.owner_name || "harib").trim().split(/\s+/)[0].toLowerCase();

  return (
    <header className="swiss-glass-bar sticky top-0 z-40 border-b transition-colors duration-150">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:border-x lg:border-stone-900/15 lg:px-8 dark:lg:border-white/10">
        {/* Logo tipográfico monospace */}
        <Link
          to="/"
          className="group inline-flex items-center gap-1.5 font-mono text-sm font-semibold tracking-tight text-[#141413] dark:text-[#F5F5F4]"
        >
          <span>{brandSlug}.dev</span>
          <span className="text-[#EA580C] transition-transform duration-150 group-hover:translate-x-0.5 dark:text-[#FB923C]">
            //
          </span>
        </Link>

        {/* Navegación Desktop con subrayado animado en naranja */}
        <nav className="hidden h-full items-center gap-7 md:flex">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  "relative flex h-full items-center font-mono text-xs uppercase tracking-[0.12em] transition-colors duration-150",
                  isActive
                    ? "font-semibold text-[#141413] dark:text-[#F5F5F4]"
                    : "text-[#57534E] hover:text-[#141413] dark:text-[#A8A29E] dark:hover:text-[#F5F5F4]"
                )
              }
            >
              {({ isActive }) => (
                <>
                  <span>{item.label}</span>
                  <span
                    className={cn(
                      "absolute bottom-0 left-0 right-0 h-[2px] bg-[#EA580C] transition-transform duration-200 origin-left dark:bg-[#FB923C]",
                      isActive ? "scale-x-100" : "scale-x-0"
                    )}
                  />
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Controles Derecha */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Cambiar tema"
            title={theme === "dark" ? "Cambiar a modo claro (Papel)" : "Cambiar a modo oscuro (Grafito)"}
            className="flex h-8 w-8 items-center justify-center rounded-md border border-stone-900/15 bg-white/55 text-[#57534E] backdrop-blur-md transition-colors duration-150 hover:border-[#EA580C] hover:bg-white/85 hover:text-[#EA580C] dark:border-white/15 dark:bg-white/[0.05] dark:text-[#A8A29E] dark:hover:border-[#FB923C] dark:hover:bg-white/[0.1] dark:hover:text-[#FB923C]"
          >
            {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Abrir menú"
            className="flex h-8 w-8 items-center justify-center rounded-md border border-stone-900/15 bg-white/55 text-[#141413] backdrop-blur-md dark:border-white/15 dark:bg-white/[0.05] dark:text-[#F5F5F4] md:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Menú móvil estructurado */}
      {mobileOpen && (
        <div className="swiss-glass-bar border-t md:hidden">
          <div className="swiss-divide divide-y">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  cn(
                    "flex items-center justify-between px-5 py-3.5 font-mono text-xs uppercase tracking-wider",
                    isActive
                      ? "bg-white font-semibold text-[#EA580C] dark:bg-[#191918] dark:text-[#FB923C]"
                      : "text-[#57534E] dark:text-[#A8A29E]"
                  )
                }
              >
                <span>{item.label}</span>
                <span>→</span>
              </NavLink>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}

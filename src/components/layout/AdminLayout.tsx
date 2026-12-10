import { useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  BarChart3,
  Briefcase,
  FileText,
  FolderGit2,
  LogOut,
  Menu,
  Moon,
  Settings,
  Sun,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { useProfile } from "../../context/ProfileContext";
import { cn } from "../../lib/utils";

const ADMIN_LINKS = [
  { to: "/admin/metricas", index: "01", label: "Métricas & Salud", icon: BarChart3 },
  { to: "/admin/publicaciones", index: "02", label: "Publicaciones", icon: FileText },
  { to: "/admin/proyectos", index: "03", label: "Proyectos", icon: FolderGit2 },
  { to: "/admin/carrera", index: "04", label: "Carrera", icon: Briefcase },
  { to: "/admin/configuracion", index: "05", label: "Configuración", icon: Settings },
];

export function AdminLayout() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { profile } = useProfile();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const brandSlug = (profile?.owner_name || "harib").trim().split(/\s+/)[0].toLowerCase();

  const handleLogout = () => {
    logout();
    navigate("/admin/login", { replace: true });
  };

  return (
    <div className="flex min-h-screen text-[#141413] dark:text-[#F5F5F4]">
      {/* Overlay móvil */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-stone-950/35 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Editorial Glass con líneas 1px */}
      <aside
        className={cn(
          "swiss-glass-bar fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col border-r transition-transform duration-200 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="swiss-rule flex h-14 items-center justify-between border-b px-5">
          <Link to="/admin/metricas" className="font-mono text-sm font-semibold tracking-tight">
            {brandSlug}.dev{" "}
            <span className="text-[#EA580C] dark:text-[#FB923C]">// CMS</span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded p-1 text-[#57534E] hover:text-[#141413] dark:text-[#A8A29E] lg:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <nav className="swiss-divide swiss-rule flex-1 divide-y border-b">
          {ADMIN_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  cn(
                    "relative flex items-center gap-3 px-5 py-3.5 text-sm transition-colors duration-150",
                    isActive
                      ? "bg-white/75 font-semibold text-[#141413] dark:bg-white/[0.06] dark:text-[#F5F5F4]"
                      : "text-[#57534E] hover:bg-white/50 hover:text-[#141413] dark:text-[#A8A29E] dark:hover:bg-white/[0.04] dark:hover:text-[#F5F5F4]"
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span className="absolute bottom-0 left-0 top-0 w-[3px] bg-[#EA580C] dark:bg-[#FB923C]" />
                    )}
                    <span
                      className={cn(
                        "font-mono text-[11px]",
                        isActive
                          ? "text-[#EA580C] dark:text-[#FB923C]"
                          : "text-stone-400 dark:text-stone-600"
                      )}
                    >
                      {item.index}
                    </span>
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="swiss-divide divide-y">
          <Link
            to="/"
            className="flex items-center justify-between px-5 py-3 font-mono text-[11px] uppercase tracking-wider text-[#57534E] transition-colors hover:bg-white/60 hover:text-[#EA580C] dark:text-[#A8A29E] dark:hover:bg-white/[0.05] dark:hover:text-[#FB923C]"
          >
            <span>Ver sitio público</span>
            <span>↗</span>
          </Link>

          <div className="flex items-center justify-between px-5 py-3.5">
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-[#141413] dark:text-[#F5F5F4]">
                {user?.name || "Harib"}
              </p>
              <p className="truncate font-mono text-[11px] text-[#57534E] dark:text-[#A8A29E]">
                {user?.email}
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              title="Cerrar sesión"
              aria-label="Cerrar sesión"
              className="shrink-0 rounded-md border border-stone-900/15 bg-white/60 p-2 text-[#57534E] transition-colors hover:border-red-500 hover:text-red-600 dark:border-white/15 dark:bg-white/[0.05] dark:text-[#A8A29E] dark:hover:border-red-500 dark:hover:text-red-400"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Área Principal */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="swiss-glass-bar sticky top-0 z-30 flex h-14 items-center justify-between border-b px-4 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-md border border-stone-900/15 bg-white/55 p-1.5 text-[#141413] backdrop-blur-md dark:border-white/15 dark:bg-white/[0.05] dark:text-[#F5F5F4] lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.12em] text-[#57534E] dark:text-[#A8A29E]">
              <span className="h-2 w-2 rounded-full bg-[#EA580C] dark:bg-[#FB923C]" />
              <span>CMS &amp; Telemetría Activa</span>
            </div>
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-8 w-8 items-center justify-center rounded-md border border-stone-900/15 bg-white/55 text-[#57534E] backdrop-blur-md transition-colors hover:border-[#EA580C] hover:bg-white/85 hover:text-[#EA580C] dark:border-white/15 dark:bg-white/[0.05] dark:text-[#A8A29E] dark:hover:border-[#FB923C] dark:hover:bg-white/[0.1] dark:hover:text-[#FB923C]"
            title="Cambiar tema"
          >
            {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

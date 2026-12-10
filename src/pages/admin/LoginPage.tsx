import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { Loader2, Lock, Mail } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("admin123@gmail.com");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const from =
    (location.state as { from?: { pathname: string } } | null)?.from?.pathname ||
    "/admin/metricas";

  if (isAuthenticated) {
    return <Navigate to="/admin/metricas" replace />;
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo iniciar sesión.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center p-4">
      <div className="w-full max-w-md space-y-5">
        <div className="flex items-center justify-between font-mono text-xs">
          <Link
            to="/"
            className="text-[#57534E] transition-colors hover:text-[#EA580C] dark:text-[#A8A29E] dark:hover:text-[#FB923C]"
          >
            ← Volver al portafolio
          </Link>
          <span className="font-semibold text-[#141413] dark:text-[#F5F5F4]">
            harib.dev <span className="text-[#EA580C] dark:text-[#FB923C]">//</span>
          </span>
        </div>

        <div className="swiss-surface swiss-divide divide-y">
          <div className="p-6 sm:p-7">
            <p className="editorial-kicker">Consola Privada // JWT</p>
            <h1 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#141413] dark:text-[#F5F5F4]">
              Acceso de Administrador
            </h1>
            <p className="mt-1 text-xs text-[#57534E] dark:text-[#A8A29E]">
              Inicia sesión para gestionar artículos, proyectos, carrera y métricas.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 p-6 sm:p-7">
            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E] dark:text-[#A8A29E]">
                Correo electrónico
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#57534E]" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin123@gmail.com"
                  className="input-field pl-10"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E] dark:text-[#A8A29E]">
                Contraseña
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#57534E]" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••"
                  className="input-field pl-10"
                />
              </div>
            </div>

            {error && (
              <div className="border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 font-mono text-xs text-red-700 dark:text-red-400">
                {error}
              </div>
            )}

            <button type="submit" disabled={submitting} className="btn-primary w-full py-2.5">
              {submitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Verificando...</span>
                </>
              ) : (
                <span>Ingresar al Panel →</span>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

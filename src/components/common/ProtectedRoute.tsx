import { Navigate, Outlet, useLocation } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

export function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="swiss-surface flex items-center gap-2.5 px-5 py-3 font-mono text-xs uppercase tracking-wider text-[#57534E] dark:text-[#A8A29E]">
          <Loader2 className="h-4 w-4 animate-spin text-[#EA580C] dark:text-[#FB923C]" />
          <span>Verificando sesión...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}

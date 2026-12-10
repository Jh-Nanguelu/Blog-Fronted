import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import { AuthProvider } from "./context/AuthContext";
import { ProfileProvider } from "./context/ProfileContext";
import { PublicLayout } from "./components/layout/PublicLayout";
import { AdminLayout } from "./components/layout/AdminLayout";
import { ProtectedRoute } from "./components/common/ProtectedRoute";
import { HomePage } from "./pages/public/HomePage";
import { BlogListPage } from "./pages/public/BlogListPage";
import { BlogPostPage } from "./pages/public/BlogPostPage";
import { ProjectsPage } from "./pages/public/ProjectsPage";
import { CareerPage } from "./pages/public/CareerPage";
import { LoginPage } from "./pages/admin/LoginPage";
import { MetricsDashboardPage } from "./pages/admin/MetricsDashboardPage";
import { PostsAdminPage } from "./pages/admin/PostsAdminPage";
import { ProjectsAdminPage } from "./pages/admin/ProjectsAdminPage";
import { CareerAdminPage } from "./pages/admin/CareerAdminPage";
import { SettingsAdminPage } from "./pages/admin/SettingsAdminPage";

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ProfileProvider>
          <BrowserRouter>
            <Routes>
              {/* Vistas Públicas */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/blog" element={<BlogListPage />} />
                <Route path="/blog/:slug" element={<BlogPostPage />} />
                <Route path="/proyectos" element={<ProjectsPage />} />
                <Route path="/carrera" element={<CareerPage />} />
              </Route>

              {/* Autenticación Admin */}
              <Route path="/admin/login" element={<LoginPage />} />

              {/* Panel Privado / Administración (JWT protegido) */}
              <Route element={<ProtectedRoute />}>
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<Navigate to="/admin/metricas" replace />} />
                  <Route path="metricas" element={<MetricsDashboardPage />} />
                  <Route path="publicaciones" element={<PostsAdminPage />} />
                  <Route path="proyectos" element={<ProjectsAdminPage />} />
                  <Route path="carrera" element={<CareerAdminPage />} />
                  <Route path="configuracion" element={<SettingsAdminPage />} />
                </Route>
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </ProfileProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

import { Link } from "react-router-dom";
import { useProfile } from "../../context/ProfileContext";

export function Footer() {
  const { profile } = useProfile();
  const year = new Date().getFullYear();
  const brandSlug = (profile?.owner_name || "harib").trim().split(/\s+/)[0].toLowerCase();

  return (
    <footer className="swiss-glass-bar border-t">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-8 sm:flex-row sm:items-center sm:px-6 lg:border-x lg:border-stone-900/15 lg:px-8 dark:lg:border-white/10">
        <div className="space-y-1">
          <p className="font-mono text-xs font-semibold text-[#141413] dark:text-[#F5F5F4]">
            {brandSlug}.dev <span className="text-[#EA580C] dark:text-[#FB923C]">//</span>{" "}
            {profile?.owner_name || "Harib"}
          </p>
          <p className="font-mono text-[11px] text-[#57534E] dark:text-[#A8A29E]">
            © {year} · Ingeniería de Software &amp; Publicaciones Técnicas
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-wider text-[#57534E] dark:text-[#A8A29E]">
          <Link to="/" className="hover:text-[#EA580C] dark:hover:text-[#FB923C]">
            Índice
          </Link>
          <Link to="/blog" className="hover:text-[#EA580C] dark:hover:text-[#FB923C]">
            Publicaciones
          </Link>
          <Link to="/proyectos" className="hover:text-[#EA580C] dark:hover:text-[#FB923C]">
            Proyectos
          </Link>
          <Link to="/carrera" className="hover:text-[#EA580C] dark:hover:text-[#FB923C]">
            Carrera
          </Link>
          {profile?.github_url && (
            <a
              href={profile.github_url}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#EA580C] dark:hover:text-[#FB923C]"
            >
              GitHub ↗
            </a>
          )}
          {profile?.linkedin_url && (
            <a
              href={profile.linkedin_url}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#EA580C] dark:hover:text-[#FB923C]"
            >
              LinkedIn ↗
            </a>
          )}
          {profile?.contact_email && (
            <a
              href={`mailto:${profile.contact_email}`}
              className="hover:text-[#EA580C] dark:hover:text-[#FB923C]"
            >
              Email ↗
            </a>
          )}
        </div>
      </div>
    </footer>
  );
}

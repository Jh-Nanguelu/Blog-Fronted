import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useProfile } from "../../context/ProfileContext";
import { api, resolveMediaUrl } from "../../lib/api";
import { formatDate } from "../../lib/utils";
import { TechBadge } from "../../components/common/TechBadge";
import type { CareerItem, Post, Project } from "../../types";

export function HomePage() {
  const { profile } = useProfile();
  const [posts, setPosts] = useState<Post[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [career, setCareer] = useState<CareerItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.listPosts(), api.listProjects(), api.listCareer()])
      .then(([p, pr, c]) => {
        setPosts(p);
        setProjects(pr);
        setCareer(c);
      })
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, []);

  const featuredPosts = posts.filter((p) => p.is_featured);
  const leadPost = featuredPosts[0] || posts[0] || null;
  const streamPosts = leadPost ? posts.filter((p) => p.id !== leadPost.id) : [];
  const featuredProjects = projects.slice(0, 2);

  return (
    <div className="swiss-divide divide-y">
      {/* ==================== MASTHEAD EDITORIAL SUPERIOR ==================== */}
      <div className="swiss-glass-subtle flex flex-wrap items-center justify-between gap-3 px-6 py-3 font-mono text-[11px] uppercase tracking-[0.13em] text-[#57534E] dark:text-[#A8A29E] sm:px-8">
        <div className="flex items-center gap-3">
          <span className="font-semibold text-[#141413] dark:text-[#F5F5F4]">
            Edición {new Date().getFullYear()}
          </span>
          <span className="opacity-40">//</span>
          <span>Portafolio &amp; Blog Técnico</span>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {profile?.location && <span className="hidden sm:inline">{profile.location}</span>}
          <span className="inline-flex items-center gap-2 border border-[#EA580C]/35 bg-[#EA580C]/10 px-2.5 py-0.5 font-medium text-[#EA580C] dark:border-[#FB923C]/35 dark:bg-[#FB923C]/10 dark:text-[#FB923C]">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#EA580C] opacity-60 dark:bg-[#FB923C]" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#EA580C] dark:bg-[#FB923C]" />
            </span>
            {profile?.availability_badge || "Disponible para proyectos"}
          </span>
        </div>
      </div>

      {/* ==================== RETÍCULA ASIMÉTRICA 2 COLUMNAS ==================== */}
      <div className="swiss-divide flex flex-col divide-y lg:flex-row lg:divide-x lg:divide-y-0">
        {/* ==================== COLUMNA IZQUIERDA (36% — STICKY EN ESCRITORIO) ==================== */}
        <aside className="lg:w-[36%] lg:shrink-0">
          <div className="swiss-divide divide-y lg:sticky lg:top-14">
            {/* Bloque 1: Retrato Editorial Compacto en Marco Glass + Identidad */}
            <div className="p-6 sm:p-7">
              <div className="mb-5 flex items-center gap-4">
                {/* Fotografía proporcional y equilibrada (sin invadir la pantalla) */}
                <div className="swiss-surface group relative shrink-0 p-1.5">
                  <span className="pointer-events-none absolute left-0.5 top-0.5 h-1.5 w-1.5 border-l border-t border-[#EA580C]/80 dark:border-[#FB923C]/80" />
                  <span className="pointer-events-none absolute right-0.5 top-0.5 h-1.5 w-1.5 border-r border-t border-[#EA580C]/80 dark:border-[#FB923C]/80" />
                  <span className="pointer-events-none absolute bottom-0.5 left-0.5 h-1.5 w-1.5 border-b border-l border-[#EA580C]/80 dark:border-[#FB923C]/80" />
                  <span className="pointer-events-none absolute bottom-0.5 right-0.5 h-1.5 w-1.5 border-b border-r border-[#EA580C]/80 dark:border-[#FB923C]/80" />

                  <div className="relative h-24 w-24 overflow-hidden rounded-lg border border-stone-900/10 bg-stone-200/40 dark:border-white/10 dark:bg-stone-900/60 sm:h-28 sm:w-28">
                    <img
                      src={resolveMediaUrl(profile?.avatar_url || "/uploads/harib-profile.jpg")}
                      alt={profile?.owner_name || "Harib de Jesús Nangüelú Gómez"}
                      className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  </div>
                </div>

                {/* Ficha técnica lateral junto al retrato */}
                <div className="min-w-0 space-y-1.5">
                  <p className="editorial-kicker">Perfil // 00</p>
                  <p className="font-mono text-[11px] text-[#57534E] dark:text-[#A8A29E]">
                    FIG. 01 · HARIB.DEV
                  </p>
                  <p className="font-mono text-[11px] font-medium text-[#141413] dark:text-[#F5F5F4]">
                    Ing. en Software
                  </p>
                </div>
              </div>

              {/* Nombre completo del desarrollador */}
              <h1 className="font-display text-[26px] font-bold leading-[1.14] tracking-tight text-[#141413] dark:text-[#F5F5F4] sm:text-[29px]">
                {profile?.owner_name || "Harib de Jesús Nangüelú Gómez"}
              </h1>

              <p className="mt-2 font-mono text-xs font-medium text-[#EA580C] dark:text-[#FB923C]">
                {profile?.role_title || "Software Developer & Backend Architect"}
              </p>

              <div className="my-4 h-px w-10 bg-[#EA580C]/70 dark:bg-[#FB923C]/70" />

              <p className="text-[14px] leading-[1.7] text-[#57534E] dark:text-[#A8A29E]">
                {profile?.bio ||
                  "Desarrollador de software enfocado en crear soluciones eficientes, arquitectura backend y aplicaciones web modernas."}
              </p>

              {/* Acciones primarias limpias */}
              <div className="mt-5 flex flex-wrap gap-2.5">
                <Link to="/blog" className="btn-primary flex-1">
                  <span>Leer Blog</span>
                  <span>→</span>
                </Link>
                <Link to="/proyectos" className="btn-secondary flex-1">
                  <span>Proyectos</span>
                  <span>↗</span>
                </Link>
              </div>
            </div>

            {/* Bloque 2: Índice de Lenguajes y Tecnologías */}
            <div className="p-6 sm:p-8">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#57534E] dark:text-[#A8A29E]">
                  Lenguajes &amp; Stack
                </h2>
                <span className="font-mono text-[11px] font-semibold text-[#EA580C] dark:text-[#FB923C]">
                  {String((profile?.skills || []).length).padStart(2, "0")}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {(profile?.skills || []).map((skill) => (
                  <TechBadge key={skill} name={skill} size="sm" />
                ))}
              </div>
            </div>

            {/* Bloque 3: Contadores Arquitectónicos + Enlaces Directos */}
            <div className="swiss-divide divide-y">
              <div className="swiss-divide grid grid-cols-3 divide-x">
                <Link
                  to="/blog"
                  className="swiss-row-hover group flex flex-col justify-between p-4"
                >
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#57534E] dark:text-[#A8A29E]">
                    Blog
                  </span>
                  <div className="mt-1.5 flex items-baseline justify-between">
                    <span className="font-display text-2xl font-bold text-[#141413] dark:text-[#F5F5F4]">
                      {String(posts.length).padStart(2, "0")}
                    </span>
                    <span className="font-mono text-xs text-[#EA580C] opacity-0 transition-opacity group-hover:opacity-100 dark:text-[#FB923C]">
                      ↗
                    </span>
                  </div>
                </Link>

                <Link
                  to="/proyectos"
                  className="swiss-row-hover group flex flex-col justify-between p-4"
                >
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#57534E] dark:text-[#A8A29E]">
                    Proyectos
                  </span>
                  <div className="mt-1.5 flex items-baseline justify-between">
                    <span className="font-display text-2xl font-bold text-[#141413] dark:text-[#F5F5F4]">
                      {String(projects.length).padStart(2, "0")}
                    </span>
                    <span className="font-mono text-xs text-[#EA580C] opacity-0 transition-opacity group-hover:opacity-100 dark:text-[#FB923C]">
                      ↗
                    </span>
                  </div>
                </Link>

                <Link
                  to="/carrera"
                  className="swiss-row-hover group flex flex-col justify-between p-4"
                >
                  <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#57534E] dark:text-[#A8A29E]">
                    Carrera
                  </span>
                  <div className="mt-1.5 flex items-baseline justify-between">
                    <span className="font-display text-2xl font-bold text-[#141413] dark:text-[#F5F5F4]">
                      {String(career.length).padStart(2, "0")}
                    </span>
                    <span className="font-mono text-xs text-[#EA580C] opacity-0 transition-opacity group-hover:opacity-100 dark:text-[#FB923C]">
                      ↗
                    </span>
                  </div>
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 px-6 py-4 font-mono text-[11px] uppercase tracking-wider text-[#57534E] dark:text-[#A8A29E] sm:px-8">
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
          </div>
        </aside>

        {/* ==================== COLUMNA DERECHA (64% — STREAM EDITORIAL) ==================== */}
        <section className="flex flex-col lg:w-[64%]">
          {/* Cabecera de Publicaciones */}
          <div className="swiss-rule swiss-glass-subtle flex items-end justify-between gap-4 border-b px-6 py-6 sm:px-10">
            <div>
              <p className="editorial-kicker">01 // Publicaciones &amp; Ensayos Técnicos</p>
              <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight text-[#141413] dark:text-[#F5F5F4] sm:text-3xl">
                Artículos Destacados y Recientes
              </h2>
            </div>
            <Link
              to="/blog"
              className="shrink-0 font-mono text-xs font-medium uppercase tracking-wider text-[#57534E] transition-colors hover:text-[#EA580C] dark:text-[#A8A29E] dark:hover:text-[#FB923C]"
            >
              Archivo completo →
            </Link>
          </div>

          {loading ? (
            <div className="swiss-divide divide-y">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-44 animate-pulse px-6 py-8 sm:px-10" />
              ))}
            </div>
          ) : !leadPost ? (
            <div className="px-6 py-16 text-center font-mono text-xs text-[#57534E] dark:text-[#A8A29E] sm:px-10">
              Aún no hay publicaciones publicadas. Crea la primera desde el panel administrativo.
            </div>
          ) : (
            <div className="swiss-divide divide-y">
              {/* Artículo Principal Destacado (Lead Editorial) */}
              <Link
                to={`/blog/${leadPost.slug}`}
                className="group relative block bg-white/55 px-6 py-8 backdrop-blur-md transition-colors duration-150 hover:bg-white/80 dark:bg-white/[0.03] dark:hover:bg-white/[0.06] sm:px-10 sm:py-10"
              >
                <span className="absolute bottom-0 left-0 top-0 w-[3px] bg-[#EA580C] dark:bg-[#FB923C]" />

                <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.12em]">
                  <div className="flex items-center gap-2.5">
                    <span className="border border-[#EA580C]/45 bg-[#EA580C]/10 px-2 py-0.5 font-semibold text-[#EA580C] dark:border-[#FB923C]/45 dark:bg-[#FB923C]/15 dark:text-[#FB923C]">
                      Destacado // 01
                    </span>
                    <span className="text-[#57534E] dark:text-[#A8A29E]">
                      {formatDate(leadPost.published_at || leadPost.created_at)}
                    </span>
                  </div>
                  <span className="text-[#57534E] dark:text-[#A8A29E]">
                    {leadPost.reading_time_minutes} min de lectura
                  </span>
                </div>

                <h3 className="mt-4 font-display text-2xl font-bold leading-[1.18] tracking-tight text-[#141413] transition-colors group-hover:text-[#EA580C] dark:text-[#F5F5F4] dark:group-hover:text-[#FB923C] sm:text-3xl">
                  {leadPost.title}
                </h3>

                <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[#57534E] dark:text-[#A8A29E]">
                  {leadPost.excerpt}
                </p>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap gap-2">
                    {leadPost.tags.slice(0, 4).map((tag) => (
                      <span
                        key={tag}
                        className="font-mono text-[11px] text-[#57534E] dark:text-[#A8A29E]"
                      >
                        [ {tag} ]
                      </span>
                    ))}
                  </div>

                  <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-[#EA580C] transition-transform duration-150 group-hover:translate-x-0.5 dark:text-[#FB923C]">
                    <span>Leer ensayo</span>
                    <span>↗</span>
                  </span>
                </div>
              </Link>

              {/* Resto del Feed Editorial */}
              {streamPosts.map((post, idx) => (
                <Link
                  key={post.id}
                  to={`/blog/${post.slug}`}
                  className="swiss-row-hover group block px-6 py-7 sm:px-10 sm:py-8"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:gap-8">
                    <div className="flex shrink-0 items-center justify-between gap-3 sm:w-36 sm:flex-col sm:items-start sm:gap-1.5">
                      <span className="font-mono text-xs font-medium text-[#57534E] dark:text-[#A8A29E]">
                        {formatDate(post.published_at || post.created_at)}
                      </span>
                      <span className="font-mono text-[11px] text-[#57534E]/80 dark:text-[#A8A29E]/80">
                        {post.reading_time_minutes} min lectura
                      </span>
                      {post.is_featured && (
                        <span className="mt-0.5 inline-block border border-[#EA580C]/40 bg-[#EA580C]/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#EA580C] dark:border-[#FB923C]/40 dark:text-[#FB923C]">
                          Destacado
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-4">
                        <h3 className="font-display text-xl font-bold leading-snug tracking-tight text-[#141413] transition-colors group-hover:text-[#EA580C] dark:text-[#F5F5F4] dark:group-hover:text-[#FB923C] sm:text-2xl">
                          <span className="mr-2 font-mono text-xs font-normal text-stone-400 dark:text-stone-600">
                            {String(idx + 2).padStart(2, "0")}.
                          </span>
                          {post.title}
                        </h3>

                        <span
                          aria-hidden="true"
                          className="shrink-0 font-mono text-lg text-[#EA580C] opacity-0 transition-all duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100 dark:text-[#FB923C]"
                        >
                          ↗
                        </span>
                      </div>

                      <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-[#57534E] dark:text-[#A8A29E]">
                        {post.excerpt}
                      </p>

                      {post.tags.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-2">
                          {post.tags.slice(0, 4).map((tag) => (
                            <span
                              key={tag}
                              className="font-mono text-[11px] text-[#57534E] dark:text-[#A8A29E]"
                            >
                              [ {tag} ]
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}

          {/* ==================== VISTA PREVIA DE PROYECTOS SELECCIONADOS ==================== */}
          {featuredProjects.length > 0 && (
            <div className="swiss-rule swiss-divide mt-auto divide-y border-t">
              <div className="swiss-glass-subtle flex items-end justify-between gap-4 px-6 py-5 sm:px-10">
                <div>
                  <p className="editorial-kicker">02 // Sistemas Seleccionados</p>
                  <h2 className="mt-1 font-display text-xl font-bold tracking-tight text-[#141413] dark:text-[#F5F5F4]">
                    Proyectos Destacados
                  </h2>
                </div>
                <Link
                  to="/proyectos"
                  className="font-mono text-xs font-medium uppercase tracking-wider text-[#57534E] hover:text-[#EA580C] dark:text-[#A8A29E] dark:hover:text-[#FB923C]"
                >
                  Ver todos ({projects.length}) →
                </Link>
              </div>

              {featuredProjects.map((project, idx) => (
                <div
                  key={project.id}
                  className="swiss-row-hover flex flex-col justify-between gap-4 px-6 py-6 sm:flex-row sm:items-start sm:px-10"
                >
                  <div className="flex items-start gap-4">
                    <span className="font-mono text-base font-semibold text-[#EA580C] dark:text-[#FB923C]">
                      {String(idx + 1).padStart(2, "0")}.
                    </span>
                    <div>
                      <h3 className="font-display text-lg font-bold text-[#141413] dark:text-[#F5F5F4]">
                        {project.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 max-w-xl text-sm text-[#57534E] dark:text-[#A8A29E]">
                        {project.summary}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {project.technologies.slice(0, 4).map((tech) => (
                          <TechBadge key={tech} name={tech} size="sm" />
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-4 pl-8 font-mono text-xs sm:flex-col sm:items-end sm:gap-2 sm:pl-0">
                    <span className="text-[11px] text-[#57534E] dark:text-[#A8A29E]">
                      {project.year} · {project.status}
                    </span>
                    <div className="flex items-center gap-3">
                      {project.github_url && (
                        <a
                          href={project.github_url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#141413] hover:text-[#EA580C] dark:text-[#F5F5F4] dark:hover:text-[#FB923C]"
                        >
                          Código ↗
                        </a>
                      )}
                      {project.demo_url && (
                        <a
                          href={project.demo_url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[#EA580C] hover:underline dark:text-[#FB923C]"
                        >
                          Demo ↗
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

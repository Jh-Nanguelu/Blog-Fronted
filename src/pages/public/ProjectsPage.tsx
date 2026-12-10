import { useEffect, useMemo, useState } from "react";
import { X } from "lucide-react";
import { api, resolveMediaUrl } from "../../lib/api";
import { cn } from "../../lib/utils";
import { TechBadge } from "../../components/common/TechBadge";
import { RichContentRenderer } from "../../components/common/RichContentRenderer";
import type { Project } from "../../types";

export function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTech, setSelectedTech] = useState<string | null>(null);
  const [activeProject, setActiveProject] = useState<Project | null>(null);

  useEffect(() => {
    api
      .listProjects()
      .then((data) => setProjects(data))
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, []);

  const allTechnologies = useMemo(() => {
    const counts = new Map<string, number>();
    projects.forEach((proj) => {
      proj.technologies.forEach((tech) => {
        counts.set(tech, (counts.get(tech) || 0) + 1);
      });
    });
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (!selectedTech) return projects;
    return projects.filter((proj) =>
      proj.technologies.some((t) => t.toLowerCase() === selectedTech.toLowerCase())
    );
  }, [projects, selectedTech]);

  return (
    <div className="swiss-divide divide-y">
      {/* Cabecera Editorial */}
      <header className="px-6 py-10 sm:px-10">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="editorial-kicker">02 // Fichas Técnicas</p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#141413] dark:text-[#F5F5F4] sm:text-5xl">
              Proyectos &amp; Sistemas
            </h1>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#57534E] dark:text-[#A8A29E]">
            Arquitecturas backend, plataformas web, microservicios y herramientas de ingeniería documentadas como fichas técnicas.
          </p>
        </div>
      </header>

      {/* Filtros por Stack */}
      {allTechnologies.length > 0 && (
        <div className="swiss-glass-subtle flex flex-wrap items-center gap-2 px-6 py-4 sm:px-10">
          <span className="mr-1 font-mono text-[11px] uppercase tracking-wider text-[#57534E] dark:text-[#A8A29E]">
            Stack:
          </span>
          <button
            type="button"
            onClick={() => setSelectedTech(null)}
            className={cn(
              "border px-2.5 py-1 font-mono text-[11px] backdrop-blur-md transition-colors",
              selectedTech === null
                ? "border-[#EA580C]/70 bg-[#EA580C]/15 font-semibold text-[#EA580C] dark:border-[#FB923C]/70 dark:bg-[#FB923C]/15 dark:text-[#FB923C]"
                : "border-stone-900/15 bg-white/55 text-[#57534E] hover:border-[#EA580C] hover:bg-white/85 dark:border-white/15 dark:bg-white/[0.04] dark:text-[#A8A29E]"
            )}
          >
            [ Todos ({projects.length}) ]
          </button>
          {allTechnologies.map(([tech, count]) => (
            <TechBadge
              key={tech}
              name={`${tech} · ${count}`}
              size="sm"
              active={selectedTech === tech}
              onClick={() => setSelectedTech(selectedTech === tech ? null : tech)}
            />
          ))}
        </div>
      )}

      {/* Lista Tipo Ficha Técnica */}
      {loading ? (
        <div className="swiss-divide divide-y">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-44 animate-pulse px-6 py-8 sm:px-10" />
          ))}
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="px-6 py-16 text-center font-mono text-xs text-[#57534E] dark:text-[#A8A29E] sm:px-10">
          No hay proyectos registrados para esta tecnología.
        </div>
      ) : (
        <div className="swiss-divide divide-y">
          {filteredProjects.map((project, idx) => (
            <div
              key={project.id}
              className="swiss-row-hover group px-6 py-8 sm:px-10"
            >
              <div className="grid grid-cols-1 gap-5 md:grid-cols-12 md:gap-8">
                {/* Columna 1: Número de índice + Año + Estado */}
                <div className="flex items-baseline justify-between md:col-span-3 md:flex-col md:justify-start md:gap-2">
                  <span className="font-mono text-2xl font-semibold text-[#EA580C] dark:text-[#FB923C]">
                    {String(idx + 1).padStart(2, "0")}.
                  </span>
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#57534E] dark:text-[#A8A29E]">
                    <span>{project.year}</span>
                    <span>·</span>
                    <span>{project.status}</span>
                  </div>
                  {project.is_featured && (
                    <span className="hidden border border-[#EA580C]/40 bg-[#EA580C]/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#EA580C] dark:border-[#FB923C]/40 dark:text-[#FB923C] md:inline-block">
                      Destacado
                    </span>
                  )}
                </div>

                {/* Columna 2: Descripción y Stack */}
                <div className="md:col-span-6">
                  <h2 className="font-display text-2xl font-bold tracking-tight text-[#141413] dark:text-[#F5F5F4]">
                    {project.title}
                  </h2>

                  <p className="mt-2.5 text-sm leading-relaxed text-[#57534E] dark:text-[#A8A29E]">
                    {project.summary}
                  </p>

                  {project.technologies.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {project.technologies.map((tech) => (
                        <TechBadge key={tech} name={tech} size="sm" />
                      ))}
                    </div>
                  )}
                </div>

                {/* Columna 3: Enlaces Directos */}
                <div className="flex flex-wrap items-start gap-3 font-mono text-xs md:col-span-3 md:flex-col md:items-end">
                  <button
                    type="button"
                    onClick={() => setActiveProject(project)}
                    className="font-semibold uppercase tracking-wider text-[#EA580C] hover:underline dark:text-[#FB923C]"
                  >
                    Ficha técnica →
                  </button>

                  {project.github_url && (
                    <a
                      href={project.github_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#141413] transition-colors hover:text-[#EA580C] dark:text-[#F5F5F4] dark:hover:text-[#FB923C]"
                    >
                      Código ↗
                    </a>
                  )}

                  {project.demo_url && (
                    <a
                      href={project.demo_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#141413] transition-colors hover:text-[#EA580C] dark:text-[#F5F5F4] dark:hover:text-[#FB923C]"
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

      {/* Modal Ficha Técnica 1px Glass */}
      {activeProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/35 p-4 backdrop-blur-md"
          onClick={() => setActiveProject(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-stone-900/20 bg-white/80 backdrop-blur-2xl shadow-[inset_0_1px_0_0_rgba(255,255,255,0.85),0_24px_60px_-20px_rgba(20,20,19,0.35)] dark:border-white/15 dark:bg-[#171716]/85 dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08),0_28px_70px_-16px_rgba(0,0,0,0.85)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="swiss-rule flex items-center justify-between border-b bg-white/50 px-6 py-4 backdrop-blur-md dark:bg-white/[0.03]">
              <div className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#EA580C] dark:text-[#FB923C]">
                Ficha Técnica // {activeProject.year} · {activeProject.status}
              </div>
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                aria-label="Cerrar"
                className="border border-stone-300 p-1.5 text-[#57534E] hover:border-[#EA580C] hover:text-[#EA580C] dark:border-stone-800 dark:text-[#A8A29E]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {activeProject.cover_image && (
              <div className="h-56 w-full overflow-hidden border-b border-stone-300 dark:border-stone-800">
                <img
                  src={resolveMediaUrl(activeProject.cover_image)}
                  alt={activeProject.title}
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            <div className="space-y-6 p-6 sm:p-8">
              <div>
                <h2 className="font-display text-2xl font-bold tracking-tight text-[#141413] dark:text-[#F5F5F4] sm:text-3xl">
                  {activeProject.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#57534E] dark:text-[#A8A29E]">
                  {activeProject.summary}
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {activeProject.technologies.map((tech) => (
                  <TechBadge key={tech} name={tech} size="sm" />
                ))}
              </div>

              {activeProject.description_html && (
                <div className="border-t border-stone-300 pt-5 dark:border-stone-800">
                  <RichContentRenderer html={activeProject.description_html} />
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 border-t border-stone-300 pt-5 dark:border-stone-800">
                {activeProject.github_url && (
                  <a
                    href={activeProject.github_url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-secondary"
                  >
                    <span>Código en GitHub ↗</span>
                  </a>
                )}
                {activeProject.demo_url && (
                  <a
                    href={activeProject.demo_url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-primary"
                  >
                    <span>Abrir Demo en Vivo ↗</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

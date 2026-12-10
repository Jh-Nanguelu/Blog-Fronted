import { useEffect, useMemo, useState } from "react";
import { api } from "../../lib/api";
import { cn } from "../../lib/utils";
import { TechBadge } from "../../components/common/TechBadge";
import { RichContentRenderer } from "../../components/common/RichContentRenderer";
import type { CareerItem } from "../../types";

const CATEGORIES = ["Todos", "Experiencia", "Estudios", "Certificaciones", "Cursos"] as const;

export function CareerPage() {
  const [items, setItems] = useState<CareerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>("Todos");

  useEffect(() => {
    api
      .listCareer()
      .then((data) => setItems(data))
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, []);

  const filteredItems = useMemo(() => {
    if (selectedCategory === "Todos") return items;
    return items.filter((item) => item.category === selectedCategory);
  }, [items, selectedCategory]);

  return (
    <div className="swiss-divide divide-y">
      {/* Cabecera Editorial */}
      <header className="px-6 py-10 sm:px-10">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="editorial-kicker">03 // Currículum Editorial</p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#141413] dark:text-[#F5F5F4] sm:text-5xl">
              Carrera &amp; Formación
            </h1>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#57534E] dark:text-[#A8A29E]">
            Registro cronológico de experiencia en ingeniería de software, estudios universitarios, certificaciones y especializaciones.
          </p>
        </div>
      </header>

      {/* Filtros de Categoría */}
      <div className="swiss-glass-subtle flex flex-wrap items-center gap-2 px-6 py-4 sm:px-10">
        {CATEGORIES.map((category) => {
          const count =
            category === "Todos"
              ? items.length
              : items.filter((i) => i.category === category).length;
          return (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={cn(
                "border px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider backdrop-blur-md transition-colors",
                selectedCategory === category
                  ? "border-[#EA580C]/70 bg-[#EA580C]/15 font-semibold text-[#EA580C] dark:border-[#FB923C]/70 dark:bg-[#FB923C]/15 dark:text-[#FB923C]"
                  : "border-stone-900/15 bg-white/55 text-[#57534E] hover:border-[#EA580C] hover:bg-white/85 dark:border-white/15 dark:bg-white/[0.04] dark:text-[#A8A29E]"
              )}
            >
              {category} ({count})
            </button>
          );
        })}
      </div>

      {/* Tabla / Línea Cronológica Editorial */}
      {loading ? (
        <div className="swiss-divide divide-y">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-44 animate-pulse px-6 py-8 sm:px-10" />
          ))}
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="px-6 py-16 text-center font-mono text-xs text-[#57534E] dark:text-[#A8A29E] sm:px-10">
          No hay registros en la categoría seleccionada.
        </div>
      ) : (
        <div className="swiss-divide divide-y">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="swiss-row-hover px-6 py-8 sm:px-10"
            >
              <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:gap-8">
                {/* Columna Izquierda: Periodo y Categoría */}
                <div className="space-y-2 md:col-span-3">
                  <p className="font-mono text-sm font-semibold text-[#141413] dark:text-[#F5F5F4]">
                    {item.start_date} —{" "}
                    <span className={item.is_current ? "text-[#EA580C] dark:text-[#FB923C]" : ""}>
                      {item.is_current ? "Presente" : item.end_date || "—"}
                    </span>
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-block border border-stone-900/15 bg-white/55 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#57534E] backdrop-blur-md dark:border-white/15 dark:bg-white/[0.05] dark:text-[#A8A29E]">
                      {item.category}
                    </span>
                    {item.is_current && (
                      <span className="inline-block font-mono text-[10px] uppercase tracking-wider text-[#EA580C] dark:text-[#FB923C]">
                        ● Activo
                      </span>
                    )}
                  </div>
                  {item.location && (
                    <p className="font-mono text-[11px] text-[#57534E] dark:text-[#A8A29E]">
                      {item.location}
                    </p>
                  )}
                </div>

                {/* Columna Derecha: Puesto, Institución, Descripción y Skills */}
                <div className="md:col-span-9">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="font-display text-xl font-bold tracking-tight text-[#141413] dark:text-[#F5F5F4] sm:text-2xl">
                      {item.title}
                    </h2>
                    {item.credential_url && (
                      <a
                        href={item.credential_url}
                        target="_blank"
                        rel="noreferrer"
                        className="font-mono text-xs font-medium text-[#EA580C] hover:underline dark:text-[#FB923C]"
                      >
                        Credencial ↗
                      </a>
                    )}
                  </div>

                  <p className="mt-1 font-mono text-xs font-medium text-[#57534E] dark:text-[#A8A29E]">
                    {item.organization}
                  </p>

                  {item.description_html && (
                    <div className="mt-4 max-w-3xl text-sm">
                      <RichContentRenderer html={item.description_html} />
                    </div>
                  )}

                  {item.skills.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {item.skills.map((skill) => (
                        <TechBadge key={skill} name={skill} size="sm" />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

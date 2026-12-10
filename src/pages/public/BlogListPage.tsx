import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, X } from "lucide-react";
import { api } from "../../lib/api";
import { cn, formatDate } from "../../lib/utils";
import type { Post } from "../../types";

export function BlogListPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);

  useEffect(() => {
    api
      .listPosts()
      .then((data) => setPosts(data))
      .catch(() => undefined)
      .finally(() => setLoading(false));
  }, []);

  const allTags = useMemo(() => {
    const map = new Map<string, number>();
    posts.forEach((p) => {
      p.tags.forEach((tag) => {
        map.set(tag, (map.get(tag) || 0) + 1);
      });
    });
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
  }, [posts]);

  const filteredPosts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return posts.filter((post) => {
      const matchesTag =
        !selectedTag || post.tags.some((t) => t.toLowerCase() === selectedTag.toLowerCase());
      const matchesQuery =
        !q ||
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.content_html.toLowerCase().includes(q) ||
        post.tags.some((t) => t.toLowerCase().includes(q));
      return matchesTag && matchesQuery;
    });
  }, [posts, search, selectedTag]);

  return (
    <div className="swiss-divide divide-y">
      {/* Cabecera Editorial */}
      <header className="px-6 py-10 sm:px-10">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <p className="editorial-kicker">01 // Publicaciones Técnicas</p>
            <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#141413] dark:text-[#F5F5F4] sm:text-5xl">
              Artículos &amp; Notas de Ingeniería
            </h1>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#57534E] dark:text-[#A8A29E]">
            Ensayos técnicos sobre arquitectura backend, PostgreSQL, microservicios resilientes y sistemas web modernos.
          </p>
        </div>
      </header>

      {/* Barra de Búsqueda + Filtros por Etiqueta */}
      <div className="swiss-glass-subtle space-y-4 px-6 py-5 sm:px-10">
        <div className="relative max-w-xl">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#57534E] dark:text-[#A8A29E]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por título, contenido o etiqueta..."
            className="input-field pl-10 pr-10"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Limpiar búsqueda"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#57534E] hover:text-[#EA580C]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {allTags.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 font-mono text-[11px] uppercase tracking-wider text-[#57534E] dark:text-[#A8A29E]">
              Filtrar:
            </span>
            <button
              type="button"
              onClick={() => setSelectedTag(null)}
              className={cn(
                "border px-2.5 py-1 font-mono text-[11px] backdrop-blur-md transition-colors",
                selectedTag === null
                  ? "border-[#EA580C]/70 bg-[#EA580C]/15 font-semibold text-[#EA580C] dark:border-[#FB923C]/70 dark:bg-[#FB923C]/15 dark:text-[#FB923C]"
                  : "border-stone-900/15 bg-white/55 text-[#57534E] hover:border-[#EA580C] hover:bg-white/85 dark:border-white/15 dark:bg-white/[0.04] dark:text-[#A8A29E]"
              )}
            >
              [ Todas ({posts.length}) ]
            </button>
            {allTags.map(([tag, count]) => (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
                className={cn(
                  "border px-2.5 py-1 font-mono text-[11px] backdrop-blur-md transition-colors",
                  selectedTag === tag
                    ? "border-[#EA580C]/70 bg-[#EA580C]/15 font-semibold text-[#EA580C] dark:border-[#FB923C]/70 dark:bg-[#FB923C]/15 dark:text-[#FB923C]"
                    : "border-stone-900/15 bg-white/55 text-[#57534E] hover:border-[#EA580C] hover:bg-white/85 dark:border-white/15 dark:bg-white/[0.04] dark:text-[#A8A29E]"
                )}
              >
                [ {tag} · {count} ]
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Listado Editorial */}
      {loading ? (
        <div className="swiss-divide divide-y">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-40 animate-pulse px-6 py-8 sm:px-10" />
          ))}
        </div>
      ) : filteredPosts.length === 0 ? (
        <div className="px-6 py-16 text-center sm:px-10">
          <p className="font-display text-lg font-semibold text-[#141413] dark:text-[#F5F5F4]">
            No se encontraron publicaciones con esos criterios.
          </p>
          <p className="mt-1 font-mono text-xs text-[#57534E] dark:text-[#A8A29E]">
            Intenta con otro término o limpia el filtro de etiquetas.
          </p>
        </div>
      ) : (
        <div className="swiss-divide divide-y">
          {filteredPosts.map((post, idx) => (
            <Link
              key={post.id}
              to={`/blog/${post.slug}`}
              className="swiss-row-hover group block px-6 py-8 sm:px-10"
            >
              <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:gap-8">
                {/* Columna izquierda: Índice, Fecha, Lectura */}
                <div className="flex items-center justify-between gap-3 md:col-span-3 md:flex-col md:items-start md:justify-start">
                  <div className="flex items-center gap-2 font-mono text-xs">
                    <span className="text-[#EA580C] dark:text-[#FB923C]">
                      {String(idx + 1).padStart(2, "0")}.
                    </span>
                    <span className="text-[#57534E] dark:text-[#A8A29E]">
                      {formatDate(post.published_at || post.created_at)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 font-mono text-[11px] text-[#57534E] dark:text-[#A8A29E]">
                    <span>{post.reading_time_minutes} min de lectura</span>
                    {post.is_featured && (
                      <span className="border border-[#EA580C]/40 bg-[#EA580C]/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-[#EA580C] dark:border-[#FB923C]/40 dark:text-[#FB923C]">
                        Destacado
                      </span>
                    )}
                  </div>
                </div>

                {/* Columna derecha: Título, Extracto, Tags */}
                <div className="md:col-span-9">
                  <div className="flex items-start justify-between gap-4">
                    <h2 className="font-display text-2xl font-bold leading-snug tracking-tight text-[#141413] transition-colors group-hover:text-[#EA580C] dark:text-[#F5F5F4] dark:group-hover:text-[#FB923C]">
                      {post.title}
                    </h2>
                    <span className="shrink-0 font-mono text-lg text-[#EA580C] opacity-0 transition-all duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100 dark:text-[#FB923C]">
                      ↗
                    </span>
                  </div>

                  <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-[#57534E] dark:text-[#A8A29E]">
                    {post.excerpt}
                  </p>

                  {post.tags.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {post.tags.map((tag) => (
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
    </div>
  );
}

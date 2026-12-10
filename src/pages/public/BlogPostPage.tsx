import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, resolveMediaUrl } from "../../lib/api";
import { formatDate } from "../../lib/utils";
import { RichContentRenderer } from "../../components/common/RichContentRenderer";
import { useProfile } from "../../context/ProfileContext";
import type { Post } from "../../types";

export function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const { profile } = useProfile();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!slug) return;
    setLoading(true);
    setNotFound(false);
    api
      .getPostBySlug(slug)
      .then((data) => {
        setPost(data);
        document.title = `${data.title} | ${profile?.owner_name || "Harib"}`;
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));

    return () => {
      if (profile?.site_title) {
        document.title = profile.site_title;
      }
    };
  }, [slug, profile?.owner_name, profile?.site_title]);

  if (loading) {
    return (
      <div className="divide-y divide-stone-300 dark:divide-stone-800">
        <div className="h-44 animate-pulse px-6 py-10 sm:px-10" />
        <div className="h-96 animate-pulse px-6 py-10 sm:px-10" />
      </div>
    );
  }

  if (notFound || !post) {
    return (
      <div className="px-6 py-20 text-center sm:px-10">
        <p className="editorial-kicker">404 // Documento no encontrado</p>
        <h1 className="mt-2 font-display text-3xl font-bold text-[#141413] dark:text-[#F5F5F4]">
          Publicación no encontrada
        </h1>
        <p className="mt-2 text-sm text-[#57534E] dark:text-[#A8A29E]">
          El artículo solicitado no existe o se encuentra en estado borrador.
        </p>
        <Link to="/blog" className="btn-primary mt-6">
          ← Volver a Publicaciones
        </Link>
      </div>
    );
  }

  return (
    <article className="swiss-divide divide-y">
      {/* Barra superior de retorno */}
      <div className="swiss-glass-subtle flex items-center justify-between px-6 py-3.5 font-mono text-xs sm:px-10">
        <Link
          to="/blog"
          className="text-[#57534E] transition-colors hover:text-[#EA580C] dark:text-[#A8A29E] dark:hover:text-[#FB923C]"
        >
          ← Volver al archivo
        </Link>
        <span className="text-[#57534E] dark:text-[#A8A29E]">/blog/{post.slug}</span>
      </div>

      {/* Cabecera Editorial */}
      <header className="px-6 py-10 sm:px-10 lg:px-16">
        <div className="mx-auto max-w-3xl">
          {post.is_featured && (
            <p className="editorial-kicker mb-3">Artículo Destacado</p>
          )}
          <h1 className="font-display text-3xl font-bold leading-[1.12] tracking-tight text-[#141413] dark:text-[#F5F5F4] sm:text-5xl">
            {post.title}
          </h1>

          {post.excerpt && (
            <p className="mt-4 text-lg leading-relaxed text-[#57534E] dark:text-[#A8A29E]">
              {post.excerpt}
            </p>
          )}
        </div>
      </header>

      {/* Tabla de metadatos 1px Glass */}
      <div className="swiss-divide swiss-glass-subtle grid grid-cols-2 divide-x divide-y font-mono text-xs sm:grid-cols-4 sm:divide-y-0">
        <div className="px-6 py-3.5 sm:px-8">
          <span className="block text-[10px] uppercase tracking-[0.14em] text-[#57534E] dark:text-[#A8A29E]">
            Autor
          </span>
          <span className="mt-1 block font-medium text-[#141413] dark:text-[#F5F5F4]">
            {post.author_name}
          </span>
        </div>
        <div className="px-6 py-3.5 sm:px-8">
          <span className="block text-[10px] uppercase tracking-[0.14em] text-[#57534E] dark:text-[#A8A29E]">
            Publicado
          </span>
          <span className="mt-1 block font-medium text-[#141413] dark:text-[#F5F5F4]">
            {formatDate(post.published_at || post.created_at)}
          </span>
        </div>
        <div className="px-6 py-3.5 sm:px-8">
          <span className="block text-[10px] uppercase tracking-[0.14em] text-[#57534E] dark:text-[#A8A29E]">
            Lectura
          </span>
          <span className="mt-1 block font-medium text-[#EA580C] dark:text-[#FB923C]">
            {post.reading_time_minutes} min
          </span>
        </div>
        <div className="px-6 py-3.5 sm:px-8">
          <span className="block text-[10px] uppercase tracking-[0.14em] text-[#57534E] dark:text-[#A8A29E]">
            Etiquetas
          </span>
          <span className="mt-1 block truncate font-medium text-[#141413] dark:text-[#F5F5F4]">
            {post.tags.length > 0 ? post.tags.join(", ") : "General"}
          </span>
        </div>
      </div>

      {post.cover_image && (
        <div className="bg-white/45 px-6 py-6 backdrop-blur-md dark:bg-white/[0.02] sm:px-10">
          <img
            src={resolveMediaUrl(post.cover_image)}
            alt={post.title}
            className="mx-auto max-h-[460px] w-full max-w-4xl border border-stone-900/15 object-cover dark:border-white/10"
          />
        </div>
      )}

      {/* Cuerpo de lectura generoso sobre vidrio esmerilado */}
      <div className="bg-white/65 px-6 py-10 backdrop-blur-xl dark:bg-[#181816]/70 sm:px-10 sm:py-14 lg:px-16">
        <div className="mx-auto max-w-3xl">
          <RichContentRenderer html={post.content_html} />
        </div>
      </div>
    </article>
  );
}

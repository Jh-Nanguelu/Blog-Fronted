import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  Edit3,
  ExternalLink,
  Loader2,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  X,
} from "lucide-react";
import { api } from "../../lib/api";
import { cn, formatDate } from "../../lib/utils";
import { RichTextEditor } from "../../components/editor/RichTextEditor";
import { TagInput } from "../../components/common/TagInput";
import { ImageInput } from "../../components/common/ImageInput";
import type { Post } from "../../types";

interface PostFormState {
  title: string;
  slug: string;
  excerpt: string;
  content_html: string;
  cover_image: string;
  tags: string[];
  is_published: boolean;
  is_featured: boolean;
}

const EMPTY_FORM: PostFormState = {
  title: "",
  slug: "",
  excerpt: "",
  content_html: "<p></p>",
  cover_image: "",
  tags: [],
  is_published: true,
  is_featured: false,
};

export function PostsAdminPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [form, setForm] = useState<PostFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [syncingId, setSyncingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadPosts = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.listAdminPosts();
      setPosts(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  const startCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError(null);
    setFeedback(null);
    setShowEditor(true);
  };

  const startEdit = (post: Post) => {
    setEditingId(post.id);
    setForm({
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt,
      content_html: post.content_html,
      cover_image: post.cover_image || "",
      tags: post.tags || [],
      is_published: post.is_published,
      is_featured: post.is_featured,
    });
    setError(null);
    setFeedback(null);
    setShowEditor(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setFeedback(null);

    if (!form.title.trim()) {
      setError("El título del artículo es obligatorio.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        title: form.title.trim(),
        slug: form.slug.trim() || undefined,
        excerpt: form.excerpt.trim(),
        content_html: form.content_html,
        cover_image: form.cover_image.trim() || null,
        tags: form.tags,
        is_published: form.is_published,
        is_featured: form.is_featured,
      };

      let saved: Post;
      if (editingId) {
        saved = await api.updatePost(editingId, payload);
        setFeedback(
          `Artículo actualizado. Estado static-sites-generator: ${saved.static_sync_status}`
        );
      } else {
        saved = await api.createPost(payload);
        setFeedback(
          `Artículo creado. Estado static-sites-generator: ${saved.static_sync_status}`
        );
      }

      await loadPosts();
      setShowEditor(false);
      setEditingId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al guardar la publicación.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (post: Post) => {
    if (!window.confirm(`¿Eliminar permanentemente "${post.title}"?`)) return;
    try {
      await api.deletePost(post.id);
      setFeedback("Publicación eliminada correctamente.");
      await loadPosts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo eliminar.");
    }
  };

  const handleTogglePublished = async (post: Post) => {
    try {
      await api.updatePost(post.id, { is_published: !post.is_published });
      await loadPosts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo actualizar estado.");
    }
  };

  const handleToggleFeatured = async (post: Post) => {
    try {
      await api.updatePost(post.id, { is_featured: !post.is_featured });
      await loadPosts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo actualizar destacado.");
    }
  };

  const handleSyncStatic = async (post: Post) => {
    setSyncingId(post.id);
    try {
      const updated = await api.syncPostStatic(post.id);
      setFeedback(`Sincronización estática de "${post.title}": ${updated.static_sync_status}`);
      await loadPosts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al sincronizar.");
    } finally {
      setSyncingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-stone-300 pb-5 dark:border-stone-800">
        <div>
          <p className="editorial-kicker">02 // CMS Editorial</p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#141413] dark:text-[#F5F5F4] sm:text-3xl">
            Gestor de Publicaciones
          </h1>
        </div>

        {!showEditor ? (
          <button type="button" onClick={startCreate} className="btn-primary">
            <Plus className="h-3.5 w-3.5" />
            <span>Nueva Publicación</span>
          </button>
        ) : (
          <button type="button" onClick={() => setShowEditor(false)} className="btn-secondary">
            <X className="h-3.5 w-3.5" />
            <span>Volver al listado</span>
          </button>
        )}
      </div>

      {feedback && (
        <div className="flex items-center gap-2 border border-[#EA580C]/40 bg-[#EA580C]/10 px-4 py-3 font-mono text-xs text-[#C2410C] dark:border-[#FB923C]/40 dark:text-[#FB923C]">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      {error && (
        <div className="border border-red-500/40 bg-red-500/10 px-4 py-3 font-mono text-xs text-red-700 dark:text-red-400">
          {error}
        </div>
      )}

      {showEditor ? (
        <form onSubmit={handleSave} className="swiss-surface space-y-6 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 pb-4 dark:border-stone-800">
            <h2 className="font-display text-lg font-bold text-[#141413] dark:text-[#F5F5F4]">
              {editingId ? "Editar Publicación" : "Redactar Nuevo Artículo"}
            </h2>
            <div className="flex flex-wrap items-center gap-5 font-mono text-xs">
              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={(e) => setForm((f) => ({ ...f, is_published: e.target.checked }))}
                  className="h-4 w-4 accent-[#EA580C]"
                />
                <span>Publicado</span>
              </label>

              <label className="inline-flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.is_featured}
                  onChange={(e) => setForm((f) => ({ ...f, is_featured: e.target.checked }))}
                  className="h-4 w-4 accent-[#EA580C]"
                />
                <span>Destacado</span>
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E] dark:text-[#A8A29E]">
                Título del artículo *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="Ej. Arquitectura limpia en FastAPI con SQLAlchemy Async"
                className="input-field"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E] dark:text-[#A8A29E]">
                Slug URL (opcional)
              </label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value }))}
                placeholder="arquitectura-limpia-fastapi"
                className="input-field font-mono text-xs"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E] dark:text-[#A8A29E]">
              Extracto / Resumen
            </label>
            <textarea
              rows={2}
              value={form.excerpt}
              onChange={(e) => setForm((f) => ({ ...f, excerpt: e.target.value }))}
              placeholder="Resumen breve para la lista editorial..."
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <TagInput
              label="Etiquetas / Tags"
              values={form.tags}
              onChange={(tags) => setForm((f) => ({ ...f, tags }))}
              placeholder="Python, FastAPI, Docker..."
            />

            <ImageInput
              label="Imagen de portada (opcional)"
              value={form.cover_image}
              onChange={(cover_image) => setForm((f) => ({ ...f, cover_image }))}
            />
          </div>

          <div className="space-y-2">
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E] dark:text-[#A8A29E]">
              Contenido del Artículo (Editor WYSIWYG + Bloques de Código)
            </label>
            <RichTextEditor
              value={form.content_html}
              onChange={(html) => setForm((f) => ({ ...f, content_html: html }))}
              minHeight="360px"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-stone-200 pt-4 dark:border-stone-800">
            <button type="button" onClick={() => setShowEditor(false)} className="btn-secondary">
              Cancelar
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Guardando...</span>
                </>
              ) : (
                <>
                  <Save className="h-3.5 w-3.5" />
                  <span>{editingId ? "Guardar Cambios" : "Crear Publicación"}</span>
                </>
              )}
            </button>
          </div>
        </form>
      ) : (
        <div className="swiss-surface overflow-hidden">
          {loading ? (
            <div className="p-10 text-center font-mono text-xs text-[#57534E]">
              Cargando publicaciones...
            </div>
          ) : posts.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-sm font-semibold text-[#141413] dark:text-[#F5F5F4]">
                No hay publicaciones todavía.
              </p>
              <button type="button" onClick={startCreate} className="btn-primary mt-4">
                <Plus className="h-3.5 w-3.5" />
                <span>Crear primera publicación</span>
              </button>
            </div>
          ) : (
            <div className="divide-y divide-stone-300 dark:divide-stone-800">
              {posts.map((post, idx) => (
                <div
                  key={post.id}
                  className="swiss-row-hover flex flex-col justify-between gap-4 p-5 md:flex-row md:items-center"
                >
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-wider">
                      <span className="text-[#EA580C] dark:text-[#FB923C]">
                        {String(idx + 1).padStart(2, "0")}.
                      </span>
                      <button
                        type="button"
                        onClick={() => handleTogglePublished(post)}
                        className={cn(
                          "border px-2 py-0.5 font-semibold transition-colors",
                          post.is_published
                            ? "border-[#EA580C]/40 bg-[#EA580C]/10 text-[#EA580C] dark:border-[#FB923C]/40 dark:text-[#FB923C]"
                            : "border-stone-300 bg-[#F7F7F5] text-[#57534E] dark:border-stone-700 dark:bg-[#111110] dark:text-[#A8A29E]"
                        )}
                      >
                        {post.is_published ? "Publicado" : "Borrador"}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleToggleFeatured(post)}
                        className={cn(
                          "border px-2 py-0.5 transition-colors",
                          post.is_featured
                            ? "border-stone-900 bg-stone-900 text-white dark:border-stone-200 dark:bg-stone-200 dark:text-[#111110]"
                            : "border-stone-300 text-[#57534E] hover:border-[#EA580C] dark:border-stone-700 dark:text-[#A8A29E]"
                        )}
                      >
                        {post.is_featured ? "★ Destacado" : "Destacar"}
                      </button>

                      <span className="border border-stone-300 px-2 py-0.5 text-[#57534E] dark:border-stone-800 dark:text-[#A8A29E]">
                        SSG: {post.static_sync_status}
                      </span>
                    </div>

                    <h3 className="truncate font-display text-base font-bold text-[#141413] dark:text-[#F5F5F4]">
                      {post.title}
                    </h3>

                    <p className="font-mono text-[11px] text-[#57534E] dark:text-[#A8A29E]">
                      /blog/{post.slug} · {post.reading_time_minutes} min · Actualizado{" "}
                      {formatDate(post.updated_at)}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    {post.is_published && (
                      <Link
                        to={`/blog/${post.slug}`}
                        target="_blank"
                        title="Abrir artículo"
                        className="rounded-md border border-stone-300 p-2 text-[#57534E] hover:border-[#EA580C] hover:text-[#EA580C] dark:border-stone-800 dark:text-[#A8A29E]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={() => handleSyncStatic(post)}
                      disabled={syncingId === post.id}
                      title="Sincronizar con static-sites-generator"
                      className="rounded-md border border-stone-300 p-2 text-[#57534E] hover:border-[#EA580C] hover:text-[#EA580C] dark:border-stone-800 dark:text-[#A8A29E]"
                    >
                      <RefreshCw
                        className={cn("h-3.5 w-3.5", syncingId === post.id && "animate-spin")}
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() => startEdit(post)}
                      className="btn-secondary px-3 py-1.5"
                    >
                      <Edit3 className="h-3.5 w-3.5 text-[#EA580C] dark:text-[#FB923C]" />
                      <span>Editar</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(post)}
                      title="Eliminar"
                      className="rounded-md border border-stone-300 p-2 text-[#57534E] hover:border-red-500 hover:text-red-600 dark:border-stone-800 dark:text-[#A8A29E]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

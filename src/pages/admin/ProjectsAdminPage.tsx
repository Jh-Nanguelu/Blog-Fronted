import { useCallback, useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, Edit3, Loader2, Plus, Save, Trash2, X } from "lucide-react";
import { api } from "../../lib/api";
import { RichTextEditor } from "../../components/editor/RichTextEditor";
import { TagInput } from "../../components/common/TagInput";
import { ImageInput } from "../../components/common/ImageInput";
import type { Project } from "../../types";

interface ProjectFormState {
  title: string;
  slug: string;
  summary: string;
  description_html: string;
  cover_image: string;
  technologies: string[];
  github_url: string;
  demo_url: string;
  status: string;
  year: string;
  is_featured: boolean;
  display_order: number;
}

const EMPTY_FORM: ProjectFormState = {
  title: "",
  slug: "",
  summary: "",
  description_html: "<p></p>",
  cover_image: "",
  technologies: [],
  github_url: "",
  demo_url: "",
  status: "Producción",
  year: String(new Date().getFullYear()),
  is_featured: false,
  display_order: 0,
};

export function ProjectsAdminPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showEditor, setShowEditor] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProjectFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.listAdminProjects();
      setProjects(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const startCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, display_order: projects.length + 1 });
    setError(null);
    setFeedback(null);
    setShowEditor(true);
  };

  const startEdit = (project: Project) => {
    setEditingId(project.id);
    setForm({
      title: project.title,
      slug: project.slug,
      summary: project.summary,
      description_html: project.description_html || "<p></p>",
      cover_image: project.cover_image || "",
      technologies: project.technologies || [],
      github_url: project.github_url || "",
      demo_url: project.demo_url || "",
      status: project.status,
      year: project.year,
      is_featured: project.is_featured,
      display_order: project.display_order,
    });
    setError(null);
    setFeedback(null);
    setShowEditor(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setFeedback(null);
    setSaving(true);
    try {
      const payload = {
        ...form,
        slug: form.slug.trim() || undefined,
        cover_image: form.cover_image.trim() || null,
        github_url: form.github_url.trim() || null,
        demo_url: form.demo_url.trim() || null,
      };
      if (editingId) {
        const updated = await api.updateProject(editingId, payload);
        setFeedback(`Proyecto actualizado (SSG: ${updated.static_sync_status}).`);
      } else {
        const created = await api.createProject(payload);
        setFeedback(`Proyecto creado (SSG: ${created.static_sync_status}).`);
      }
      await loadProjects();
      setShowEditor(false);
      setEditingId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al guardar proyecto.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (project: Project) => {
    if (!window.confirm(`¿Eliminar el proyecto "${project.title}"?`)) return;
    try {
      await api.deleteProject(project.id);
      setFeedback("Proyecto eliminado correctamente.");
      await loadProjects();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo eliminar.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-stone-300 pb-5 dark:border-stone-800">
        <div>
          <p className="editorial-kicker">03 // Portafolio Técnico</p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#141413] dark:text-[#F5F5F4] sm:text-3xl">
            Gestor de Proyectos
          </h1>
        </div>

        {!showEditor ? (
          <button type="button" onClick={startCreate} className="btn-primary">
            <Plus className="h-3.5 w-3.5" />
            <span>Nuevo Proyecto</span>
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
              {editingId ? "Editar Proyecto" : "Agregar Nuevo Proyecto"}
            </h2>
            <label className="inline-flex cursor-pointer items-center gap-2 font-mono text-xs">
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(e) => setForm((f) => ({ ...f, is_featured: e.target.checked }))}
                className="h-4 w-4 accent-[#EA580C]"
              />
              <span>Proyecto destacado</span>
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="space-y-1.5 md:col-span-2">
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E] dark:text-[#A8A29E]">
                Nombre del proyecto *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="Ej. Motor de Telemetría Distributed Analytics"
                className="input-field"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E] dark:text-[#A8A29E]">
                  Estado
                </label>
                <input
                  type="text"
                  value={form.status}
                  onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
                  placeholder="Producción"
                  className="input-field"
                />
              </div>
              <div className="space-y-1.5">
                <label className="block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E] dark:text-[#A8A29E]">
                  Año
                </label>
                <input
                  type="text"
                  value={form.year}
                  onChange={(e) => setForm((f) => ({ ...f, year: e.target.value }))}
                  className="input-field font-mono"
                />
              </div>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E] dark:text-[#A8A29E]">
              Resumen corto *
            </label>
            <textarea
              rows={2}
              required
              value={form.summary}
              onChange={(e) => setForm((f) => ({ ...f, summary: e.target.value }))}
              placeholder="Descripción breve para la ficha técnica..."
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E] dark:text-[#A8A29E]">
                URL Repositorio GitHub
              </label>
              <input
                type="url"
                value={form.github_url}
                onChange={(e) => setForm((f) => ({ ...f, github_url: e.target.value }))}
                placeholder="https://github.com/..."
                className="input-field font-mono text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E] dark:text-[#A8A29E]">
                URL Demo en Vivo
              </label>
              <input
                type="url"
                value={form.demo_url}
                onChange={(e) => setForm((f) => ({ ...f, demo_url: e.target.value }))}
                placeholder="https://..."
                className="input-field font-mono text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <TagInput
              label="Tecnologías usadas"
              values={form.technologies}
              onChange={(technologies) => setForm((f) => ({ ...f, technologies }))}
              placeholder="Python, FastAPI, React, PostgreSQL..."
            />

            <ImageInput
              label="Imagen de portada del proyecto"
              value={form.cover_image}
              onChange={(cover_image) => setForm((f) => ({ ...f, cover_image }))}
            />
          </div>

          <div className="space-y-2">
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E] dark:text-[#A8A29E]">
              Descripción detallada (Editor Enriquecido)
            </label>
            <RichTextEditor
              value={form.description_html}
              onChange={(html) => setForm((f) => ({ ...f, description_html: html }))}
              minHeight="240px"
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-stone-200 pt-4 dark:border-stone-800">
            <button type="button" onClick={() => setShowEditor(false)} className="btn-secondary">
              Cancelar
            </button>
            <button type="submit" disabled={saving} className="btn-primary">
              {saving ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5" />
              )}
              <span>{editingId ? "Guardar Cambios" : "Crear Proyecto"}</span>
            </button>
          </div>
        </form>
      ) : (
        <div className="swiss-surface overflow-hidden">
          {loading ? (
            <div className="p-10 text-center font-mono text-xs text-[#57534E]">
              Cargando proyectos...
            </div>
          ) : projects.length === 0 ? (
            <div className="p-12 text-center font-mono text-xs text-[#57534E]">
              Aún no hay proyectos registrados.
            </div>
          ) : (
            <div className="divide-y divide-stone-300 dark:divide-stone-800">
              {projects.map((project, idx) => (
                <div
                  key={project.id}
                  className="swiss-row-hover flex flex-col justify-between gap-4 p-5 md:flex-row md:items-center"
                >
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-wider">
                      <span className="text-[#EA580C] dark:text-[#FB923C]">
                        {String(idx + 1).padStart(2, "0")}.
                      </span>
                      <span className="border border-stone-300 bg-[#F7F7F5] px-2 py-0.5 text-[#141413] dark:border-stone-700 dark:bg-[#111110] dark:text-[#F5F5F4]">
                        {project.status}
                      </span>
                      <span className="text-[#57534E] dark:text-[#A8A29E]">{project.year}</span>
                      {project.is_featured && (
                        <span className="text-[#EA580C] dark:text-[#FB923C]">★ Destacado</span>
                      )}
                    </div>
                    <h3 className="font-display text-base font-bold text-[#141413] dark:text-[#F5F5F4]">
                      {project.title}
                    </h3>
                    <div className="flex flex-wrap gap-2 font-mono text-[11px] text-[#57534E] dark:text-[#A8A29E]">
                      {project.technologies.map((tech) => (
                        <span key={tech}>[ {tech} ]</span>
                      ))}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2 font-mono text-xs">
                    {project.github_url && (
                      <a
                        href={project.github_url}
                        target="_blank"
                        rel="noreferrer"
                        className="px-2 py-1 text-[#57534E] hover:text-[#EA580C] dark:text-[#A8A29E]"
                      >
                        Código ↗
                      </a>
                    )}
                    {project.demo_url && (
                      <a
                        href={project.demo_url}
                        target="_blank"
                        rel="noreferrer"
                        className="px-2 py-1 text-[#57534E] hover:text-[#EA580C] dark:text-[#A8A29E]"
                      >
                        Demo ↗
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => startEdit(project)}
                      className="btn-secondary px-3 py-1.5"
                    >
                      <Edit3 className="h-3.5 w-3.5 text-[#EA580C] dark:text-[#FB923C]" />
                      <span>Editar</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(project)}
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

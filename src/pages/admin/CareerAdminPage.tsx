import { useCallback, useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, Edit3, Loader2, Plus, Save, Trash2, X } from "lucide-react";
import { api } from "../../lib/api";
import { RichTextEditor } from "../../components/editor/RichTextEditor";
import { TagInput } from "../../components/common/TagInput";
import type { CareerCategory, CareerItem } from "../../types";

const CAREER_CATEGORIES: CareerCategory[] = [
  "Experiencia",
  "Estudios",
  "Certificaciones",
  "Cursos",
];

interface CareerFormState {
  category: CareerCategory;
  title: string;
  organization: string;
  location: string;
  start_date: string;
  end_date: string;
  is_current: boolean;
  description_html: string;
  skills: string[];
  credential_url: string;
  display_order: number;
}

const EMPTY_FORM: CareerFormState = {
  category: "Experiencia",
  title: "",
  organization: "",
  location: "",
  start_date: "2025",
  end_date: "",
  is_current: false,
  description_html: "<p></p>",
  skills: [],
  credential_url: "",
  display_order: 0,
};

export function CareerAdminPage() {
  const [items, setItems] = useState<CareerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showEditor, setShowEditor] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<CareerFormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.listAdminCareer();
      setItems(data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const startCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, display_order: items.length + 1 });
    setError(null);
    setFeedback(null);
    setShowEditor(true);
  };

  const startEdit = (item: CareerItem) => {
    setEditingId(item.id);
    setForm({
      category: item.category,
      title: item.title,
      organization: item.organization,
      location: item.location || "",
      start_date: item.start_date,
      end_date: item.end_date || "",
      is_current: item.is_current,
      description_html: item.description_html || "<p></p>",
      skills: item.skills || [],
      credential_url: item.credential_url || "",
      display_order: item.display_order,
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
        location: form.location.trim() || null,
        end_date: form.is_current ? null : form.end_date.trim() || null,
        credential_url: form.credential_url.trim() || null,
      };
      if (editingId) {
        await api.updateCareer(editingId, payload);
        setFeedback("Registro de carrera actualizado.");
      } else {
        await api.createCareer(payload);
        setFeedback("Registro de carrera creado.");
      }
      await loadItems();
      setShowEditor(false);
      setEditingId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al guardar registro.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: CareerItem) => {
    if (!window.confirm(`¿Eliminar "${item.title}"?`)) return;
    try {
      await api.deleteCareer(item.id);
      setFeedback("Registro eliminado.");
      await loadItems();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo eliminar.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-stone-300 pb-5 dark:border-stone-800">
        <div>
          <p className="editorial-kicker">04 // Currículum Editorial</p>
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight text-[#141413] dark:text-[#F5F5F4] sm:text-3xl">
            Gestor de Carrera
          </h1>
        </div>

        {!showEditor ? (
          <button type="button" onClick={startCreate} className="btn-primary">
            <Plus className="h-3.5 w-3.5" />
            <span>Nuevo Hito</span>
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
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E] dark:text-[#A8A29E]">
                Categoría *
              </label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm((f) => ({ ...f, category: e.target.value as CareerCategory }))
                }
                className="input-field"
              >
                {CAREER_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5 md:col-span-2">
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E] dark:text-[#A8A29E]">
                Título / Puesto / Grado *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="Ej. Backend Software Engineer"
                className="input-field"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E] dark:text-[#A8A29E]">
                Institución o Empresa *
              </label>
              <input
                type="text"
                required
                value={form.organization}
                onChange={(e) => setForm((f) => ({ ...f, organization: e.target.value }))}
                placeholder="Ej. Universidad Politécnica de Chiapas"
                className="input-field"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E] dark:text-[#A8A29E]">
                Ubicación (opcional)
              </label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
                placeholder="Ej. Remoto · México"
                className="input-field"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E] dark:text-[#A8A29E]">
                Fecha inicio *
              </label>
              <input
                type="text"
                required
                value={form.start_date}
                onChange={(e) => setForm((f) => ({ ...f, start_date: e.target.value }))}
                placeholder="2024"
                className="input-field font-mono"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E] dark:text-[#A8A29E]">
                Fecha fin
              </label>
              <input
                type="text"
                disabled={form.is_current}
                value={form.is_current ? "Presente" : form.end_date}
                onChange={(e) => setForm((f) => ({ ...f, end_date: e.target.value }))}
                placeholder="2026"
                className="input-field font-mono disabled:opacity-50"
              />
            </div>

            <div className="flex items-end pb-2.5">
              <label className="inline-flex cursor-pointer items-center gap-2 font-mono text-xs">
                <input
                  type="checkbox"
                  checked={form.is_current}
                  onChange={(e) => setForm((f) => ({ ...f, is_current: e.target.checked }))}
                  className="h-4 w-4 accent-[#EA580C]"
                />
                <span>En curso / Actual</span>
              </label>
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E] dark:text-[#A8A29E]">
                Orden visual
              </label>
              <input
                type="number"
                value={form.display_order}
                onChange={(e) =>
                  setForm((f) => ({ ...f, display_order: Number(e.target.value) }))
                }
                className="input-field font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <TagInput
              label="Habilidades / Tecnologías"
              values={form.skills}
              onChange={(skills) => setForm((f) => ({ ...f, skills }))}
              placeholder="Python, SQL, Arquitectura..."
            />

            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E] dark:text-[#A8A29E]">
                URL de credencial o certificado (opcional)
              </label>
              <input
                type="url"
                value={form.credential_url}
                onChange={(e) => setForm((f) => ({ ...f, credential_url: e.target.value }))}
                placeholder="https://..."
                className="input-field font-mono text-xs"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E] dark:text-[#A8A29E]">
              Descripción / Logros (Editor Enriquecido)
            </label>
            <RichTextEditor
              value={form.description_html}
              onChange={(html) => setForm((f) => ({ ...f, description_html: html }))}
              minHeight="220px"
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
              <span>{editingId ? "Guardar Cambios" : "Crear Hito"}</span>
            </button>
          </div>
        </form>
      ) : (
        <div className="swiss-surface overflow-hidden">
          {loading ? (
            <div className="p-10 text-center font-mono text-xs text-[#57534E]">
              Cargando trayectoria...
            </div>
          ) : items.length === 0 ? (
            <div className="p-12 text-center font-mono text-xs text-[#57534E]">
              No hay elementos registrados en la línea de tiempo.
            </div>
          ) : (
            <div className="divide-y divide-stone-300 dark:divide-stone-800">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="swiss-row-hover flex flex-col justify-between gap-4 p-5 md:flex-row md:items-center"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-wider">
                      <span className="border border-stone-300 bg-[#F7F7F5] px-2 py-0.5 text-[#141413] dark:border-stone-700 dark:bg-[#111110] dark:text-[#F5F5F4]">
                        {item.category}
                      </span>
                      <span className="text-[#EA580C] dark:text-[#FB923C]">
                        {item.start_date} — {item.is_current ? "Presente" : item.end_date || "—"}
                      </span>
                    </div>
                    <h3 className="font-display text-base font-bold text-[#141413] dark:text-[#F5F5F4]">
                      {item.title}
                    </h3>
                    <p className="font-mono text-xs text-[#57534E] dark:text-[#A8A29E]">
                      {item.organization}
                      {item.location ? ` · ${item.location}` : ""}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => startEdit(item)}
                      className="btn-secondary px-3 py-1.5"
                    >
                      <Edit3 className="h-3.5 w-3.5 text-[#EA580C] dark:text-[#FB923C]" />
                      <span>Editar</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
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

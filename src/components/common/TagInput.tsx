import { useState, type KeyboardEvent } from "react";
import { Plus, X } from "lucide-react";

interface TagInputProps {
  label?: string;
  values: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  helperText?: string;
}

export function TagInput({
  label,
  values,
  onChange,
  placeholder = "Escribe y presiona Enter...",
  helperText,
}: TagInputProps) {
  const [draft, setDraft] = useState("");

  const addTag = () => {
    const cleaned = draft.trim();
    if (!cleaned) return;
    if (values.some((item) => item.toLowerCase() === cleaned.toLowerCase())) {
      setDraft("");
      return;
    }
    onChange([...values, cleaned]);
    setDraft("");
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addTag();
    }
  };

  const removeTag = (target: string) => {
    onChange(values.filter((item) => item !== target));
  };

  return (
    <div className="space-y-2">
      {label && (
        <label className="block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E] dark:text-[#A8A29E]">
          {label}
        </label>
      )}
      <div className="flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="input-field flex-1"
        />
        <button type="button" onClick={addTag} className="btn-secondary shrink-0 px-3">
          <Plus className="h-3.5 w-3.5 text-[#EA580C] dark:text-[#FB923C]" />
          <span>Añadir</span>
        </button>
      </div>

      {values.length > 0 && (
        <div className="flex flex-wrap gap-1.5 pt-1">
          {values.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1.5 border border-stone-900/15 bg-white/60 px-2.5 py-1 font-mono text-xs text-[#141413] backdrop-blur-md dark:border-white/15 dark:bg-white/[0.05] dark:text-[#F5F5F4]"
            >
              <span className="text-[#57534E] dark:text-[#A8A29E]">[</span>
              <span>{tag}</span>
              <span className="text-[#57534E] dark:text-[#A8A29E]">]</span>
              <button
                type="button"
                onClick={() => removeTag(tag)}
                aria-label={`Eliminar ${tag}`}
                className="ml-0.5 text-[#57534E] transition-colors hover:text-[#EA580C] dark:text-[#A8A29E] dark:hover:text-[#FB923C]"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
      )}

      {helperText && (
        <p className="font-mono text-[11px] text-[#57534E] dark:text-[#A8A29E]">{helperText}</p>
      )}
    </div>
  );
}

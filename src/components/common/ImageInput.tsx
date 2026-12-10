import { useRef, useState, type ChangeEvent } from "react";
import { Image as ImageIcon, Loader2, Upload, X } from "lucide-react";
import { api, resolveMediaUrl } from "../../lib/api";

interface ImageInputProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  previewShape?: "square" | "wide";
}

export function ImageInput({
  label,
  value,
  onChange,
  previewShape = "wide",
}: ImageInputProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const res = await api.uploadImage(file);
      onChange(res.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo subir la imagen.");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="space-y-2.5">
      <label className="block font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#57534E] dark:text-[#A8A29E]">
        {label}
      </label>

      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://... o sube una imagen local"
          className="input-field flex-1 font-mono text-xs"
        />

        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml"
          className="hidden"
          onChange={handleFileChange}
        />

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileRef.current?.click()}
            className="btn-secondary shrink-0"
          >
            {uploading ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#EA580C] dark:text-[#FB923C]" />
            ) : (
              <Upload className="h-3.5 w-3.5 text-[#EA580C] dark:text-[#FB923C]" />
            )}
            <span>{uploading ? "Subiendo..." : "Subir archivo"}</span>
          </button>

          {value && (
            <button
              type="button"
              onClick={() => onChange("")}
              title="Quitar imagen"
              className="rounded-md border border-stone-300 p-2 text-[#57534E] hover:border-red-500 hover:text-red-600 dark:border-stone-800 dark:text-[#A8A29E]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {error && <p className="font-mono text-xs text-red-600 dark:text-red-400">{error}</p>}

      {value ? (
        <div className="pt-1">
          <img
            src={resolveMediaUrl(value)}
            alt="Vista previa"
            className={
              previewShape === "square"
                ? "h-24 w-24 rounded-lg border border-stone-300 object-cover dark:border-stone-800"
                : "h-36 w-full max-w-md rounded-md border border-stone-300 object-cover dark:border-stone-800"
            }
          />
        </div>
      ) : (
        <div className="flex items-center gap-2 font-mono text-[11px] text-[#57534E] dark:text-[#A8A29E]">
          <ImageIcon className="h-3.5 w-3.5" />
          <span>Puedes subir un archivo al servidor (/uploads) o pegar una URL externa.</span>
        </div>
      )}
    </div>
  );
}

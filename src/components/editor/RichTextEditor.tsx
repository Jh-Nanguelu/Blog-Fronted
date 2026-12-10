import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import TextAlign from "@tiptap/extension-text-align";
import Link from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import CodeBlockLowlight from "@tiptap/extension-code-block-lowlight";
import { common, createLowlight } from "lowlight";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Code,
  FileCode2,
  Heading1,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Loader2,
  Quote,
  Redo2,
  Strikethrough,
  Underline as UnderlineIcon,
  Undo2,
} from "lucide-react";
import { api, resolveMediaUrl } from "../../lib/api";
import { cn } from "../../lib/utils";

const lowlight = createLowlight(common);

const CODE_LANGUAGES = [
  { value: "python", label: "Python" },
  { value: "typescript", label: "TypeScript" },
  { value: "javascript", label: "JavaScript" },
  { value: "sql", label: "SQL" },
  { value: "bash", label: "Bash / Shell" },
  { value: "json", label: "JSON" },
  { value: "xml", label: "HTML / XML" },
  { value: "css", label: "CSS" },
  { value: "yaml", label: "YAML" },
  { value: "go", label: "Go" },
  { value: "rust", label: "Rust" },
  { value: "plaintext", label: "Texto plano" },
];

interface RichTextEditorProps {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
  minHeight?: string;
}

export function RichTextEditor({
  value,
  onChange,
  placeholder = "Redacta tu contenido aquí... Usa la barra superior para encabezados, listas, imágenes o bloques de código.",
  minHeight = "300px",
}: RichTextEditorProps) {
  const [selectedLang, setSelectedLang] = useState("python");
  const [uploadingImg, setUploadingImg] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        codeBlock: false,
      }),
      Underline,
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          rel: "noopener noreferrer",
          target: "_blank",
        },
      }),
      Image.configure({
        HTMLAttributes: {
          class: "rounded-md border border-stone-300 dark:border-stone-800 max-h-[480px] object-cover",
        },
      }),
      Placeholder.configure({
        placeholder,
      }),
      CodeBlockLowlight.configure({
        lowlight,
        defaultLanguage: "python",
      }),
    ],
    content: value,
    editorProps: {
      attributes: {
        class: "rich-prose px-5 py-4 focus:outline-none",
        style: `min-height: ${minHeight};`,
      },
    },
    onUpdate: ({ editor: current }) => {
      onChange(current.getHTML());
    },
  });

  useEffect(() => {
    if (!editor) return;
    if (value !== editor.getHTML()) {
      editor.commands.setContent(value || "", false);
    }
  }, [value, editor]);

  if (!editor) {
    return (
      <div className="border border-stone-300 bg-white p-6 font-mono text-xs text-[#57534E] dark:border-stone-800 dark:bg-[#111110]">
        Cargando editor...
      </div>
    );
  }

  const handleSetLink = () => {
    const previous = editor.getAttributes("link").href || "";
    const url = window.prompt("Ingresa la URL del enlace:", previous);
    if (url === null) return;
    if (url.trim() === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url.trim() }).run();
  };

  const handleInsertImageUrl = () => {
    const url = window.prompt("Pega la URL de la imagen:");
    if (url && url.trim()) {
      editor.chain().focus().setImage({ src: resolveMediaUrl(url.trim()) }).run();
    }
  };

  const handleUploadImage = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImg(true);
    try {
      const res = await api.uploadImage(file);
      editor.chain().focus().setImage({ src: resolveMediaUrl(res.url) }).run();
    } catch (err) {
      window.alert(err instanceof Error ? err.message : "No se pudo subir la imagen.");
    } finally {
      setUploadingImg(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleCodeBlockToggle = () => {
    if (editor.isActive("codeBlock")) {
      editor.chain().focus().updateAttributes("codeBlock", { language: selectedLang }).run();
    } else {
      editor.chain().focus().toggleCodeBlock({ language: selectedLang }).run();
    }
  };

  const handleLanguageChange = (lang: string) => {
    setSelectedLang(lang);
    if (editor.isActive("codeBlock")) {
      editor.chain().focus().updateAttributes("codeBlock", { language: lang }).run();
    }
  };

  const activeCodeLang = editor.isActive("codeBlock")
    ? editor.getAttributes("codeBlock").language || selectedLang
    : selectedLang;

  const ToolBtn = ({
    active,
    onClick,
    title,
    children,
  }: {
    active?: boolean;
    onClick: () => void;
    title: string;
    children: React.ReactNode;
  }) => (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={cn(
        "flex h-8 w-8 items-center justify-center rounded border text-xs transition-colors",
        active
          ? "border-[#EA580C] bg-[#EA580C]/10 text-[#EA580C] dark:border-[#FB923C] dark:bg-[#FB923C]/15 dark:text-[#FB923C]"
          : "border-transparent text-[#57534E] hover:border-stone-300 hover:bg-white hover:text-[#141413] dark:text-[#A8A29E] dark:hover:border-stone-700 dark:hover:bg-[#191918] dark:hover:text-[#F5F5F4]"
      )}
    >
      {children}
    </button>
  );

  return (
    <div className="overflow-hidden border border-stone-900/15 bg-white/65 backdrop-blur-xl dark:border-white/15 dark:bg-[#141413]/70">
      {/* Barra de herramientas estilo Word — Swiss Glass */}
      <div className="flex flex-wrap items-center gap-1 border-b border-stone-900/15 bg-white/55 px-2.5 py-2 backdrop-blur-md dark:border-white/10 dark:bg-white/[0.04]">
        <ToolBtn onClick={() => editor.chain().focus().undo().run()} title="Deshacer">
          <Undo2 className="h-3.5 w-3.5" />
        </ToolBtn>
        <ToolBtn onClick={() => editor.chain().focus().redo().run()} title="Rehacer">
          <Redo2 className="h-3.5 w-3.5" />
        </ToolBtn>

        <div className="mx-1 h-5 w-px bg-stone-300 dark:bg-stone-800" />

        <ToolBtn
          active={editor.isActive("heading", { level: 1 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
          title="Encabezado H1"
        >
          <Heading1 className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn
          active={editor.isActive("heading", { level: 2 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          title="Encabezado H2"
        >
          <Heading2 className="h-4 w-4" />
        </ToolBtn>
        <ToolBtn
          active={editor.isActive("heading", { level: 3 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          title="Encabezado H3"
        >
          <Heading3 className="h-4 w-4" />
        </ToolBtn>

        <div className="mx-1 h-5 w-px bg-stone-300 dark:bg-stone-800" />

        <ToolBtn
          active={editor.isActive("bold")}
          onClick={() => editor.chain().focus().toggleBold().run()}
          title="Negrita"
        >
          <Bold className="h-3.5 w-3.5" />
        </ToolBtn>
        <ToolBtn
          active={editor.isActive("italic")}
          onClick={() => editor.chain().focus().toggleItalic().run()}
          title="Cursiva"
        >
          <Italic className="h-3.5 w-3.5" />
        </ToolBtn>
        <ToolBtn
          active={editor.isActive("underline")}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          title="Subrayado"
        >
          <UnderlineIcon className="h-3.5 w-3.5" />
        </ToolBtn>
        <ToolBtn
          active={editor.isActive("strike")}
          onClick={() => editor.chain().focus().toggleStrike().run()}
          title="Tachado"
        >
          <Strikethrough className="h-3.5 w-3.5" />
        </ToolBtn>
        <ToolBtn
          active={editor.isActive("code")}
          onClick={() => editor.chain().focus().toggleCode().run()}
          title="Código en línea"
        >
          <Code className="h-3.5 w-3.5" />
        </ToolBtn>

        <div className="mx-1 h-5 w-px bg-stone-300 dark:bg-stone-800" />

        <ToolBtn
          active={editor.isActive({ textAlign: "left" })}
          onClick={() => editor.chain().focus().setTextAlign("left").run()}
          title="Alinear a la izquierda"
        >
          <AlignLeft className="h-3.5 w-3.5" />
        </ToolBtn>
        <ToolBtn
          active={editor.isActive({ textAlign: "center" })}
          onClick={() => editor.chain().focus().setTextAlign("center").run()}
          title="Centrar"
        >
          <AlignCenter className="h-3.5 w-3.5" />
        </ToolBtn>
        <ToolBtn
          active={editor.isActive({ textAlign: "right" })}
          onClick={() => editor.chain().focus().setTextAlign("right").run()}
          title="Alinear a la derecha"
        >
          <AlignRight className="h-3.5 w-3.5" />
        </ToolBtn>
        <ToolBtn
          active={editor.isActive({ textAlign: "justify" })}
          onClick={() => editor.chain().focus().setTextAlign("justify").run()}
          title="Justificar"
        >
          <AlignJustify className="h-3.5 w-3.5" />
        </ToolBtn>

        <div className="mx-1 h-5 w-px bg-stone-300 dark:bg-stone-800" />

        <ToolBtn
          active={editor.isActive("bulletList")}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          title="Lista con viñetas"
        >
          <List className="h-3.5 w-3.5" />
        </ToolBtn>
        <ToolBtn
          active={editor.isActive("orderedList")}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          title="Lista numerada"
        >
          <ListOrdered className="h-3.5 w-3.5" />
        </ToolBtn>
        <ToolBtn
          active={editor.isActive("blockquote")}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          title="Cita destacada"
        >
          <Quote className="h-3.5 w-3.5" />
        </ToolBtn>

        <div className="mx-1 h-5 w-px bg-stone-300 dark:bg-stone-800" />

        <ToolBtn active={editor.isActive("link")} onClick={handleSetLink} title="Insertar enlace">
          <Link2 className="h-3.5 w-3.5" />
        </ToolBtn>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleUploadImage}
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploadingImg}
          title="Subir imagen desde el dispositivo"
          className="flex h-8 items-center gap-1 rounded px-2 font-mono text-[11px] text-[#57534E] transition-colors hover:bg-white hover:text-[#141413] dark:text-[#A8A29E] dark:hover:bg-[#111110] dark:hover:text-[#F5F5F4]"
        >
          {uploadingImg ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin text-[#EA580C]" />
          ) : (
            <ImagePlus className="h-3.5 w-3.5" />
          )}
          <span className="hidden sm:inline">Imagen</span>
        </button>
        <button
          type="button"
          onClick={handleInsertImageUrl}
          title="Insertar imagen por URL"
          className="rounded px-2 py-1 font-mono text-[11px] text-[#57534E] hover:bg-white hover:text-[#141413] dark:text-[#A8A29E] dark:hover:bg-[#111110]"
        >
          URL
        </button>

        <div className="mx-1 h-5 w-px bg-stone-300 dark:bg-stone-800" />

        {/* Bloque de código nativo + Selector de lenguaje */}
        <div className="flex items-center gap-1.5 rounded border border-[#EA580C]/40 bg-[#EA580C]/10 px-2 py-1 dark:border-[#FB923C]/40 dark:bg-[#FB923C]/10">
          <button
            type="button"
            onClick={handleCodeBlockToggle}
            title="Insertar bloque de código con resaltado"
            className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-[#EA580C] dark:text-[#FB923C]"
          >
            <FileCode2 className="h-3.5 w-3.5" />
            <span>Código</span>
          </button>

          <select
            value={activeCodeLang}
            onChange={(e) => handleLanguageChange(e.target.value)}
            aria-label="Lenguaje del bloque de código"
            className="rounded border border-stone-300 bg-white px-1.5 py-0.5 font-mono text-[11px] text-[#141413] focus:border-[#EA580C] focus:outline-none dark:border-stone-700 dark:bg-[#111110] dark:text-[#F5F5F4]"
          >
            {CODE_LANGUAGES.map((lang) => (
              <option key={lang.value} value={lang.value}>
                {lang.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <EditorContent editor={editor} />
    </div>
  );
}

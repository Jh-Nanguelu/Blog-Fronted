import { useEffect, useRef } from "react";
import hljs from "highlight.js";

interface RichContentRendererProps {
  html: string;
  className?: string;
}

/**
 * Renderiza contenido HTML enriquecido (artículos, proyectos, carrera), aplica resaltado
 * de sintaxis a todos los bloques `<pre><code>` e inyecta una barra técnica editorial
 * con indicador de lenguaje y botón funcional "Copiar código".
 */
export function RichContentRenderer({ html, className = "" }: RichContentRendererProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const preElements = Array.from(root.querySelectorAll("pre"));
    preElements.forEach((pre) => {
      if (pre.parentElement?.classList.contains("code-block-wrapper")) {
        return;
      }

      const codeEl = pre.querySelector("code");
      let language = "code";

      if (codeEl) {
        const langClass = Array.from(codeEl.classList).find((c) => c.startsWith("language-"));
        if (langClass) {
          language = langClass.replace("language-", "");
        }
        try {
          if (language !== "code" && hljs.getLanguage(language)) {
            codeEl.innerHTML = hljs.highlight(codeEl.textContent || "", { language }).value;
          } else {
            const auto = hljs.highlightAuto(codeEl.textContent || "");
            codeEl.innerHTML = auto.value;
            if (auto.language && language === "code") {
              language = auto.language;
            }
          }
        } catch {
          // Mantener texto plano si el lenguaje no es soportado
        }
      }

      const wrapper = document.createElement("div");
      wrapper.className =
        "code-block-wrapper my-6 overflow-hidden border border-stone-800 bg-[#141413]";

      const header = document.createElement("div");
      header.className =
        "flex items-center justify-between border-b border-stone-800 bg-[#1C1917] px-4 py-2 font-mono text-[11px] text-[#A8A29E]";

      const leftGroup = document.createElement("div");
      leftGroup.className = "flex items-center gap-2";
      leftGroup.innerHTML = `
        <span class="h-2 w-2 bg-[#FB923C]"></span>
        <span class="uppercase tracking-[0.14em] text-[#F5F5F4]">${language}</span>
      `;

      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.textContent = "Copiar código";
      copyBtn.className =
        "border border-stone-700 bg-[#141413] px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-[#F5F5F4] transition-colors hover:border-[#FB923C] hover:text-[#FB923C]";

      copyBtn.addEventListener("click", async () => {
        const rawCode = codeEl?.textContent || pre.textContent || "";
        try {
          await navigator.clipboard.writeText(rawCode);
          copyBtn.textContent = "✓ Copiado";
          copyBtn.classList.add("border-[#FB923C]", "text-[#FB923C]");
          window.setTimeout(() => {
            copyBtn.textContent = "Copiar código";
            copyBtn.classList.remove("border-[#FB923C]", "text-[#FB923C]");
          }, 1800);
        } catch {
          copyBtn.textContent = "Error al copiar";
        }
      });

      header.appendChild(leftGroup);
      header.appendChild(copyBtn);

      pre.style.margin = "0";
      pre.style.borderRadius = "0";
      pre.style.border = "none";

      pre.parentNode?.insertBefore(wrapper, pre);
      wrapper.appendChild(header);
      wrapper.appendChild(pre);
    });
  }, [html]);

  return (
    <div
      ref={containerRef}
      className={`rich-prose ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

import { cn } from "../../lib/utils";

interface TechBadgeProps {
  name: string;
  size?: "sm" | "md";
  active?: boolean;
  onClick?: () => void;
}

/**
 * Etiqueta técnica estructurada estilo editorial suizo: `[ Python ]`, `[ FastAPI ]`
 */
export function TechBadge({ name, size = "md", active = false, onClick }: TechBadgeProps) {
  const classes = cn(
    "inline-flex items-center font-mono backdrop-blur-md transition-all duration-150",
    size === "sm" ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs",
    active
      ? "border border-[#EA580C]/70 bg-[#EA580C]/15 font-medium text-[#EA580C] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.4)] dark:border-[#FB923C]/70 dark:bg-[#FB923C]/15 dark:text-[#FB923C]"
      : "border border-stone-900/15 bg-white/55 text-[#141413] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.75)] hover:border-[#EA580C] hover:bg-white/85 hover:text-[#EA580C] dark:border-white/15 dark:bg-white/[0.04] dark:text-[#F5F5F4] dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.06)] dark:hover:border-[#FB923C] dark:hover:bg-white/[0.08] dark:hover:text-[#FB923C]",
    onClick && "cursor-pointer"
  );

  const content = (
    <>
      <span className="mr-1 text-[#57534E] opacity-70 dark:text-[#A8A29E]">[</span>
      <span>{name}</span>
      <span className="ml-1 text-[#57534E] opacity-70 dark:text-[#A8A29E]">]</span>
    </>
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={classes}>
        {content}
      </button>
    );
  }

  return <span className={classes}>{content}</span>;
}

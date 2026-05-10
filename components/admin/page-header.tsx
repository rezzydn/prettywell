import { cn } from "@/lib/utils";

export function AdminPageHeader({
  eyebrow,
  title,
  description,
  actions,
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-6 mb-8", className)}>
      <div className="min-w-0">
        {eyebrow && (
          <div className="text-[10px] uppercase tracking-[0.22em] text-ink-soft mb-2 font-medium">
            {eyebrow}
          </div>
        )}
        <h1 className="font-display text-3xl md:text-[34px] tracking-tight leading-tight">
          {title}
        </h1>
        {description && (
          <p className="mt-2 text-ink-soft text-[14px] max-w-xl leading-relaxed">{description}</p>
        )}
      </div>
      {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}

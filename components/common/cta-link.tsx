import Link from "next/link";
import { cn } from "@/lib/utils";

export const isWhatsApp = (href: string) => /^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(href);

const styles = {
  primary:
    "inline-flex h-12 items-center gap-2 rounded-full bg-brand px-6 text-sm font-medium text-paper transition-colors duration-200 hover:bg-brand-ink",
  secondary:
    "inline-flex h-12 items-center gap-2 rounded-full border border-ink/15 bg-paper px-6 text-sm font-medium text-ink transition-colors duration-200 hover:border-brand hover:text-brand",
  quiet:
    "inline-flex h-11 shrink-0 items-center gap-2 rounded-full border border-ink/15 px-5 text-sm font-medium text-ink transition-colors duration-200 hover:border-brand hover:text-brand",
};

/** A pill button for an editor-supplied link: internal paths stay in the app, the rest open in a new tab. */
export function CtaLink({
  href,
  variant,
  className,
  children,
}: {
  href: string;
  variant: keyof typeof styles;
  className?: string;
  children: React.ReactNode;
}) {
  const cls = cn(styles[variant], className);
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} target="_blank" rel="noreferrer noopener" className={cls}>
      {children}
    </a>
  );
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Bold, Heading2, Heading3, Italic, Link2, List, ListOrdered, Pilcrow, Unlink } from "lucide-react";
import { safeRichHref, sanitizeBlocks, serializeRich, type RtBlock, type RtInline } from "@/lib/rich-text";
import { cn } from "@/lib/utils";

// ----- DOM ↔ blocks ------------------------------------------------------------------------

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function inlineHtml(c: RtInline[]) {
  return c
    .map((n) => {
      let h = esc(n.t);
      if (n.i) h = `<i>${h}</i>`;
      if (n.b) h = `<b>${h}</b>`;
      if (n.href) h = `<a href="${esc(n.href)}">${h}</a>`;
      return h;
    })
    .join("");
}

function blocksToHtml(blocks: RtBlock[]) {
  if (!blocks.length) return "<p><br></p>";
  return blocks
    .map((b) =>
      "c" in b
        ? `<${b.type}>${inlineHtml(b.c)}</${b.type}>`
        : `<${b.type}>${b.items.map((it) => `<li>${inlineHtml(it)}</li>`).join("")}</${b.type}>`,
    )
    .join("");
}

type Marks = { b?: true; i?: true; href?: string };

function collectInlines(node: Node, marks: Marks, out: RtInline[]) {
  node.childNodes.forEach((child) => {
    if (child.nodeType === Node.TEXT_NODE) {
      const t = (child as Text).data;
      if (t) out.push({ t, ...marks });
      return;
    }
    if (!(child instanceof HTMLElement)) return;
    const tag = child.tagName;
    if (tag === "BR") return void out.push({ t: " ", ...marks });
    if (tag === "UL" || tag === "OL") return; // nested lists are flattened by the caller
    const m: Marks = { ...marks };
    const weight = child.style.fontWeight;
    if (tag === "B" || tag === "STRONG" || weight === "bold" || Number(weight) >= 600) m.b = true;
    if (tag === "I" || tag === "EM" || child.style.fontStyle === "italic") m.i = true;
    if (tag === "A") {
      const href = child.getAttribute("href");
      if (href) m.href = href;
    }
    collectInlines(child, m, out);
  });
}

const BLOCK_TAGS = new Set(["P", "DIV", "H1", "H2", "H3", "H4", "H5", "H6", "UL", "OL", "BLOCKQUOTE", "PRE"]);

function domToBlocks(root: HTMLElement): RtBlock[] {
  const blocks: unknown[] = [];
  let loose: RtInline[] = [];
  const flushLoose = () => {
    if (loose.length) blocks.push({ type: "p", c: loose });
    loose = [];
  };
  const walk = (parent: Node) => {
    parent.childNodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        if ((node as Text).data.trim()) loose.push({ t: (node as Text).data });
        return;
      }
      if (!(node instanceof HTMLElement)) return;
      const tag = node.tagName;
      if (!BLOCK_TAGS.has(tag)) {
        collectInlines({ childNodes: [node] } as unknown as Node, {}, loose);
        return;
      }
      flushLoose();
      if (tag === "UL" || tag === "OL") {
        const items: RtInline[][] = [];
        node.querySelectorAll(":scope > li").forEach((li) => {
          const c: RtInline[] = [];
          collectInlines(li, {}, c);
          items.push(c);
          // A list nested inside an item becomes more items of the same list.
          li.querySelectorAll("li").forEach((sub) => {
            const s: RtInline[] = [];
            collectInlines(sub, {}, s);
            items.push(s);
          });
        });
        blocks.push({ type: tag === "OL" ? "ol" : "ul", items });
      } else if ([...node.children].some((c) => BLOCK_TAGS.has(c.tagName))) {
        // Browsers sometimes nest blocks (a list inside a <p>); read the children as blocks.
        walk(node);
        flushLoose();
      } else {
        const c: RtInline[] = [];
        collectInlines(node, {}, c);
        const type = tag === "H1" || tag === "H2" ? "h2" : /^H[3-6]$/.test(tag) ? "h3" : "p";
        blocks.push({ type, c });
      }
    });
  };
  walk(root);
  flushLoose();
  return sanitizeBlocks(blocks);
}

// ----- Editor -------------------------------------------------------------------------------

type Active = { block: string; bold: boolean; italic: boolean; ul: boolean; ol: boolean; link: boolean };

/**
 * Rich-text field for admin forms. Submits `name` as the JSON format from lib/rich-text.
 * Paste always comes in as plain text so formatting from Word or the web can't sneak in.
 */
export function RichTextEditor({
  name,
  initial,
  placeholder,
  label,
}: {
  name: string;
  initial: RtBlock[];
  placeholder?: string;
  label: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const savedRange = useRef<Range | null>(null);
  const [value, setValue] = useState(() => serializeRich(initial));
  const [empty, setEmpty] = useState(initial.length === 0);
  const [active, setActive] = useState<Active>({ block: "p", bold: false, italic: false, ul: false, ol: false, link: false });
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkError, setLinkError] = useState<string | null>(null);

  useEffect(() => {
    if (ref.current) ref.current.innerHTML = blocksToHtml(initial);
    document.execCommand("defaultParagraphSeparator", false, "p");
    document.execCommand("styleWithCSS", false, "false");
    // Only on mount: afterwards the DOM is the source of truth.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sync = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const blocks = domToBlocks(el);
    setValue(serializeRich(blocks));
    setEmpty(blocks.length === 0);
  }, []);

  const inEditor = () => {
    const sel = window.getSelection();
    return !!sel && sel.rangeCount > 0 && !!ref.current?.contains(sel.anchorNode);
  };

  const refreshActive = useCallback(() => {
    if (!inEditor()) return;
    const block = String(document.queryCommandValue("formatBlock") || "p").toLowerCase().replace(/[<>]/g, "");
    const anchor = window.getSelection()?.anchorNode;
    const link = !!(anchor && (anchor instanceof Element ? anchor : anchor.parentElement)?.closest("a"));
    setActive({
      block,
      bold: document.queryCommandState("bold"),
      italic: document.queryCommandState("italic"),
      ul: document.queryCommandState("insertUnorderedList"),
      ol: document.queryCommandState("insertOrderedList"),
      link,
    });
  }, []);

  useEffect(() => {
    document.addEventListener("selectionchange", refreshActive);
    return () => document.removeEventListener("selectionchange", refreshActive);
  }, [refreshActive]);

  const run = (cmd: string, arg?: string) => {
    ref.current?.focus();
    document.execCommand(cmd, false, arg);
    sync();
    refreshActive();
  };

  const openLink = () => {
    const sel = window.getSelection();
    if (!inEditor() || !sel || sel.isCollapsed) {
      setLinkError("Pilih dulu teks yang mau dijadikan tautan.");
      setLinkOpen(true);
      return;
    }
    savedRange.current = sel.getRangeAt(0).cloneRange();
    setLinkError(null);
    setLinkUrl("");
    setLinkOpen(true);
  };

  const applyLink = () => {
    const href = safeRichHref(linkUrl);
    if (!href) return setLinkError("Tautan belum valid. Contoh: https://wa.me/62811354488");
    if (!savedRange.current) return setLinkError("Pilih dulu teks yang mau dijadikan tautan.");
    ref.current?.focus();
    const sel = window.getSelection();
    sel?.removeAllRanges();
    sel?.addRange(savedRange.current);
    document.execCommand("createLink", false, href);
    savedRange.current = null;
    setLinkOpen(false);
    sync();
  };

  const tools: { label: string; icon: typeof Bold; on: boolean; act: () => void; sep?: boolean }[] = [
    { label: "Paragraf", icon: Pilcrow, on: active.block === "p" && !active.ul && !active.ol, act: () => run("formatBlock", "<p>") },
    { label: "Judul", icon: Heading2, on: active.block === "h2", act: () => run("formatBlock", "<h2>") },
    { label: "Subjudul", icon: Heading3, on: active.block === "h3", act: () => run("formatBlock", "<h3>") },
    { label: "Tebal", icon: Bold, on: active.bold, act: () => run("bold"), sep: true },
    { label: "Miring", icon: Italic, on: active.italic, act: () => run("italic") },
    { label: "Daftar poin", icon: List, on: active.ul, act: () => run("insertUnorderedList"), sep: true },
    { label: "Daftar bernomor", icon: ListOrdered, on: active.ol, act: () => run("insertOrderedList") },
    active.link
      ? { label: "Hapus tautan", icon: Unlink, on: true, act: () => run("unlink"), sep: true }
      : { label: "Tautan", icon: Link2, on: false, act: openLink, sep: true },
  ];

  return (
    <div className="overflow-hidden border border-line bg-paper focus-within:border-brand">
      <input type="hidden" name={name} value={value} />

      <div role="toolbar" aria-label={`Format ${label}`} className="flex flex-wrap items-center gap-0.5 border-b border-line bg-bone/50 px-1.5 py-1.5">
        {tools.map((t) => {
          const Icon = t.icon;
          return (
            <span key={t.label} className="contents">
              {t.sep && <span aria-hidden className="mx-1 h-5 w-px bg-line" />}
              <button
                type="button"
                title={t.label}
                aria-label={t.label}
                aria-pressed={t.on}
                // Keep the text selection while clicking the toolbar.
                onMouseDown={(e) => e.preventDefault()}
                onClick={t.act}
                className={cn(
                  "inline-flex h-9 w-9 items-center justify-center rounded-md transition-colors",
                  t.on ? "bg-ink text-paper" : "text-ink-muted hover:bg-paper hover:text-ink",
                )}
              >
                <Icon className="h-4 w-4" aria-hidden />
              </button>
            </span>
          );
        })}
      </div>

      {linkOpen && (
        <div className="flex flex-wrap items-center gap-2 border-b border-line bg-brand-tint/40 px-3 py-2">
          <input
            autoFocus
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                applyLink();
              }
              if (e.key === "Escape") setLinkOpen(false);
            }}
            placeholder="https://"
            aria-label="Alamat tautan"
            className="h-9 min-w-0 flex-1 border border-line bg-paper px-3 text-sm outline-none focus:border-brand"
          />
          <button type="button" onClick={applyLink} className="h-9 rounded-full bg-brand px-4 text-[13px] text-paper hover:bg-brand-ink">
            Pasang
          </button>
          <button type="button" onClick={() => setLinkOpen(false)} className="h-9 px-2 text-[13px] text-ink-soft hover:text-ink">
            Batal
          </button>
          {linkError && <span className="basis-full text-[12px] text-brand">{linkError}</span>}
        </div>
      )}

      <div className="relative">
        {empty && placeholder && (
          <div aria-hidden className="pointer-events-none absolute inset-x-4 top-3.5 whitespace-pre-line text-sm leading-relaxed text-ink-soft">
            {placeholder}
          </div>
        )}
        <div
          ref={ref}
          role="textbox"
          aria-multiline="true"
          aria-label={label}
          contentEditable
          suppressContentEditableWarning
          onInput={sync}
          onBlur={() => {
            // Rebuild the HTML from the clean blocks so odd nesting from the browser doesn't pile up.
            const el = ref.current;
            if (!el) return;
            const blocks = domToBlocks(el);
            el.innerHTML = blocksToHtml(blocks);
            setValue(serializeRich(blocks));
            setEmpty(blocks.length === 0);
          }}
          onKeyUp={refreshActive}
          onMouseUp={refreshActive}
          onPaste={(e) => {
            e.preventDefault();
            document.execCommand("insertText", false, e.clipboardData.getData("text/plain"));
          }}
          className={cn(
            "min-h-[320px] px-4 py-3 text-sm leading-relaxed text-ink outline-none",
            "[&_h2]:mb-2 [&_h2]:mt-4 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:tracking-tight first:[&_h2]:mt-0",
            "[&_h3]:mb-1.5 [&_h3]:mt-3 [&_h3]:font-display [&_h3]:text-xl [&_h3]:tracking-tight",
            "[&_p]:my-2 [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:my-1",
            "[&_a]:text-brand [&_a]:underline [&_b]:font-semibold [&_strong]:font-semibold",
          )}
        />
      </div>
    </div>
  );
}

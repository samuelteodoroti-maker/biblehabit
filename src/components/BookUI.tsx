import { useMemo, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Bookmark } from "lucide-react";
import { BIBLE_CANON } from "@/lib/bible-canon";
import { cn } from "@/lib/utils";

/** Lamparina dourada — substitui a chama em todo o app. */
export function LampIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={cn("h-5 w-5", className)} aria-hidden="true">
      <path d="M17.5 3.5c-1.2 1.4-1.2 2.8 0 4 1.2-1.2 1.2-2.6 0-4Z" fill="currentColor" stroke="none" />
      <path d="M3 12h11.5a3 3 0 0 0 3-3V9" />
      <path d="M3 12c0 3 2.6 5 6 5h2c2.4 0 4.4-1.2 5.4-3" />
      <path d="M14 12c2.5 0 4.5-.6 5.5-2" />
      <path d="M8 17v2.5h6V17" />
    </svg>
  );
}

export function LampStreak({ days, label = false, className }: { days: number; label?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-gold-text", className)} aria-label={`${days} ${days === 1 ? "dia seguido" : "dias seguidos"}`}>
      <LampIcon />
      <span className="font-mono text-base font-medium leading-none">
        {days}
        {label && <span> {days === 1 ? "dia seguido" : "dias seguidos"}</span>}
      </span>
    </span>
  );
}

/** Título de seção à esquerda e valor à direita, na mesma linha, sem quebrar. */
export function SectionHeader({ title, aside, as: Tag = "h2" }: { title: ReactNode; aside?: ReactNode; as?: "h2" | "h3" }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-4">
      <Tag className="truncate font-serif text-[22px] leading-tight text-foreground">{title}</Tag>
      {aside && <div className="shrink-0 font-mono text-[13px] text-muted-foreground">{aside}</div>}
    </div>
  );
}

/** A Página: papel, corte dourado, fita marcadora e cabeçalho com livro e andamento. */
export function BiblePage({
  title,
  meta,
  children,
  footer,
  className,
}: {
  title: ReactNode;
  meta?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}) {
  return (
    <article className={cn("page-edge relative rounded-[var(--radius-page)] text-ink shadow-page", className)}>
      <span aria-hidden="true" className="absolute right-[38px] top-0 h-14 w-[18px] bg-primary [clip-path:polygon(0_0,100%_0,100%_100%,50%_82%,0_100%)]" />
      <div className="px-5 pb-5 pr-[27px] pt-4">
        <header className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-4 border-b border-paper-line pb-3 pr-12">
          <h2 className="truncate font-serif text-xl leading-tight text-ink">{title}</h2>
          {meta && <span className="shrink-0 font-mono text-xs text-ink-muted">{meta}</span>}
        </header>
        <div className="pt-4">{children}</div>
        {footer && <div className="pt-5">{footer}</div>}
      </div>
    </article>
  );
}

/** Texto bíblico com capitular azul ocupando 3 linhas. */
export function ChapterText({ chapter, verse, text }: { chapter: number; verse?: number; text: string }) {
  return (
    <p className="font-serif text-[17px] leading-[1.75] text-ink">
      <span aria-hidden="true" className="float-left mr-3 mt-1 font-serif text-[78px] leading-[0.82] text-paper-number">{chapter}</span>
      {verse !== undefined && <sup className="mr-0.5 font-mono text-xs text-paper-number">{verse}</sup>}
      {text}
    </p>
  );
}

export type BookProgress = Record<string, { chaptersCompleted: number }>;

/** 66 barras, uma por livro; dourado = capítulos lidos. */
export function BookBars({ byBook, currentBookId, className }: { byBook: BookProgress | null | undefined; currentBookId?: string | null; className?: string }) {
  const [selected, setSelected] = useState<string | null>(null);
  const books = useMemo(() => {
    const maxSqrt = Math.sqrt(150);
    return BIBLE_CANON.map((b) => {
      const total = b.chapters.length;
      const read = Math.min(byBook?.[b.id]?.chaptersCompleted ?? 0, total);
      return { id: b.id, name: b.name, testament: b.testament, total, read, height: (Math.sqrt(total) / maxSqrt) * 100 };
    });
  }, [byBook]);
  const totalRead = books.reduce((s, b) => s + b.read, 0);
  const totalChapters = books.reduce((s, b) => s + b.total, 0);
  const selectedBook = books.find((b) => b.id === selected);
  const at = books.filter((b) => b.testament === "AT");
  const nt = books.filter((b) => b.testament === "NT");

  const bar = (b: (typeof books)[number]) => (
    <button
      key={b.id}
      type="button"
      onClick={() => setSelected(b.id === selected ? null : b.id)}
      aria-label={`${b.name}: ${b.read} de ${b.total} capítulos lidos`}
      aria-pressed={b.id === selected}
      className="group flex h-full min-w-0 flex-1 items-end focus-visible:outline-2 focus-visible:outline-ring"
    >
      <span
        className={cn("relative block w-full overflow-hidden rounded-[1px] bg-track", b.id === currentBookId && "outline outline-[1.5px] outline-primary", b.id === selected && "outline outline-[1.5px] outline-link")}
        style={{ height: `${b.height}%` }}
      >
        <span className="absolute inset-x-0 bottom-0 bg-gold transition-[height] duration-700 ease-out motion-reduce:transition-none" style={{ height: `${b.total ? (b.read / b.total) * 100 : 0}%` }} />
      </span>
    </button>
  );

  return (
    <section className={cn("space-y-4", className)} aria-label="Capítulos lidos por livro">
      <SectionHeader
        title="Capítulos lidos"
        aside={
          <>
            <span className="font-semibold text-gold-text">{totalRead.toLocaleString("pt-BR")}</span> / {totalChapters.toLocaleString("pt-BR")}
          </>
        }
      />
      <div className="flex h-28 items-end">
        <div className="flex h-full flex-[39] items-end gap-[2px]">{at.map(bar)}</div>
        <div className="w-3 shrink-0 desk:w-5" aria-hidden="true" />
        <div className="flex h-full flex-[27] items-end gap-[2px]">{nt.map(bar)}</div>
      </div>
      <div className="flex text-[13px] text-muted-foreground">
        <span className="flex-[39]">Antigo Testamento</span>
        <span className="w-3 shrink-0 desk:w-5" />
        <span className="flex-[27]">Novo Testamento</span>
      </div>
      <p className="min-h-5 text-[13px] text-foreground" aria-live="polite">
        {selectedBook ? (
          <>
            {selectedBook.name} · <span className="font-mono text-gold-text">{selectedBook.read}</span>
            <span className="font-mono text-muted-foreground"> / {selectedBook.total}</span> capítulos
          </>
        ) : (
          <span className="text-muted-foreground">Toque em uma barra para ver o livro.</span>
        )}
      </p>
    </section>
  );
}

/** Logo: página com corte dourado e fita em cruz. Escuro: desenho solto; claro: ícone com fundo. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex shrink-0", className)} aria-hidden="true">
      <svg viewBox="124 100 264 312" className="hidden h-full w-auto dark:block">
        <path d="M356 108h8v296h-8zM368 112h8v288h-8zM380 116h8v280h-8z" fill="#E2B552" />
        <rect x="124" y="100" width="232" height="312" rx="8" fill="#F4EEDF" />
        <path d="M208 100h64v68h52v60h-52v140l-32-28-32 28V228h-52v-60h52z" fill="#4A4EDB" />
      </svg>
      <img src="/favicon.svg" alt="" className="block h-full w-auto dark:hidden" />
    </span>
  );
}

export function BrandMark() {
  return (
    <Link to="/" className="flex min-h-11 items-center gap-3" aria-label="Bible Habit — Início">
      <LogoMark className="h-8" />
      <span className="font-serif text-xl leading-none text-foreground">Bible Habit</span>
    </Link>
  );
}


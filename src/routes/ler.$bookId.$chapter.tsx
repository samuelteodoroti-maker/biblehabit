import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft, Bookmark, BookmarkCheck, Check, ChevronLeft, ChevronRight, CloudDownload, CloudOff, Copy,
  ExternalLink, Minus, NotebookPen, Plus, Search, Share2, X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useReadingData } from "@/hooks/useReadingData";
import { BIBLE_CANON, getBookById } from "@/lib/bible-canon";
import {
  BIBLE_TEXT_LABEL, downloadBook, fetchBook, isBookDownloaded, removeDownloadedBook, searchBook, type SearchHit,
} from "@/lib/bible-text";
import { saveLastPosition } from "@/lib/reading-link";
import { enqueueReading } from "@/lib/offline-readings";
import { passageToLog } from "@/lib/guided-plans";
import { buildYouVersionContextUrl, getCurrentAppLocale } from "@/lib/youversion-utils";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/ler/$bookId/$chapter")({
  loader: ({ params }) => {
    const book = getBookById(params.bookId.toUpperCase());
    const chapter = Number.parseInt(params.chapter, 10);
    if (!book || !Number.isInteger(chapter) || chapter < 1 || chapter > book.chapters.length) throw notFound();
    return { bookId: book.id, bookName: book.name, chapter, chapterCount: book.chapters.length };
  },
  head: ({ loaderData }) => {
    const t = loaderData ? `${loaderData.bookName} ${loaderData.chapter} — Bible Habit` : "Ler a Bíblia — Bible Habit";
    const d = loaderData ? `Leia ${loaderData.bookName} ${loaderData.chapter} na Almeida 1911.` : "Leia a Bíblia Almeida 1911.";
    return {
      meta: [
        { title: t }, { name: "description", content: d },
        { property: "og:title", content: t }, { property: "og:description", content: d },
        { property: "og:type", content: "article" }, { name: "twitter:card", content: "summary_large_image" },
      ],
    };
  },
  notFoundComponent: () => (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-paper p-6 text-ink">
      <p className="font-serif text-xl">Capítulo não encontrado</p>
      <Button asChild><Link to="/ler">Voltar ao leitor</Link></Button>
    </div>
  ),
  errorComponent: () => (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-paper p-6 text-ink">
      <p className="font-serif text-xl">Não foi possível abrir este capítulo</p>
      <Button asChild><Link to="/">Voltar ao início</Link></Button>
    </div>
  ),
  component: ReaderPage,
});

const FONT_KEY = "bible-habit:reader:font";
const HL = [
  { id: "gold", label: "Amarelo" }, { id: "blue", label: "Azul" }, { id: "green", label: "Verde" }, { id: "rose", label: "Rosa" },
] as const;
type HlId = (typeof HL)[number]["id"];
type Mark = { verse: number; color: string | null; saved: boolean; note: string | null };

function ReaderPage() {
  const { bookId, bookName, chapter, chapterCount } = Route.useLoaderData();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { user } = useAuth();
  const { today, refresh } = useReadingData();
  const [font, setFont] = useState(18);
  const [selected, setSelected] = useState<number | null>(null);
  const [noteOpen, setNoteOpen] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickBook, setPickBook] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [downloaded, setDownloaded] = useState(false);
  const [markedToday, setMarkedToday] = useState(false);

  useEffect(() => {
    try { const f = Number(window.localStorage.getItem(FONT_KEY)); if (f >= 15 && f <= 28) setFont(f); } catch { /* ignora */ }
  }, []);
  useEffect(() => {
    saveLastPosition(bookId, chapter);
    setSelected(null);
    setMarkedToday(false);
    window.scrollTo({ top: 0 });
  }, [bookId, chapter]);
  useEffect(() => { isBookDownloaded(bookId).then(setDownloaded).catch(() => setDownloaded(false)); }, [bookId]);

  const changeFont = (d: number) => setFont((f) => {
    const n = Math.min(28, Math.max(15, f + d));
    try { window.localStorage.setItem(FONT_KEY, String(n)); } catch { /* ignora */ }
    return n;
  });

  const bookQuery = useQuery({ queryKey: ["bible-book", bookId], queryFn: () => fetchBook(bookId), staleTime: Infinity });
  const verses = bookQuery.data?.[chapter - 1] ?? [];

  const marksKey = ["verse-marks", user?.id ?? null, bookId, chapter];
  const marksQuery = useQuery({
    queryKey: marksKey,
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase.from("verse_marks").select("verse, color, saved, note").eq("book_id", bookId).eq("chapter", chapter);
      if (error) throw error;
      return new Map<number, Mark>((data ?? []).map((m) => [m.verse, m]));
    },
  });
  const marks = marksQuery.data ?? new Map<number, Mark>();

  const saveMark = useMutation({
    mutationFn: async ({ verse, patch }: { verse: number; patch: Partial<Omit<Mark, "verse">> }) => {
      if (!user) throw new Error("login");
      const cur = marks.get(verse);
      const next = { color: cur?.color ?? null, saved: cur?.saved ?? false, note: cur?.note ?? null, ...patch };
      if (!next.color && !next.saved && !next.note) {
        const { error } = await supabase.from("verse_marks").delete().eq("book_id", bookId).eq("chapter", chapter).eq("verse", verse);
        if (error) throw error;
        return;
      }
      const { error } = await supabase.from("verse_marks").upsert(
        { user_id: user.id, book_id: bookId, chapter, verse, ...next },
        { onConflict: "user_id,book_id,chapter,verse" },
      );
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: marksKey }),
    onError: (e) => toast.error(e instanceof Error && e.message === "login" ? "Entre para guardar marcas" : "Não foi possível salvar agora."),
  });

  const requireLogin = () => {
    if (user) return true;
    toast.info("Entre para guardar destaques e anotações");
    navigate({ to: "/auth" });
    return false;
  };

  const ref = (v: number) => `${bookName} ${chapter}:${v}`;
  const verseText = (v: number) => verses[v - 1] ?? "";

  const copyVerse = async (v: number) => {
    try { await navigator.clipboard.writeText(`“${verseText(v)}” ${ref(v)} (${BIBLE_TEXT_LABEL})`); toast.success("Versículo copiado"); }
    catch { toast.error("Não foi possível copiar."); }
  };
  const shareVerse = async (v: number) => {
    const text = `“${verseText(v)}” ${ref(v)} (${BIBLE_TEXT_LABEL})`;
    if (navigator.share) { try { await navigator.share({ text }); } catch { /* cancelado */ } return; }
    await copyVerse(v);
  };

  const markRead = async () => {
    if (!user) { toast.info("Entre para registrar sua leitura"); navigate({ to: "/auth" }); return; }
    const item = { ref: crypto.randomUUID(), userId: user.id, bookId, chapter, date: today };
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      enqueueReading(item);
      setMarkedToday(true);
      toast.success("Marcado. Vamos enviar quando a internet voltar.");
      return;
    }
    const { error } = await supabase.rpc("log_reading_once", {
      p_client_ref: item.ref, p_reading_date: today, p_chapters_count: 1,
      p_passages: passageToLog({ bookId, chapter }),
    });
    if (error) {
      if (error.message?.toLowerCase().includes("fetch")) {
        enqueueReading(item); setMarkedToday(true);
        toast.success("Marcado. Vamos enviar quando a internet voltar.");
      } else toast.error("Não foi possível registrar agora.");
      return;
    }
    setMarkedToday(true);
    refresh();
    toast.success(`${bookName} ${chapter} marcado como lido`);
  };

  const toggleDownload = async () => {
    try {
      if (downloaded) { await removeDownloadedBook(bookId); setDownloaded(false); toast.success(`${bookName} removido do aparelho`); }
      else { await downloadBook(bookId); setDownloaded(true); toast.success(`${bookName} disponível sem internet`); }
    } catch { toast.error("Não foi possível baixar agora."); }
  };

  const hits: SearchHit[] = useMemo(
    () => (bookQuery.data && query.trim().length >= 2 ? searchBook(bookId, bookQuery.data, query) : []),
    [bookQuery.data, bookId, query],
  );

  const go = (b: string, c: number) => navigate({ to: "/ler/$bookId/$chapter", params: { bookId: b, chapter: String(c) } });
  const idx = BIBLE_CANON.findIndex((b) => b.id === bookId);
  const prev = chapter > 1 ? { b: bookId, c: chapter - 1 } : idx > 0 ? { b: BIBLE_CANON[idx - 1]!.id, c: BIBLE_CANON[idx - 1]!.chapters.length } : null;
  const next = chapter < chapterCount ? { b: bookId, c: chapter + 1 } : idx < BIBLE_CANON.length - 1 ? { b: BIBLE_CANON[idx + 1]!.id, c: 1 } : null;
  const label = (p: { b: string; c: number }) => `${getBookById(p.b)?.name ?? p.b} ${p.c}`;
  const sel = selected !== null ? marks.get(selected) : undefined;
  const yv = buildYouVersionContextUrl({ appLocale: getCurrentAppLocale(), bookId, chapter });
  const iconBtn = "flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius)] text-ink-muted hover:bg-paper-line/40 hover:text-ink";

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="sticky top-0 z-20 border-b border-paper-line bg-paper/95 backdrop-blur-sm" style={{ paddingTop: "env(safe-area-inset-top)" }}>
        <div className="screen-x mx-auto grid h-14 max-w-3xl grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-1">
          <Link to="/" className={iconBtn} aria-label="Voltar ao início"><ArrowLeft className="h-5 w-5" /></Link>
          <button type="button" onClick={() => { setPickBook(null); setPickerOpen(true); }}
            className="min-w-0 rounded-[var(--radius)] px-2 py-1 text-left font-serif text-[17px] leading-tight hover:bg-paper-line/40 [overflow-wrap:anywhere]" aria-label="Escolher livro e capítulo">
            {bookName} {chapter}
          </button>
          <div className="flex items-center">
            <button type="button" className={iconBtn} onClick={() => setSearchOpen(true)} aria-label="Buscar"><Search className="h-5 w-5" /></button>
            <button type="button" className={cn(iconBtn, downloaded && "text-paper-number")} onClick={toggleDownload}
              aria-label={downloaded ? `Remover ${bookName} do aparelho` : `Baixar ${bookName} para ler sem internet`}>
              {downloaded ? <CloudOff className="h-5 w-5" /> : <CloudDownload className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      <main className="screen-x mx-auto max-w-2xl pb-40 pt-6">
        <h1 className="font-serif text-[32px] leading-tight">{bookName} <span className="text-paper-number">{chapter}</span></h1>
        <div className="mt-1 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
          <p className="font-mono text-xs text-ink-muted">{BIBLE_TEXT_LABEL}</p>
          <div className="flex items-center" role="group" aria-label="Tamanho da letra">
            <button type="button" className={iconBtn} onClick={() => changeFont(-1)} aria-label="Diminuir letra"><Minus className="h-4 w-4" /></button>
            <span className="font-mono text-xs text-ink-muted" aria-live="polite">{font} px</span>
            <button type="button" className={iconBtn} onClick={() => changeFont(1)} aria-label="Aumentar letra"><Plus className="h-4 w-4" /></button>
          </div>
        </div>

        {bookQuery.isLoading && <p className="mt-8 text-ink-muted">Abrindo o capítulo…</p>}
        {bookQuery.isError && (
          <p className="mt-8 text-ink-muted">Não foi possível abrir este livro. Confira a internet ou baixe o livro para ler sem conexão.</p>
        )}

        <div className="mt-6 font-serif leading-[1.75]" style={{ fontSize: font }}>
          {verses.map((t, i) => {
            const v = i + 1; const m = marks.get(v);
            return (
              <span key={v} id={`v${v}`} role="button" tabIndex={0}
                onClick={() => setSelected(selected === v ? null : v)}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSelected(selected === v ? null : v); } }}
                className={cn("cursor-pointer rounded-[2px] decoration-paper-number decoration-2 underline-offset-4", selected === v && "underline")}
                style={m?.color ? { background: `var(--hl-${m.color})` } : undefined}
                aria-label={`Versículo ${v}${m?.saved ? ", salvo" : ""}${m?.note ? ", com anotação" : ""}`}>
                <sup className="mr-1 font-mono text-xs text-paper-number">{v}</sup>{t}
                {m?.saved && <BookmarkCheck className="mx-0.5 inline h-3.5 w-3.5 text-paper-number" aria-hidden="true" />}
                {m?.note && <NotebookPen className="mx-0.5 inline h-3.5 w-3.5 text-paper-number" aria-hidden="true" />}{" "}
              </span>
            );
          })}
        </div>

        {verses.length > 0 && (
          <section className="mt-10 space-y-4 border-t border-paper-line pt-6">
            <Button className="w-full sm:w-auto" onClick={markRead} disabled={markedToday}>
              {markedToday ? <><Check className="mr-2 h-4 w-4" /> Lido hoje</> : `Marcar ${bookName} ${chapter} como lido`}
            </Button>
            <div className="grid grid-cols-2 gap-3">
              {prev ? <Button variant="outline" className="min-w-0 justify-start border-paper-line bg-transparent text-ink" onClick={() => go(prev.b, prev.c)}>
                <ChevronLeft className="mr-1 h-4 w-4 shrink-0" /><span className="truncate">{label(prev)}</span></Button> : <span />}
              {next ? <Button variant="outline" className="min-w-0 justify-end border-paper-line bg-transparent text-ink" onClick={() => go(next.b, next.c)}>
                <span className="truncate">{label(next)}</span><ChevronRight className="ml-1 h-4 w-4 shrink-0" /></Button> : <span />}
            </div>
            <a href={yv} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 text-sm text-ink-muted hover:text-ink">
              <ExternalLink className="h-4 w-4" aria-hidden="true" /> Abrir no YouVersion
            </a>
          </section>
        )}
      </main>

      {selected !== null && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-paper-line bg-paper shadow-page" style={{ paddingBottom: "max(env(safe-area-inset-bottom), 8px)" }}>
          <div className="screen-x mx-auto max-w-2xl space-y-2 pt-3">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2">
              <p className="truncate font-serif">{ref(selected)}</p>
              <button type="button" className={iconBtn} onClick={() => setSelected(null)} aria-label="Fechar"><X className="h-5 w-5" /></button>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {HL.map((h) => (
                <button key={h.id} type="button" aria-label={`Destacar em ${h.label}`} aria-pressed={sel?.color === h.id}
                  onClick={() => requireLogin() && saveMark.mutate({ verse: selected, patch: { color: sel?.color === h.id ? null : (h.id as HlId) } })}
                  className={cn("h-11 w-11 rounded-full border-2", sel?.color === h.id ? "border-ink" : "border-paper-line")}
                  style={{ background: `var(--hl-${h.id})` }} />
              ))}
              <button type="button" className={iconBtn} aria-label={sel?.saved ? "Tirar dos salvos" : "Salvar versículo"} aria-pressed={!!sel?.saved}
                onClick={() => requireLogin() && saveMark.mutate({ verse: selected, patch: { saved: !sel?.saved } })}>
                {sel?.saved ? <BookmarkCheck className="h-5 w-5 text-paper-number" /> : <Bookmark className="h-5 w-5" />}
              </button>
              <button type="button" className={iconBtn} aria-label="Anotar" onClick={() => { if (!requireLogin()) return; setNoteText(sel?.note ?? ""); setNoteOpen(true); }}>
                <NotebookPen className="h-5 w-5" />
              </button>
              <button type="button" className={iconBtn} aria-label="Copiar" onClick={() => copyVerse(selected)}><Copy className="h-5 w-5" /></button>
              <button type="button" className={iconBtn} aria-label="Compartilhar" onClick={() => shareVerse(selected)}><Share2 className="h-5 w-5" /></button>
            </div>
            <p className="pb-1 text-xs text-ink-muted">Destaques, salvos e anotações são só seus.</p>
          </div>
        </div>
      )}

      <Dialog open={noteOpen} onOpenChange={setNoteOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="font-serif">Anotação · {selected !== null ? ref(selected) : ""}</DialogTitle>
            <DialogDescription>Só você vê esta anotação.</DialogDescription>
          </DialogHeader>
          <Textarea value={noteText} onChange={(e) => setNoteText(e.target.value.slice(0, 2000))} rows={5} aria-label="Texto da anotação" />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setNoteOpen(false)}>Cancelar</Button>
            <Button onClick={() => { if (selected !== null) saveMark.mutate({ verse: selected, patch: { note: noteText.trim() || null } }); setNoteOpen(false); }}>Salvar</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={pickerOpen} onOpenChange={setPickerOpen}>
        <DialogContent className="max-h-[85vh] max-w-lg overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-serif">{pickBook ? getBookById(pickBook)?.name : "Escolha o livro"}</DialogTitle>
            <DialogDescription>{pickBook ? "Escolha o capítulo" : "Antigo e Novo Testamento"}</DialogDescription>
          </DialogHeader>
          {pickBook ? (
            <div className="space-y-3">
              <div className="grid grid-cols-[repeat(auto-fill,minmax(44px,1fr))] gap-2">
                {Array.from({ length: getBookById(pickBook)?.chapters.length ?? 0 }, (_, i) => (
                  <Button key={i} variant={pickBook === bookId && i + 1 === chapter ? "default" : "outline"} className="h-11 px-0"
                    onClick={() => { setPickerOpen(false); go(pickBook, i + 1); }}>{i + 1}</Button>
                ))}
              </div>
              <Button variant="ghost" onClick={() => setPickBook(null)}>Voltar aos livros</Button>
            </div>
          ) : (
            (["AT", "NT"] as const).map((t) => (
              <div key={t} className="space-y-1">
                <p className="pt-2 text-sm text-muted-foreground">{t === "AT" ? "Antigo Testamento" : "Novo Testamento"}</p>
                <div className="grid grid-cols-2 gap-x-3 sm:grid-cols-3">
                  {BIBLE_CANON.filter((b) => b.testament === t).map((b) => (
                    <button key={b.id} type="button" onClick={() => setPickBook(b.id)}
                      className={cn("min-h-11 truncate rounded-[var(--radius)] px-2 text-left text-sm hover:bg-accent", b.id === bookId && "text-primary")}>
                      {b.name}
                    </button>
                  ))}
                </div>
              </div>
            ))
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
        <DialogContent className="max-h-[85vh] max-w-lg overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-serif">Buscar em {bookName}</DialogTitle>
            <DialogDescription>Digite pelo menos 2 letras.</DialogDescription>
          </DialogHeader>
          <Input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Ex.: amor" aria-label={`Buscar em ${bookName}`} />
          <p className="text-sm text-muted-foreground" role="status">{query.trim().length >= 2 ? `${hits.length} resultado${hits.length === 1 ? "" : "s"}` : ""}</p>
          <ul className="divide-y divide-border">
            {hits.map((h) => (
              <li key={`${h.chapter}:${h.verse}`}>
                <button type="button" className="w-full py-3 text-left" onClick={() => {
                  setSearchOpen(false); go(h.bookId, h.chapter);
                  window.setTimeout(() => { document.getElementById(`v${h.verse}`)?.scrollIntoView({ block: "center" }); setSelected(h.verse); }, 300);
                }}>
                  <span className="block font-mono text-xs text-muted-foreground">{bookName} {h.chapter}:{h.verse}</span>
                  <span className="line-clamp-2 text-sm">{h.text}</span>
                </button>
              </li>
            ))}
          </ul>
        </DialogContent>
      </Dialog>
    </div>
  );
}

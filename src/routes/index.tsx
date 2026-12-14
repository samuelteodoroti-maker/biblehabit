import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useMemo, useState, useEffect } from "react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { 
  Flame, 
  BookOpenCheck, 
  CalendarDays, 
  Sparkles, 
  Check, 
  ChevronRight, 
  Book, 
  Bell, 
  X, 
  Bookmark,
  ArrowRight,
  TrendingUp,
  Copy,
  Share2
} from "lucide-react";


import { ReadingCalendar } from "@/components/ReadingCalendar";
import { LogReadingModal } from "@/components/LogReadingModal";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { useReadingData } from "@/hooks/useReadingData";
import { useDailyVerse, isValidDailyVerse, getVerseForDate } from "@/hooks/useDailyVerse";
import { VERSE_TRANSLATION_LABEL } from "@/lib/bible-verses";
import { getUpdates } from "@/lib/updates.functions";
import { APP_VERSION } from "@/lib/app-utils";
import { BiblePage, BookBars, ChapterText, LampStreak } from "@/components/BookUI";
import { buildYouVersionContextUrl, getCurrentAppLocale } from "@/lib/youversion-utils";
import { BIBLE_CANON, getBookById } from "@/lib/bible-canon";
import { toDayNumber } from "@/lib/reading-days";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { formatDateBR, formatLogPassages } from "@/lib/reading-format";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Bible Habit — Sua jornada diária na Palavra" },
      { name: "description", content: "Crie constância na Palavra. Registre suas leituras, acompanhe seu progresso e fortaleça sua jornada bíblica todos os dias." },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "pt_BR" },
      { property: "og:site_name", content: "Bible Habit" },
      { property: "og:url", content: "https://biblehabit.lovable.app/" },
      { property: "og:title", content: "Bible Habit — Sua jornada diária na Palavra" },
      { property: "og:description", content: "Crie constância na Palavra. Registre suas leituras, acompanhe seu progresso e fortaleça sua jornada bíblica todos os dias." },
      { property: "og:image", content: "https://biblehabit.lovable.app/bible-habit-og-v2.png" },
      { property: "og:image:secure_url", content: "https://biblehabit.lovable.app/bible-habit-og-v2.png" },
      { property: "og:image:type", content: "image/png" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "Bible Habit — Sua jornada diária na Palavra" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "Bible Habit — Sua jornada diária na Palavra" },
      { name: "twitter:description", content: "Crie constância na Palavra. Registre suas leituras, acompanhe seu progresso e fortaleça sua jornada bíblica todos os dias." },
      { name: "twitter:image", content: "https://biblehabit.lovable.app/bible-habit-og-v2.png" },
      { name: "twitter:image:alt", content: "Bible Habit — Sua jornada diária na Palavra" },
    ],
    links: [{ rel: "canonical", href: "https://biblehabit.lovable.app/" }],
  }),
  loader: async ({ context }) => {
    // If not authenticated, we don't prefetch but we need to return a safe object
    // The AuthGate handles the redirect for protected logic
    return {};
  },
  component: HomePage,
});

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Bom dia";
  if (h < 18) return "Boa tarde";
  return "Boa noite";
}

function isLateInDay(tz?: string | null): boolean {
  try {
    const h = Number(new Intl.DateTimeFormat("en-US", { hour: "numeric", hourCycle: "h23", timeZone: tz || "America/Sao_Paulo" }).format(new Date()));
    return h >= 20;
  } catch {
    return false;
  }
}

function HomePage() {
  const navigate = useNavigate();
  const { user, isAdmin, role } = useAuth();
  const { profile, activePlan, logDates, recentLogs, loading, today, stats, refresh, coverage } = useReadingData();
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const { verse: rawDailyVerse, currentDate: verseDate } = useDailyVerse();
  const dailyVerse = isValidDailyVerse(rawDailyVerse)
    ? rawDailyVerse
    : getVerseForDate(verseDate);
  const canUseVerseActions = isValidDailyVerse(dailyVerse);
  const [modalOpen, setModalOpen] = useState(false);
  const [initialModalDate, setInitialModalDate] = useState(today);
  const [initialPassage, setInitialPassage] = useState<any>(null);

  const [latestUpdate, setLatestUpdate] = useState<any>(null);
  const [showNotice, setShowNotice] = useState(false);

  useEffect(() => {
    const checkUpdates = async () => {
      try {
        const res = await getUpdates({ data: { limit: 1 } });
        if (res?.updates && res.updates.length > 0) {
          const update = res.updates[0];
          const lastSeen = localStorage.getItem("bh_last_update_seen");
          if (lastSeen !== update.version) {
            setLatestUpdate(update);
            setShowNotice(true);
          }
        }
      } catch (e) {
        console.error("Update check failed", e);
      }
    };
    checkUpdates();
  }, []);

  const dismissNotice = () => {
    if (latestUpdate) {
      localStorage.setItem("bh_last_update_seen", latestUpdate.version);
    }
    setShowNotice(false);
  };

  const registeredToday = logDates.has(today);
  const [currentYear, currentMonth] = useMemo(() => {
    const [y, m] = today.split("-").map(Number);
    return [y, (m ?? 1) - 1];
  }, [today]);

  const displayName =
    profile?.name?.split(" ")[0] ??
    (user?.email ? user.email.split("@")[0] : "amigo");
  const streak = stats.current_streak;
  const total = profile?.total_chapters_read ?? 0;

  const openRegister = (date?: string, passage?: any) => {
    if (!user) {
      toast.info("Entre para registrar sua leitura");
      navigate({ to: "/auth" });
      return;
    }
    const targetDateStr = date || today;

    // Comparação de datas civis no fuso do usuário (nunca com o relógio do navegador).
    if (toDayNumber(targetDateStr) > toDayNumber(today)) {
      toast.error("Não é possível registrar leituras em datas futuras.");
      return;
    }

    setInitialModalDate(targetDateStr);
    setInitialPassage(passage || null);
    setModalOpen(true);
  };

  const selectedDayLogs = useMemo(
    () => (selectedDate ? recentLogs.filter((l) => l.reading_date === selectedDate) : []),
    [selectedDate, recentLogs],
  );

  // Clique no calendário: se houver leituras no dia, mostra o detalhe; senão abre o registro.
  const handleDateClick = (date: string) => {
    const hasLogs = logDates.has(date);
    if (hasLogs) {
      setSelectedDate(date);
      return;
    }
    openRegister(date);
  };


  const youVersionUrl = buildYouVersionContextUrl({
    appLocale: getCurrentAppLocale(profile?.name ? "pt-BR" : null),
    bookId: dailyVerse.bookId,
    chapter: dailyVerse.chapter,
  });
  const markVerseRead = () => {
    if (!user) {
      toast.info("Entre para registrar sua leitura");
      navigate({ to: "/auth" });
      return;
    }
    setInitialModalDate(today);
    setInitialPassage({
      bookId: dailyVerse.bookId,
      chapter: dailyVerse.chapter,
      startVerse: dailyVerse.verse,
      endVerse: dailyVerse.verse,
    });
    setModalOpen(true);
  };
  const currentBookId = recentLogs[0]?.reading_passages?.[0]?.book_id ?? null;
  const planMeta = activePlan && activePlan.total_days > 0
    ? `dia ${Math.min(activePlan.completed_days + 1, activePlan.total_days)} de ${activePlan.total_days}`
    : undefined;

  return (
    <AppShell>
      {showNotice && latestUpdate && (
        <div className="mb-8 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-b border-border pb-4">
          <Link to="/updates/$slug" params={{ slug: latestUpdate.slug }} onClick={dismissNotice} className="flex min-h-11 min-w-0 items-center gap-3">
            <Bell className="h-5 w-5 shrink-0 text-link" aria-hidden="true" />
            <span className="min-w-0">
              <span className="block truncate text-[15px] text-foreground">{latestUpdate.title}</span>
              <span className="block font-mono text-xs text-muted-foreground">versão {latestUpdate.version}</span>
            </span>
          </Link>
          <button onClick={dismissNotice} className="flex h-11 w-11 items-center justify-center rounded-[var(--radius)] text-muted-foreground hover:text-foreground" aria-label="Fechar aviso">
            <X className="h-5 w-5" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 desk:grid-cols-[minmax(0,1fr)_300px] desk:gap-10">
        <div className="min-w-0 space-y-8 desk:col-span-2 desk:grid desk:grid-cols-[minmax(0,1fr)_auto] desk:items-end desk:space-y-0">
          <div className="min-w-0">
            {loading ? (
              <Skeleton className="h-9 w-56" />
            ) : (
              <h1 className="font-serif text-[28px] leading-tight desk:text-[34px]">{`${greeting()}, ${displayName}`}</h1>
            )}
            <p className="mt-1 text-[15px] text-muted-foreground">
              {registeredToday ? "Você já leu hoje. Continue firme." : streak > 0 && isLateInDay((profile as { timezone?: string | null } | null)?.timezone) ? "Faltam poucas horas para o fim do dia." : "Sua leitura de hoje está aberta."}
            </p>
          </div>
          {user && <LampStreak days={streak} label className="hidden text-lg desk:inline-flex" />}
        </div>

        <div className="min-w-0 space-y-8">
          <BiblePage
            title={activePlan ? activePlan.title : dailyVerse.book}
            meta={planMeta ?? "versículo do dia"}
            footer={
              <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 desk:flex">
                <Button asChild className="h-12 rounded-[var(--radius)] px-6 text-[15px] font-semibold">
                  <a href={youVersionUrl} target="_blank" rel="noopener noreferrer" aria-label={`Ler ${dailyVerse.book} ${dailyVerse.chapter} na YouVersion`}>
                    <span className="truncate">Ler {dailyVerse.book} {dailyVerse.chapter}</span>
                  </a>
                </Button>
                <Button
                  variant="outline"
                  className="h-12 rounded-[var(--radius)] border-paper-line bg-transparent px-5 text-[15px] font-semibold text-paper-number hover:bg-paper-line/40 hover:text-paper-number"
                  disabled={!canUseVerseActions || loading}
                  onClick={markVerseRead}
                >
                  Já li
                </Button>
              </div>
            }
          >
            <ChapterText chapter={dailyVerse.chapter} verse={dailyVerse.verse} text={dailyVerse.text} />
            <p className="clear-both pt-3 font-mono text-xs text-ink-muted">
              {dailyVerse.reference} · {VERSE_TRANSLATION_LABEL}
            </p>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm">
              {activePlan ? (
                <Link to="/progress" className="inline-flex min-h-11 items-center font-medium text-paper-number">Ver plano</Link>
              ) : (
                <Link to="/progress" className="inline-flex min-h-11 items-center font-medium text-paper-number">Criar plano</Link>
              )}
              <button type="button" onClick={() => openRegister(today)} disabled={loading} className="inline-flex min-h-11 items-center font-medium text-paper-number">
                Registrar outra leitura
              </button>
              <a href="https://www.bible.com/pt/bible" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-medium text-paper-number">
                Abrir a Bíblia
              </a>
            </div>
          </BiblePage>

          <BookBars byBook={coverage?.byBook} currentBookId={currentBookId} className="hidden desk:block" />
        </div>

        <div className="min-w-0 space-y-8">
          <ReadingCalendar
            today={today}
            readDates={logDates}
            loading={loading}
            onDateClick={handleDateClick}
            aside={<>recorde <span className="font-semibold text-gold-text">{stats.longest_streak}</span></>}
          />
          <BookBars byBook={coverage?.byBook} currentBookId={currentBookId} className="desk:hidden" />

          {role && ["super_admin", "admin", "support", "analyst"].includes(role) && (
            <Link to="/admin" className="inline-flex min-h-11 items-center font-mono text-xs text-muted-foreground hover:text-link">
              Painel administrativo · v{APP_VERSION}
            </Link>
          )}
        </div>
      </div>

      {user && (
        <LogReadingModal
          open={modalOpen}
          onOpenChange={(v) => {
            setModalOpen(v);
            if (!v) setInitialPassage(null);
          }}
          userId={user.id}
          today={today}
          initialDate={initialModalDate}
          initialPassage={initialPassage}
          onSaved={refresh}
        />
      )}

      <Dialog open={!!selectedDate} onOpenChange={(v) => !v && setSelectedDate(null)}>
        <DialogContent className="max-w-md rounded-[var(--radius)] border-border bg-card">
          <DialogHeader>
            <DialogTitle className="font-serif text-xl font-normal">
              Leituras de {formatDateBR(selectedDate)}
            </DialogTitle>
            <DialogDescription>
              {selectedDayLogs.length} {selectedDayLogs.length === 1 ? "registro" : "registros"} nesta data
            </DialogDescription>
          </DialogHeader>

          <div className="max-h-[50vh] space-y-3 overflow-y-auto">
            {selectedDayLogs.length === 0 ? (
              <p className="py-4 text-center text-sm text-muted-foreground">
                Nenhuma leitura registrada nesta data.
              </p>
            ) : (
              selectedDayLogs.map((log) => (
                <div key={log.id} className="border-b border-border py-3 last:border-b-0">
                  <p className="text-[15px] font-semibold">
                    {formatLogPassages(log.reading_passages)}
                  </p>
                  <p className="mt-1 font-mono text-xs text-muted-foreground">
                    {log.chapters_count} {log.chapters_count === 1 ? "capítulo" : "capítulos"}
                  </p>
                  {log.notes && (
                    <p className="mt-2 text-[13px] text-muted-foreground">"{log.notes}"</p>
                  )}
                </div>
              ))
            )}
          </div>

          <Button
            variant="outline"
            className="h-12 w-full rounded-[var(--radius)] text-[15px] font-semibold"
            onClick={() => {
              const date = selectedDate;
              setSelectedDate(null);
              if (date) openRegister(date);
            }}
          >
            Registrar outra leitura nesta data
          </Button>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}

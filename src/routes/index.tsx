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
import { BibleCard, BibleReference } from "@/components/BibleUI";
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
  const { profile, activePlan, logDates, recentLogs, loading, today, stats, refresh } = useReadingData();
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


  return (
    <AppShell>
      {/* Update Notice Banner */}
      {showNotice && latestUpdate && (
        <div className="mb-10 overflow-hidden rounded-[2rem] border border-primary/20 bg-primary/5 p-5 md:p-6 backdrop-blur-xl animate-in fade-in slide-in-from-top-6 duration-700 max-w-full shadow-lg shadow-primary/5">
           <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/20 text-primary">
                  <Bell className="h-5 w-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-primary">Novidade v{latestUpdate.version}</span>
                    <Badge variant="secondary" className="h-4 bg-primary/20 text-[8px] font-bold text-primary px-1.5">Recente</Badge>
                  </div>
                  <h3 className="font-serif-title text-base font-bold text-foreground line-clamp-1">{latestUpdate.title}</h3>
                </div>
              </div>
              <button 
                onClick={dismissNotice}
                className="rounded-full p-1 text-muted-foreground hover:bg-primary/10 hover:text-foreground transition-colors"
                aria-label="Fechar aviso"
              >
                <X className="h-4 w-4" />
              </button>
           </div>
           <div className="mt-3 flex items-center justify-between pl-[3.25rem]">
              <p className="hidden text-xs text-muted-foreground md:line-clamp-1 flex-1 mr-4">{latestUpdate.summary}</p>
              <Link to="/updates/$slug" params={{ slug: latestUpdate.slug }} onClick={dismissNotice}>
                <Button size="sm" variant="ghost" className="h-8 rounded-lg text-xs font-bold text-primary hover:bg-primary/10">
                  Saber mais <ArrowRight className="ml-1.5 h-3 w-3" />
                </Button>
              </Link>
           </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* Left Column: Main Progress & Action */}
        <div className="space-y-6 lg:col-span-7 xl:col-span-8">
          
          {/* Greeting Header */}
          <div className="flex items-baseline justify-between">
            <div>
              {loading ? (
                <div className="space-y-2">
                  <Skeleton className="h-3 w-32" />
                  <Skeleton className="h-8 w-64" />
                </div>
              ) : (
                <>
                  <p className="font-sans text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                    {`${greeting()}, ${displayName}`}
                  </p>
                  <h1 className="mt-1 font-serif-title text-clamp-2xl font-bold tracking-tight">
                    Sua jornada diária
                  </h1>
                </>
              )}
            </div>
          </div>

          {/* Main Streak Card */}
          <BibleCard 
            variant="editorial"
            icon={Flame}
            title="Constância na Palavra"
            subtitle="Ofensiva Diária"
            action={
              <Badge variant="secondary" className="bg-biblical-gold/10 text-biblical-gold font-bold text-[10px] tracking-widest px-3 py-1 border-biblical-gold/20 rounded-full">
                Recorde: {stats.longest_streak}
              </Badge>
            }
          >
            <div className="flex flex-col items-center py-6 md:flex-row md:justify-around md:py-10 gap-8">
              <div className="text-center md:text-left">
                <div className="flex items-baseline justify-center gap-2.5 md:justify-start">
                  <span className="stat-number font-display font-bold leading-none tracking-tighter text-foreground">
                    {streak}
                  </span>
                  <span className="font-serif-title text-2xl font-bold italic text-muted-foreground/60">
                    {streak === 1 ? "dia" : "dias"}
                  </span>
                </div>
                <p className="mt-5 text-base leading-relaxed text-muted-foreground max-w-[320px]">
                  {registeredToday
                    ? "Você já alimentou seu espírito hoje. Continue firme na caminhada!"
                    : streak === 0
                      ? "Acenda sua chama hoje com a primeira leitura do dia."
                      : "Mantenha sua jornada ativa com a leitura de hoje."}
                </p>
              </div>

              <div className="mt-8 flex w-full flex-col gap-3 md:mt-0 md:w-auto">
                <Button
                  size="lg"
                  className={`h-16 md:h-20 w-full gap-4 rounded-3xl text-lg font-bold transition-all duration-300 px-8 md:w-auto hover:scale-[1.02] active:scale-[0.98] ${
                    registeredToday
                      ? "bg-success/15 text-success hover:bg-success/20 border border-success/20 shadow-lg shadow-success/10"
                      : "gradient-primary text-primary-foreground shadow-glow hover:brightness-110 shadow-xl"
                  }`}
                  disabled={loading}
                  onClick={() => openRegister(today)}
                >
                  {registeredToday ? (
                    <Check className="h-6 w-6" />
                  ) : (
                    <BookOpenCheck className="h-6 w-6" />
                  )}
                  {registeredToday
                    ? "Leitura Concluída"
                    : "Começar Leitura"}
                </Button>
                {!registeredToday && (
                  <p className="text-center text-[10px] font-bold uppercase tracking-widest text-muted-foreground md:text-left">
                    {streak > 0 && isLateInDay((profile as { timezone?: string | null } | null)?.timezone) ? "Faltam poucas horas para o fim do dia" : "Uma jornada de mil milhas começa agora"}
                  </p>
                )}
              </div>
            </div>
          </BibleCard>

          {/* Daily Verse Card (Palavra para hoje) */}
          <BibleCard
            variant="glass"
            icon={Sparkles}
            title="Palavra para hoje"
            subtitle="Versículo do dia"
            className="border-primary/10 bg-primary/5 backdrop-blur-md"
          >
            <div className="py-2">
              <blockquote className="font-serif-title text-xl md:text-2xl font-medium leading-relaxed italic text-foreground/90">
                "{dailyVerse.text}"
              </blockquote>
              <div className="mt-5 flex items-center justify-between">
                <cite className="not-italic">
                  <BibleReference book={dailyVerse.book} reference={`${dailyVerse.chapter}:${dailyVerse.verse}`} />
                  <span className="ml-2 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{VERSE_TRANSLATION_LABEL}</span>
                </cite>
                <div className="flex gap-2">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 rounded-full text-primary hover:bg-primary/10"
                    onClick={() => {
                      navigator.clipboard.writeText(`"${dailyVerse.text}" - ${dailyVerse.reference}`);
                      toast.success("Versículo copiado!");
                    }}
                    title="Copiar versículo"
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="h-8 w-8 rounded-full text-primary hover:bg-primary/10"
                    onClick={() => {
                      const shareText = `"${dailyVerse.text}" - ${dailyVerse.reference}\nLeia mais no Bible Habit!`;
                      if (navigator.share) {
                        navigator.share({
                          title: 'Versículo do Dia - Bible Habit',
                          text: shareText,
                          url: window.location.origin
                        }).catch(() => {});
                      } else {
                        navigator.clipboard.writeText(shareText);
                        toast.success("Link para compartilhar copiado!");
                      }
                    }}
                    title="Compartilhar"
                  >
                    <Share2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button 
                  variant="outline" 
                  size="sm" 
                  asChild
                  className="rounded-xl text-xs font-bold border-primary/20 hover:bg-primary/5 cursor-pointer"
                >
                  <a
                    href={buildYouVersionContextUrl({
                      appLocale: getCurrentAppLocale(profile?.name ? "pt-BR" : null), // Fallback to pt-BR if profile or local settings fail
                      bookId: dailyVerse.bookId,
                      chapter: dailyVerse.chapter
                    })}
                    target="_blank" 
                    rel="noopener noreferrer"
                    aria-label={`Ler o contexto de ${dailyVerse.reference} na YouVersion`}
                  >
                    Ver o contexto
                  </a>
                </Button>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  disabled={!canUseVerseActions}
                  className="rounded-xl text-xs font-bold text-primary hover:bg-primary/5"
                  onClick={() => {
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
                      endVerse: dailyVerse.verse
                    });
                    setModalOpen(true);
                  }}
                >
                  Registrar como lido
                </Button>
              </div>
            </div>
          </BibleCard>

          {/* Bible YouVersion Button */}
          <BibleCard
            variant="default"
            className="border-primary/20 bg-card/80 p-0 overflow-hidden"
          >
            <a 
              href="https://www.bible.com/pt/bible" 
              target="_blank" 
              rel="noopener noreferrer"
              aria-label="Abrir a Bíblia no YouVersion"
              className="flex items-center justify-between p-5 md:p-6 transition-colors hover:bg-primary/5 active:bg-primary/10"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <Book className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-serif-title text-base font-bold text-foreground">Abrir Bíblia no YouVersion</h3>
                  <p className="text-xs text-muted-foreground">Continue sua leitura oficial</p>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </a>
          </BibleCard>

          {/* Main Streak Card */}

          {/* Reading Suggestion (Editorial Style) */}
          {!loading && activePlan && !registeredToday && (
            <BibleCard variant="gold" className="relative overflow-hidden">
               <div className="absolute top-0 right-0 p-3 opacity-10">
                 <Sparkles className="h-20 w-20 text-biblical-gold" />
               </div>
               <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-biblical-gold/15 text-biblical-gold">
                    <Book className="h-6 w-6" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-serif-title text-sm font-bold uppercase tracking-widest text-biblical-gold">Leitura sugerida</h3>
                    <div className="mt-1 flex flex-wrap items-baseline gap-2">
                       <span className="font-serif-title text-lg font-bold">Baseado no seu plano atual</span>
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground/80 line-clamp-1">Parte da sua jornada: <span className="font-semibold text-foreground">{activePlan.title}</span></p>
                    <div className="mt-4 flex items-center justify-between">
                       <div className="h-1.5 w-32 rounded-full bg-biblical-gold/10 overflow-hidden">
                          <div className="h-full bg-biblical-gold transition-all duration-1000" style={{ width: `${(activePlan.completed_days / activePlan.total_days) * 100}%` }} />
                       </div>
                       <Button variant="ghost" size="sm" onClick={() => openRegister(today)} className="h-8 text-xs font-bold text-biblical-gold hover:bg-biblical-gold/10 px-0">
                          Registrar Leitura <ChevronRight className="h-4 w-4 ml-1" />
                       </Button>
                    </div>
                  </div>
               </div>
            </BibleCard>
          )}

          {/* Large Calendar (Tablet/Desktop priority) */}
          <div className="hidden lg:block">
            <BibleCard title="Diário de Leitura" icon={CalendarDays} subtitle="Histórico Mensal">
              <ReadingCalendar
                today={today}
                readDates={logDates}
                loading={loading}
                onDateClick={handleDateClick}
              />
            </BibleCard>
          </div>
        </div>

        {/* Right Column: Stats & Secondary Calendar */}
        <div className="space-y-6 lg:col-span-5 xl:col-span-4">
          
          {/* Quick Stats Grid */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            <BibleCard
              title="Capítulos"
              icon={BookOpenCheck}
              titleClassName="text-[20px] leading-[1.15] whitespace-nowrap break-normal [overflow-wrap:normal] [text-wrap:nowrap] md:text-lg md:leading-tight"
              headerGapClassName="gap-2.5 md:gap-3.5"
              className="min-w-0 px-4 py-4 md:px-5 md:py-5 min-h-[130px]"
            >
               <div className="flex flex-wrap items-baseline gap-1">
                 <span className="font-display text-3xl font-bold">{total}</span>
                 <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Total</span>
               </div>
            </BibleCard>
            <BibleCard
              title="Dias lidos"
              icon={TrendingUp}
              titleClassName="text-[20px] leading-[1.15] whitespace-nowrap break-normal [overflow-wrap:normal] [text-wrap:nowrap] md:text-lg md:leading-tight"
              headerGapClassName="gap-2.5 md:gap-3.5"
              className="min-w-0 px-4 py-4 md:px-5 md:py-5 min-h-[130px]"
            >
               <div className="flex flex-wrap items-baseline gap-1">
                 <span className="font-display text-3xl font-bold">{stats.total_read_days}</span>
                 <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Dias</span>
               </div>
            </BibleCard>
          </div>

          {/* Active Journey Card */}
          <BibleCard title="Jornada Atual" icon={Bookmark} variant="editorial" className="overflow-visible">
             {activePlan ? (
               <div className="space-y-4">
                  <div>
                    <h4 className="font-serif-title text-base font-bold leading-tight">{activePlan.title}</h4>
                    <p className="mt-1 text-xs text-muted-foreground line-clamp-1">{activePlan.description || "Sem descrição"}</p>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-[10px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
                      <span>Progresso da Jornada</span>
                      <span>{Math.round((activePlan.completed_days / activePlan.total_days) * 100)}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-primary-soft">
                      <div className="h-full gradient-primary transition-all duration-1000" style={{ width: `${(activePlan.completed_days / activePlan.total_days) * 100}%` }} />
                    </div>
                    <p className="text-[10px] font-medium text-muted-foreground italic">
                      {activePlan.completed_days} de {activePlan.total_days} dias concluídos
                    </p>
                  </div>
                  <Link to="/progress">
                    <Button variant="outline" size="sm" className="w-full h-9 rounded-xl border-border/60 text-xs font-semibold">
                      Ver detalhes do plano
                    </Button>
                  </Link>
               </div>
             ) : (
               <div className="py-2 text-center">
                 <p className="text-sm text-muted-foreground mb-4 italic">Você ainda não iniciou uma jornada de leitura personalizada.</p>
                 <Link to="/progress">
                   <Button variant="secondary" className="h-9 w-full rounded-xl text-xs font-semibold">
                     Criar Novo Plano
                   </Button>
                 </Link>
               </div>
             )}
          </BibleCard>

          {/* Mobile Calendar (Hidden on desktop as it has a larger one) */}
          <div className="lg:hidden">
            <BibleCard title="Diário de Leitura" icon={CalendarDays} subtitle="Histórico Mensal">
              <ReadingCalendar
                today={today}
                readDates={logDates}
                loading={loading}
                onDateClick={handleDateClick}
              />
            </BibleCard>
          </div>

          {/* Version / Admin link */}
          {role && ['super_admin', 'admin', 'support', 'analyst'].includes(role) && (
            <div className="flex justify-center pt-2">
              <Link to="/admin">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground/40 hover:text-primary transition-colors cursor-pointer">
                  Bible Habit Admin v{APP_VERSION}
                </span>
              </Link>
            </div>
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
        <DialogContent className="max-w-md rounded-[2rem] border-border/60 bg-card/95 backdrop-blur-xl">
          <DialogHeader>
            <DialogTitle className="font-display text-lg">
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
                <div key={log.id} className="rounded-2xl border border-border/50 bg-background/40 p-4">
                  <p className="font-display text-sm font-bold">
                    {formatLogPassages(log.reading_passages)}
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">
                    {log.chapters_count} {log.chapters_count === 1 ? "capítulo" : "capítulos"}
                  </p>
                  {log.notes && (
                    <p className="mt-2 text-[11px] italic text-muted-foreground">"{log.notes}"</p>
                  )}
                </div>
              ))
            )}
          </div>

          <Button
            variant="outline"
            className="h-11 w-full rounded-xl text-sm font-semibold"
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

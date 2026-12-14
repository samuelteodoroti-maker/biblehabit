import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { LogReadingModal } from "@/components/LogReadingModal";
import { GuidedPlanPanel } from "@/components/GuidedPlanPanel";
import { liturgicalPlan } from "@/lib/guided-plans";
import { useReadingData } from "@/hooks/useReadingData";
import { buildYouVersionContextUrl, getCurrentAppLocale } from "@/lib/youversion-utils";
import {
  SEASON_INFO, colorOf, formatPassage, fromIso, liturgicalYearOf, liturgicalYearSegments, nextImportantDate,
  readingFor, seasonOf, toIso, weekLabel, type LiturgicalColor, type Segment,
} from "@/lib/liturgical";

export const Route = createFileRoute("/ano-liturgico")({
  head: () => ({
    meta: [
      { title: "Ano litúrgico — Bible Habit" },
      { name: "description", content: "Acompanhe os tempos do ano litúrgico e a leitura bíblica de cada dia." },
      { property: "og:title", content: "Ano litúrgico — Bible Habit" },
      { property: "og:url", content: "https://biblehabit.lovable.app/ano-liturgico" },
    ],
    links: [{ rel: "canonical", href: "https://biblehabit.lovable.app/ano-liturgico" }],
  }),
  component: LiturgicalPage,
});

const colorVar = (c: LiturgicalColor) => `var(--lit-${c})`;
const fmt = (n: number, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" }) =>
  new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC", ...opts }).format(new Date(n * 86_400_000));

function Ring({ segs, today }: { segs: Segment[]; today: number }) {
  const start = segs[0].start, total = segs[segs.length - 1].end - start + 1;
  const R = 92, C = 2 * Math.PI * R;
  const angle = ((today - start + 0.5) / total) * 2 * Math.PI - Math.PI / 2;
  return (
    <svg viewBox="0 0 220 220" className="h-full w-full -rotate-0" aria-hidden="true">
      {segs.map((s) => {
        const len = ((s.end - s.start + 1) / total) * C;
        const off = ((s.start - start) / total) * C;
        const c = SEASON_INFO[s.season].color;
        return (
          <circle key={s.start} cx="110" cy="110" r={R} fill="none" stroke={colorVar(c)} strokeWidth="16"
            strokeDasharray={`${Math.max(len - 1.5, 0.5)} ${C}`} strokeDashoffset={-off} transform="rotate(-90 110 110)" />
        );
      })}
      {segs.filter((s) => SEASON_INFO[s.season].color === "white").map((s) => {
        const len = ((s.end - s.start + 1) / total) * C, off = ((s.start - start) / total) * C;
        return [R - 8, R + 8].map((r) => (
          <circle key={`${s.start}-${r}`} cx="110" cy="110" r={r} fill="none" stroke="var(--lit-white-stroke)" strokeWidth="1"
            strokeDasharray={`${(len * r) / R - 1.5} ${2 * Math.PI * r}`} strokeDashoffset={(-off * r) / R} transform="rotate(-90 110 110)" />
        ));
      })}
      <circle cx={110 + R * Math.cos(angle)} cy={110 + R * Math.sin(angle)} r="11" className="fill-background stroke-foreground" strokeWidth="3" />
    </svg>
  );
}

function LiturgicalPage() {
  const { user, today, timezone } = useReadingData();
  const todayN = fromIso(today);
  const ly = liturgicalYearOf(todayN);
  const segs = useMemo(() => liturgicalYearSegments(ly), [ly]);
  const current = seasonOf(todayN);
  const reading = readingFor(todayN);
  const next = nextImportantDate(todayN);
  const [open, setOpen] = useState<Segment | null>(null);
  const [logOpen, setLogOpen] = useState(false);
  const yvUrl = buildYouVersionContextUrl({ appLocale: getCurrentAppLocale(), bookId: reading.bookId, chapter: reading.chapter });
  void timezone;

  return (
    <AppShell>
      <div className="mx-auto max-w-3xl space-y-8 pb-10 pt-4">
        <header>
          <h1 className="font-serif text-[28px] leading-tight">Ano litúrgico</h1>
          <p className="mt-1 text-sm text-muted-foreground">{fmt(segs[0].start, { day: "numeric", month: "long", year: "numeric" })} a {fmt(segs[segs.length - 1].end, { day: "numeric", month: "long", year: "numeric" })}</p>
        </header>

        <section className="relative mx-auto aspect-square w-full max-w-[300px]">
          <Ring segs={segs} today={todayN} />
          <div className="absolute inset-[22%] flex flex-col items-center justify-center text-center">
            <p className="font-serif text-lg leading-tight">{weekLabel(todayN)}</p>
            <p className="mt-2 text-xs text-muted-foreground">Próxima data</p>
            <p className="text-sm font-medium">{next.label}</p>
            <p className="font-mono text-xs text-muted-foreground">{fmt(next.day, { day: "numeric", month: "long" })}</p>
          </div>
        </section>

        <section className="space-y-3 rounded-[var(--radius)] border border-border bg-card p-5">
          <p className="text-xs text-muted-foreground">Leitura de hoje · {SEASON_INFO[current.season].name}</p>
          <p className="font-serif text-2xl">{formatPassage(reading)}</p>
          <div className="flex flex-wrap gap-3">
            <Button asChild><Link to="/ler/$bookId/$chapter" params={{ bookId: reading.bookId, chapter: String(reading.chapter) }}>Abrir a leitura</Link></Button>
            {user ? <Button variant="outline" onClick={() => setLogOpen(true)}>Registrar como lido</Button>
              : <Button variant="outline" asChild><Link to="/auth">Entre para registrar</Link></Button>}
          </div>
          <a href={yvUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-sm text-muted-foreground hover:text-foreground">Abrir no YouVersion</a>
        </section>

        <section className="space-y-4">
          <h2 className="font-serif text-[22px]">Seguir o ano litúrgico</h2>
          <p className="text-sm text-muted-foreground">Comece um tempo ou o ano inteiro. Cada leitura marcada entra no seu registro e conta na ofensiva.</p>
          <div className="space-y-3 border-t border-border pt-4">
            <h3 className="font-medium">{SEASON_INFO[current.season].name} {ly}</h3>
            <GuidedPlanPanel def={liturgicalPlan(ly, current.season)} userId={user?.id} today={today} />
          </div>
          <div className="space-y-3 border-t border-border pt-4">
            <h3 className="font-medium">Ano completo {ly}–{ly + 1}</h3>
            <GuidedPlanPanel def={liturgicalPlan(ly, "year")} userId={user?.id} today={today} />
          </div>
        </section>

        <section>
          <h2 className="mb-3 font-serif text-[22px]">Tempos do ano</h2>
          <ul className="divide-y divide-border rounded-[var(--radius)] border border-border bg-card">
            {segs.map((s) => {
              const info = SEASON_INFO[s.season];
              return (
                <li key={s.start}>
                  <button type="button" onClick={() => setOpen(s)} className="grid min-h-14 w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 text-left">
                    <span className="h-8 w-2.5 rounded-sm border" style={{ background: colorVar(info.color), borderColor: info.color === "white" ? "var(--lit-white-stroke)" : "transparent" }} aria-hidden="true" />
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{info.name}{s === current ? " · agora" : ""}</span>
                      <span className="block font-mono text-xs text-muted-foreground">{fmt(s.start)} – {fmt(s.end)}</span>
                    </span>
                    <span className="font-mono text-xs text-muted-foreground">{s.end - s.start + 1} dias</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <p className="text-center text-xs text-muted-foreground">Datas, cores e costumes podem variar entre as igrejas.</p>
        <p className="text-center text-xs text-muted-foreground">Seguir o ano litúrgico é um apoio à leitura, não uma obrigação.</p>
      </div>

      <Dialog open={!!open} onOpenChange={(v) => !v && setOpen(null)}>
        <DialogContent className="max-h-[85vh] max-w-md overflow-y-auto rounded-[var(--radius)] border-border bg-card">
          {open && (
            <>
              <DialogHeader>
                <DialogTitle className="font-serif">{SEASON_INFO[open.season].name}</DialogTitle>
                <DialogDescription>{fmt(open.start, { day: "numeric", month: "long", year: "numeric" })} a {fmt(open.end, { day: "numeric", month: "long", year: "numeric" })}</DialogDescription>
              </DialogHeader>
              <p className="text-sm">{SEASON_INFO[open.season].description}</p>
              <GuidedPlanPanel def={liturgicalPlan(ly, open.season)} userId={user?.id} today={today} />
              <ol className="space-y-1 text-sm">
                {Array.from({ length: open.end - open.start + 1 }, (_, i) => open.start + i).map((d) => (
                  <li key={d} className="grid grid-cols-[4.5rem_minmax(0,1fr)] gap-2">
                    <span className="font-mono text-xs text-muted-foreground" style={{ color: colorOf(d) === "red" ? colorVar("red") : undefined }}>{fmt(d)}</span>
                    <span className="truncate">{formatPassage(readingFor(d))}{toIso(d).slice(5) === "10-31" ? " · Dia da Reforma" : ""}</span>
                  </li>
                ))}
              </ol>
            </>
          )}
        </DialogContent>
      </Dialog>

      {user && (
        <LogReadingModal open={logOpen} onOpenChange={setLogOpen} userId={user.id} today={today} initialDate={toIso(todayN)}
          initialPassage={{ bookId: reading.bookId, chapter: reading.chapter, startVerse: reading.startVerse, endVerse: reading.endVerse }} />
      )}
    </AppShell>
  );
}

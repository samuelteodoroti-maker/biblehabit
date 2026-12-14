import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useGuidedPlans } from "@/hooks/useGuidedPlans";
import { guidedProgress, pastUnread, type GuidedDay, type GuidedPlanDef } from "@/lib/guided-plans";
import { formatPassage } from "@/lib/liturgical";
import { cn } from "@/lib/utils";

const fmtDate = (iso: string) =>
  new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC", day: "numeric", month: "short" }).format(new Date(`${iso}T12:00:00Z`));

function DayRow({ day, index, done, onMark, busy }: { day: GuidedDay; index: number; done: boolean; onMark?: () => void; busy?: boolean }) {
  return (
    <li className="grid min-h-11 grid-cols-[4.5rem_minmax(0,1fr)_auto] items-center gap-2 py-1 text-sm">
      <span className="font-mono text-xs text-muted-foreground">{day.date ? fmtDate(day.date) : `Dia ${index + 1}`}</span>
      <Link to="/ler/$bookId/$chapter" params={{ bookId: day.passage.bookId, chapter: String(day.passage.chapter) }} className="min-w-0 hover:text-primary">
        <span className={cn("block truncate", done && "text-muted-foreground line-through decoration-1")}>{formatPassage(day.passage)}</span>
        {day.label && <span className="block truncate text-xs text-muted-foreground">{day.label}</span>}
      </Link>
      {done ? (
        <span className="flex h-11 w-11 items-center justify-center text-primary" aria-label="Lido"><Check className="h-5 w-5" /></span>
      ) : onMark ? (
        <Button size="sm" variant="ghost" className="h-11" disabled={busy} onClick={onMark}>Marcar</Button>
      ) : (
        <span className="h-11 w-11" />
      )}
    </li>
  );
}

/** Começar, marcar cada dia, ver o andamento e concluir um plano guiado. */
export function GuidedPlanPanel({ def, userId, today, showAllDays = true }: {
  def: GuidedPlanDef; userId: string | null | undefined; today: string; showAllDays?: boolean;
}) {
  const { find, start, completeDay, restart, loading } = useGuidedPlans(userId);
  const [confirmRestart, setConfirmRestart] = useState(false);
  const row = find(def);
  const done = row?.doneKeys ?? new Set<string>();
  const prog = guidedProgress(def, done);
  const isDated = def.days.some((d) => d.date);
  const todayDay = isDated ? def.days.find((d) => d.date === today) ?? null : prog.next;
  const previous = isDated ? pastUnread(def, done, today) : [];
  const busy = completeDay.isPending;

  const mark = (day: GuidedDay) => {
    if (!row) return;
    completeDay.mutate({ planId: row.id, day, readingDate: today }, {
      onSuccess: () => toast.success(`${formatPassage(day.passage)} marcado como lido`),
      onError: () => toast.error("Não foi possível marcar agora. Tente de novo."),
    });
  };

  if (!userId) {
    return (
      <Button variant="outline" asChild><Link to="/auth">Entre para seguir este plano</Link></Button>
    );
  }
  if (loading) return <p className="text-sm text-muted-foreground">Carregando…</p>;

  if (!row) {
    return (
      <Button disabled={start.isPending} onClick={() => start.mutate(def, {
        onSuccess: () => toast.success(`Plano "${def.title}" começado`),
        onError: () => toast.error("Não foi possível começar o plano agora."),
      })}>
        Começar {def.title.toLowerCase() === "ano completo" ? "o ano completo" : "este plano"}
      </Button>
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-3 text-sm">
          <span>{prog.complete ? "Plano concluído" : "Em andamento"}</span>
          <span className="font-mono text-xs text-muted-foreground">{prog.done} de {prog.total}</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={prog.percent} aria-valuemin={0} aria-valuemax={100} aria-label={`Andamento de ${def.title}`}>
          <div className="h-full bg-primary transition-[width]" style={{ width: `${prog.percent}%` }} />
        </div>
      </div>

      {!prog.complete && todayDay && !done.has(todayDay.key) && (
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-y border-border py-3">
          <span className="min-w-0">
            <span className="block text-xs text-muted-foreground">{isDated ? "Leitura de hoje" : "Próxima leitura"}</span>
            <Link to="/ler/$bookId/$chapter" params={{ bookId: todayDay.passage.bookId, chapter: String(todayDay.passage.chapter) }} className="block truncate font-serif text-lg hover:text-primary">{formatPassage(todayDay.passage)}</Link>
          </span>
          <Button disabled={busy} onClick={() => mark(todayDay)}>Marcar como lido</Button>
        </div>
      )}

      {previous.length > 0 && (
        <details className="group">
          <summary className="flex min-h-11 cursor-pointer items-center text-sm text-primary">Leituras anteriores ({previous.length})</summary>
          <ol className="divide-y divide-border">
            {previous.slice(-30).map((d) => (
              <DayRow key={d.key} day={d} index={def.days.indexOf(d)} done={false} busy={busy} onMark={() => mark(d)} />
            ))}
          </ol>
        </details>
      )}

      {showAllDays && !isDated && (
        <ol className="divide-y divide-border">
          {def.days.map((d, i) => (
            <DayRow key={d.key} day={d} index={i} done={done.has(d.key)} busy={busy} onMark={() => mark(d)} />
          ))}
        </ol>
      )}

      {prog.complete && (
        <Button variant="outline" onClick={() => setConfirmRestart(true)}>Recomeçar</Button>
      )}

      <AlertDialog open={confirmRestart} onOpenChange={setConfirmRestart}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Recomeçar {def.title}?</AlertDialogTitle>
            <AlertDialogDescription>As marcas deste plano voltam a zero. Suas leituras registradas, a ofensiva e o histórico continuam.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={() => restart.mutate(row.id)}>Recomeçar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}


import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { dateKey as buildDateKey, formatFullDate, formatMonthLabel, toDayNumber } from "@/lib/reading-days";

const WEEK_DAYS = ["D", "S", "T", "Q", "Q", "S", "S"];

interface ReadingCalendarProps {
  /** Mês inicial exibido (0-indexado). Padrão: mês de "today". */
  year?: number;
  month?: number;
  readDates: Set<string>;
  /** Data local de hoje (YYYY-MM-DD) no fuso do usuário. */
  today: string;
  loading?: boolean;
  className?: string;
  onDateClick?: (date: string) => void;
  /** Valor exibido à direita do título do mês. */
  aside?: ReactNode;
}

export function ReadingCalendar({
  year,
  month,
  readDates,
  today,
  loading = false,
  className,
  onDateClick,
  aside,
}: ReadingCalendarProps) {
  const [todayYear, todayMonth] = useMemo(() => {
    const [y, m] = today.split("-").map(Number);
    return [y, (m ?? 1) - 1];
  }, [today]);

  const [view, setView] = useState({ year: year ?? todayYear, month: month ?? todayMonth });

  useEffect(() => {
    if (year !== undefined && month !== undefined) setView({ year, month });
  }, [year, month]);

  const monthLabel = formatMonthLabel(view.year, view.month);
  const firstWeekday = new Date(Date.UTC(view.year, view.month, 1)).getUTCDay();
  const daysInMonth = new Date(Date.UTC(view.year, view.month + 1, 0)).getUTCDate();
  const totalCells = firstWeekday + daysInMonth;
  const totalGridCells = totalCells + ((7 - (totalCells % 7)) % 7);

  const todayNum = toDayNumber(today);
  const monthPrefix = `${view.year}-${String(view.month + 1).padStart(2, "0")}`;
  const readCount = Array.from(readDates).filter((d) => d.startsWith(monthPrefix)).length;

  const isCurrentMonth = view.year === todayYear && view.month === todayMonth;
  const canGoForward = view.year * 12 + view.month < todayYear * 12 + todayMonth;

  const shift = (delta: number) => {
    setView((v) => {
      const total = v.year * 12 + v.month + delta;
      return { year: Math.floor(total / 12), month: ((total % 12) + 12) % 12 };
    });
  };

  const cellInfo = (index: number) => {
    const dayNumber = index - firstWeekday + 1;
    const isEmpty = dayNumber < 1 || dayNumber > daysInMonth;
    const key = isEmpty ? "" : buildDateKey(view.year, view.month, dayNumber);
    return { dayNumber, isEmpty, key, isRead: !isEmpty && readDates.has(key) };
  };

  return (
    <section className={cn("space-y-4", className)} aria-label="Calendário de leituras">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
        <h2 className="truncate font-serif text-[22px] leading-tight first-letter:uppercase" title={monthLabel}>{monthLabel.split(" de ")[0]}</h2>
        <div className="flex items-center gap-1">
          {aside && <div className="mr-2 font-mono text-[13px] text-muted-foreground">{aside}</div>}
          <Button type="button" variant="ghost" size="icon" className="h-11 w-11" onClick={() => shift(-1)} aria-label="Mês anterior">
            <ChevronLeft className="h-5 w-5" />
          </Button>
          {!isCurrentMonth && (
            <Button type="button" variant="ghost" className="h-11 px-3 text-sm" onClick={() => setView({ year: todayYear, month: todayMonth })}>
              Hoje
            </Button>
          )}
          <Button type="button" variant="ghost" size="icon" className="h-11 w-11" onClick={() => shift(1)} disabled={!canGoForward} aria-label="Próximo mês">
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-y-1 text-center">
        {WEEK_DAYS.map((day, i) => (
          <div key={`${day}-${i}`} className="pb-2 font-mono text-xs text-muted-foreground">
            {day}
          </div>
        ))}

        {Array.from({ length: totalGridCells }).map((_, index) => {
          const { dayNumber, isEmpty, key, isRead } = cellInfo(index);
          const col = index % 7;
          const prevRead = col > 0 && cellInfo(index - 1).isRead;
          const nextRead = col < 6 && cellInfo(index + 1).isRead;
          const isToday = !isEmpty && today === key;
          const isFuture = !isEmpty && toDayNumber(key) > todayNum;

          return (
            <button
              key={isEmpty ? `empty-${index}` : key}
              type="button"
              onClick={() => !isEmpty && !isFuture && onDateClick?.(key)}
              disabled={isEmpty || isFuture}
              aria-current={isToday ? "date" : undefined}
              className={cn(
                "relative flex h-11 items-center justify-center font-mono text-[15px] transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                isEmpty && "invisible",
                isRead
                  ? cn("bg-gold font-semibold text-ink", !prevRead && "rounded-l-[4px]", !nextRead && "rounded-r-[4px]")
                  : "rounded-[var(--radius)] text-foreground hover:bg-card",
                isFuture && "cursor-not-allowed text-muted-foreground opacity-60 hover:bg-transparent",
                isToday && "z-10 rounded-[var(--radius)] outline outline-2 -outline-offset-2 outline-link",
              )}
              aria-label={
                isEmpty
                  ? undefined
                  : `${formatFullDate(key)}${isFuture ? ", dia futuro" : isRead ? ", leitura registrada" : ", sem leitura"}${isToday ? ", hoje" : ""}`
              }
            >
              {isEmpty ? null : dayNumber}
            </button>
          );
        })}
      </div>

      <p className="text-[13px] text-muted-foreground" aria-live="polite">
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <>
            <span className="font-mono text-gold-text">{readCount}</span> {readCount === 1 ? "dia lido" : "dias lidos"} neste mês
          </>
        )}
      </p>
    </section>
  );
}

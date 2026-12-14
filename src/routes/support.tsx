import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight, MessageSquare, Sparkles } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { SectionHeader } from "@/components/BookUI";
import { getWhatsAppUrl, SUPPORT_WHATSAPP_DISPLAY } from "@/lib/app-utils";

export const Route = createFileRoute("/support")({
  head: () => ({
    meta: [
      { title: "Suporte — Bible Habit" },
      { name: "description", content: "Fale com o Bible Habit pelo WhatsApp e encontre as novidades do app." },
      { property: "og:title", content: "Suporte — Bible Habit" },
      { property: "og:description", content: "Fale com o Bible Habit pelo WhatsApp." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SupportPage,
});

const rowClass =
  "grid min-h-12 grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-3 text-[15px] text-foreground transition-colors hover:text-primary";

function SupportPage() {
  return (
    <AppShell title="Suporte" subtitle="Como podemos ajudar?">
      <div className="mx-auto max-w-2xl divide-y divide-border">
        <section className="space-y-3 pb-6">
          <SectionHeader title="WhatsApp" />
          <p className="text-[15px] leading-relaxed text-muted-foreground">
            Tire dúvidas ou conte um problema. O atendimento acontece no WhatsApp, fora do Bible Habit.
          </p>
          <p className="font-mono text-[15px] text-foreground">{SUPPORT_WHATSAPP_DISPLAY}</p>
          <a
            href={getWhatsAppUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-11 items-center gap-2 rounded-[var(--radius)] bg-primary px-5 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            <MessageSquare className="h-4 w-4" aria-hidden="true" />
            Falar com o suporte
          </a>
        </section>

        <section className="space-y-1 pt-6">
          <SectionHeader title="Links" />
          <nav className="divide-y divide-border" aria-label="Links do suporte">
            <Link to="/novidades" className={rowClass}>
              <span className="inline-flex min-w-0 items-center gap-3"><Sparkles className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />Novidades</span>
              <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            </Link>
            <Link to="/apoie" className={rowClass}>
              <span className="min-w-0 pl-7">Apoie este app</span>
              <ChevronRight className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            </Link>
          </nav>
        </section>
      </div>
    </AppShell>
  );
}

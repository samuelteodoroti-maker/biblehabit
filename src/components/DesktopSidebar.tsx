import { Link } from "@tanstack/react-router";
import { Home, Bookmark, Users, Settings, ChartNoAxesColumnIncreasing, Bell, HelpCircle, HandHeart } from "lucide-react";
import { useReleaseNotes } from "@/hooks/useReleaseNotes";
import { BrandMark } from "./BookUI";

const items = [
  { to: "/", label: "Início", icon: Home },
  { to: "/progress", label: "Planos", icon: Bookmark },
  { to: "/statistics", label: "Progresso", icon: ChartNoAxesColumnIncreasing },
  { to: "/groups", label: "Comunidade", icon: Users },
  { to: "/novidades", label: "Novidades", icon: Bell },
  { to: "/support", label: "Suporte", icon: HelpCircle },
  { to: "/settings", label: "Ajustes", icon: Settings },
  { to: "/apoie", label: "Apoie este app", icon: HandHeart },
] as const;

export function DesktopSidebar() {
  const { hasUnseen } = useReleaseNotes();
  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-[232px] flex-col border-r border-border bg-background desk:flex">
      <div className="flex h-20 items-center pl-5">
        <BrandMark />
      </div>

      <nav aria-label="Menu principal" className="flex-1 space-y-1 pl-5">
        {items.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            activeOptions={{ exact: to === "/" }}
            activeProps={{ "data-active": "true" } as unknown as { className?: string }}
            className="flex h-11 items-center gap-3 rounded-l-[var(--radius)] pl-4 pr-4 text-[15px] font-medium text-muted-foreground hover:text-foreground data-[active=true]:bg-paper data-[active=true]:text-ink"
          >
            <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={1.8} aria-hidden="true" />
            <span className="min-w-0 truncate">{label}</span>
            {to === "/novidades" && hasUnseen && (
              <span className="ml-auto rounded-[var(--radius)] bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">Novo</span>
            )}
          </Link>
        ))}
      </nav>

      <div className="space-y-2 px-5 pb-6">
        <p className="font-serif text-[15px] leading-snug text-foreground">Lâmpada para os meus pés é a tua palavra</p>
        <p className="font-mono text-xs text-muted-foreground">Salmos 119:105</p>
      </div>
    </aside>
  );
}

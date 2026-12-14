import { Link } from "@tanstack/react-router";
import { Home, Bookmark, Users, Menu, ChartNoAxesColumnIncreasing } from "lucide-react";
import { useReleaseNotes } from "@/hooks/useReleaseNotes";

const tabs = [
  { to: "/", label: "Início", icon: Home },
  { to: "/progress", label: "Planos", icon: Bookmark },
  { to: "/statistics", label: "Progresso", icon: ChartNoAxesColumnIncreasing },
  { to: "/groups", label: "Grupos", icon: Users },
  { to: "/settings", label: "Mais", icon: Menu },
] as const;

export function BottomNav() {
  const { hasUnseen } = useReleaseNotes();
  return (
    <nav
      aria-label="Menu principal"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background desk:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="mx-auto flex max-w-lg items-stretch px-1 min-[350px]:px-2">
        {tabs.map(({ to, label, icon: Icon }) => (
          <li key={to} className="min-w-0 flex-1">
            <Link
              to={to}
              activeOptions={{ exact: to === "/" }}
              activeProps={{ "data-active": "true" } as unknown as { className?: string }}
              className="relative flex h-16 flex-col items-center justify-center gap-1 rounded-b-[var(--radius)] text-xs font-medium text-muted-foreground data-[active=true]:bg-paper data-[active=true]:text-ink"
            >
              <span className="relative">
                <Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
                {to === "/settings" && hasUnseen && (
                  <span className="absolute -right-1.5 -top-0.5 h-2 w-2 rounded-full bg-primary" aria-label="Nova atualização disponível" />
                )}
              </span>
              <span className="max-w-full truncate leading-none">{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

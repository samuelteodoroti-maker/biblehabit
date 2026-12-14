import type { ReactNode } from "react";
import { BottomNav } from "./BottomNav";
import { DesktopSidebar } from "./DesktopSidebar";
import { BrandMark, LampStreak } from "./BookUI";
import { useReadingData } from "@/hooks/useReadingData";

export function AppShell({
  title,
  subtitle,
  children,
  hero,
}: {
  title?: string;
  subtitle?: string;
  children: ReactNode;
  hero?: ReactNode;
}) {
  const { user, stats } = useReadingData();

  return (
    <div className="relative min-h-screen bg-background text-foreground">
      <DesktopSidebar />

      <div className="flex min-h-screen flex-col desk:pl-[232px]">
        <header
          className="screen-x sticky top-0 z-30 border-b border-border bg-background desk:static desk:border-b-0 desk:px-10"
          style={{ paddingTop: "env(safe-area-inset-top)" }}
        >
          <div className="mx-auto grid h-16 w-full max-w-6xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 desk:h-auto desk:pt-8">
            {title ? (
              <div className="min-w-0">
                <h1 className="truncate font-serif text-[26px] leading-tight">{title}</h1>
                {subtitle && <p className="truncate text-sm text-muted-foreground">{subtitle}</p>}
              </div>
            ) : (
              <div className="min-w-0 desk:hidden">
                <BrandMark />
              </div>
            )}
            {user && !title && <LampStreak days={stats.current_streak} className="desk:hidden" />}
          </div>
        </header>

        {hero && <div className="screen-x mx-auto w-full max-w-6xl pt-6 desk:px-10">{hero}</div>}

        <main className="screen-x mx-auto w-full max-w-6xl flex-1 pt-6 desk:px-10 desk:pt-6">
          <div className="pb-[calc(96px+env(safe-area-inset-bottom))] desk:pb-12">{children}</div>
        </main>
      </div>

      <BottomNav />
    </div>
  );
}

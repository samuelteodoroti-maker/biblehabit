import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { readLastPosition } from "@/lib/reading-link";

export const Route = createFileRoute("/ler/")({
  head: () => ({
    meta: [
      { title: "Ler a Bíblia — Bible Habit" },
      { name: "description", content: "Leia a Bíblia Almeida 1911 dentro do Bible Habit." },
      { property: "og:title", content: "Ler a Bíblia — Bible Habit" },
      { property: "og:description", content: "Leia a Bíblia Almeida 1911 dentro do Bible Habit." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ContinueReading,
});

/** "Continuar de onde parei": abre o último capítulo lido no aparelho, ou João 1. */
function ContinueReading() {
  const navigate = useNavigate();
  useEffect(() => {
    const last = readLastPosition() ?? { bookId: "JHN", chapter: 1 };
    navigate({ to: "/ler/$bookId/$chapter", params: { bookId: last.bookId, chapter: String(last.chapter) }, replace: true });
  }, [navigate]);
  return <div className="min-h-screen bg-paper" />;
}

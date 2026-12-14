import { createFileRoute, Link } from "@tanstack/react-router";
import { APP_VERSION_LABEL } from "@/data/releaseNotes";
import { useState } from "react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { SectionHeader } from "@/components/BookUI";
import {
  Check,
  Copy,
  Download,
  Share2,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { usePwaInstall } from "@/hooks/usePwaInstall";

const PIX_KEY = "db6c4642-a7da-4a38-968c-8583cf07e05d";
const APP_URL = "https://biblehabit.lovable.app";
const APP_DESCRIPTION =
  "Registre suas leituras bíblicas, acompanhe seu progresso e crie constância na Palavra.";

export const Route = createFileRoute("/apoie")({
  head: () => ({
    meta: [
      { title: "Apoie o Bible Habit — contribua via Pix" },
      {
        name: "description",
        content:
          "Contribua voluntariamente com qualquer valor para manter e aprimorar o Bible Habit. Todos os recursos continuam gratuitos.",
      },
      { property: "og:title", content: "Apoie o Bible Habit" },
      {
        property: "og:description",
        content:
          "Contribuição voluntária via Pix para manter e aprimorar o Bible Habit.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SupportProjectPage,
});

async function copyText(text: string) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fallback below */
  }
  try {
    const el = document.createElement("textarea");
    el.value = text;
    el.setAttribute("readonly", "true");
    el.style.position = "fixed";
    el.style.opacity = "0";
    document.body.appendChild(el);
    el.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(el);
    return ok;
  } catch {
    return false;
  }
}

function SupportProjectPage() {
  const [copied, setCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [installMessage, setInstallMessage] = useState("");
  const { mode: installMode, install } = usePwaInstall();


  const handleCopyPix = async () => {
    const ok = await copyText(PIX_KEY);
    if (!ok) {
      toast.error("Não foi possível copiar. Selecione a chave manualmente.");
      return;
    }
    setCopied(true);
    toast.success("Chave Pix copiada");
    window.setTimeout(() => setCopied(false), 4000);
  };

  const handleCopyLink = async () => {
    const ok = await copyText(APP_URL);
    if (!ok) {
      toast.error("Não foi possível copiar o link agora.");
      return;
    }
    setLinkCopied(true);
    toast.success("Link copiado com sucesso");
    window.setTimeout(() => setLinkCopied(false), 4000);
  };

  const handleShare = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: "Bible Habit",
          text: APP_DESCRIPTION,
          url: APP_URL,
        });
        return;
      } catch {
        return;
      }
    }
    await handleCopyLink();
  };

  const handleInstall = async () => {
    const outcome = await install();
    if (outcome === "accepted") {
      setInstallMessage("Aplicativo instalado com sucesso");
      toast.success("Bible Habit instalado com sucesso");
    } else {
      setInstallMessage("");
    }
  };


  return (
    <AppShell title="Apoie este app" subtitle="Contribuição voluntária">
      <div className="mx-auto w-full max-w-2xl divide-y divide-border">
        <section className="space-y-3 pb-6">
          <SectionHeader title="Por que apoiar" />
          <p className="text-[15px] leading-relaxed text-muted-foreground">
            O Bible Habit ajuda pessoas a criar constância na leitura da Bíblia. Se ele tem ajudado você,
            é possível contribuir com qualquer valor. As doações ajudam a manter e melhorar o app e a
            publicá-lo na App Store e na Google Play.
          </p>
          <p className="text-[15px] leading-relaxed text-foreground">
            A contribuição é voluntária. Tudo no Bible Habit continua gratuito, com ou sem doação.
          </p>
        </section>

        <section className="space-y-3 py-6">
          <SectionHeader title="Contribua via Pix" />
          <p className="text-sm text-muted-foreground">Chave Pix aleatória</p>
          <p className="break-all font-mono text-[15px] text-foreground">{PIX_KEY}</p>
          <Button className="gap-2" onClick={handleCopyPix}>
            {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
            {copied ? "Chave Pix copiada" : "Copiar chave Pix"}
          </Button>
          <p aria-live="polite" className="sr-only">{copied ? "Chave Pix copiada" : ""}</p>
          <p className="flex items-start gap-2 text-sm text-muted-foreground">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            Antes de concluir, confira no app do seu banco se os dados de quem recebe estão corretos.
          </p>
        </section>

        <section className="space-y-3 py-6">
          <SectionHeader title="Compartilhe" />
          <p className="text-[15px] leading-relaxed text-muted-foreground">
            Você também ajuda mostrando o Bible Habit a amigos e familiares.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button className="gap-2" onClick={handleShare}>
              <Share2 className="h-4 w-4" aria-hidden="true" /> Compartilhar o app
            </Button>
            <Button variant="outline" className="gap-2" onClick={handleCopyLink}>
              {linkCopied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
              {linkCopied ? "Link copiado" : "Copiar link"}
            </Button>
          </div>
          <p aria-live="polite" role="status" className="sr-only">{linkCopied ? "Link copiado com sucesso" : ""}</p>
        </section>

        <section className="space-y-3 py-6">
          <SectionHeader title="Instale o app" />
          {installMode === "installed" ? (
            <p className="flex items-start gap-2 text-[15px] text-foreground">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              O Bible Habit já está instalado neste aparelho.
            </p>
          ) : installMode === "available" ? (
            <>
              <p className="text-[15px] leading-relaxed text-muted-foreground">Instale pelo navegador e abra o Bible Habit como um app.</p>
              <Button className="gap-2" onClick={handleInstall}>
                <Download className="h-4 w-4" aria-hidden="true" /> Instalar o app
              </Button>
            </>
          ) : installMode === "ios" ? (
            <p className="text-[15px] leading-relaxed text-muted-foreground">
              No Safari, toque em Compartilhar e depois em “Adicionar à Tela de Início”.
            </p>
          ) : (
            <p className="text-[15px] leading-relaxed text-muted-foreground">
              Use o menu do navegador (no Chrome ou Edge, “Instalar aplicativo”) ou salve este endereço nos favoritos.
            </p>
          )}
          <p aria-live="polite" role="status" className="text-sm text-primary">{installMessage}</p>
        </section>

        <section className="space-y-3 pt-6">
          <SectionHeader title="O que já foi entregue" aside={APP_VERSION_LABEL} />
          <Link to="/novidades" className="inline-flex items-center gap-2 text-[15px] text-primary hover:underline">
            <Sparkles className="h-4 w-4" aria-hidden="true" /> Ver as novidades
          </Link>
          <p className="pt-2 font-serif text-[17px] italic leading-relaxed text-foreground">
            Obrigado por caminhar conosco e ajudar mais pessoas a ler a Bíblia todos os dias.
          </p>
        </section>
      </div>
    </AppShell>
  );
}

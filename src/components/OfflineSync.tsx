import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { flushQueue } from "@/lib/offline-readings";
import { passageToLog } from "@/lib/guided-plans";

/** Envia as leituras marcadas sem internet quando o app abre ou a conexão volta. */
export function OfflineSync() {
  const qc = useQueryClient();
  useEffect(() => {
    let running = false;
    const run = async () => {
      if (running || !navigator.onLine) return;
      running = true;
      try {
        const { data } = await supabase.auth.getSession();
        const uid = data.session?.user.id;
        if (!uid) return;
        const sent = await flushQueue(uid, async (item) => {
          const { error } = await supabase.rpc("log_reading_once", {
            p_client_ref: item.ref, p_reading_date: item.date, p_chapters_count: 1,
            p_passages: passageToLog({ bookId: item.bookId, chapter: item.chapter }),
          });
          return !error;
        });
        if (sent > 0) {
          toast.success(sent === 1 ? "1 leitura feita sem internet foi enviada" : `${sent} leituras feitas sem internet foram enviadas`);
          qc.invalidateQueries({ queryKey: ["reading-data"] });
        }
      } finally {
        running = false;
      }
    };
    run();
    window.addEventListener("online", run);
    const { data: sub } = supabase.auth.onAuthStateChange((e) => { if (e === "SIGNED_IN") run(); });
    return () => { window.removeEventListener("online", run); sub.subscription.unsubscribe(); };
  }, [qc]);
  return null;
}

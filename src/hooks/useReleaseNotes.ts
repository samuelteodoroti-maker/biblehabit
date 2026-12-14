import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  APP_VERSION,
  LAST_SEEN_VERSION_KEY,
  getLatestRelease,
  shouldAnnounceRelease,
} from "@/data/releaseNotes";

const LEGACY_KEY = "bh_last_update_seen";

function readLastSeen(): string | null {
  try {
    return window.localStorage.getItem(LAST_SEEN_VERSION_KEY) ?? window.localStorage.getItem(LEGACY_KEY);
  } catch {
    return null;
  }
}

function writeLastSeen(version: string) {
  try {
    window.localStorage.setItem(LAST_SEEN_VERSION_KEY, version);
  } catch {
    /* armazenamento indisponível: apenas ignora */
  }
}

/**
 * Controla a faixa de nova versão, o indicador "Novo" e a janela "O que há de novo".
 * Só anuncia para quem está logado e já usou uma versão anterior; quem chega agora
 * fica marcado com a versão atual e não vê aviso. Decide só após a hidratação.
 */
export function useReleaseNotes() {
  const [ready, setReady] = useState(false);
  const [unseen, setUnseen] = useState(false);

  useEffect(() => {
    let active = true;
    const decide = (signedIn: boolean) => {
      if (!active) return;
      const lastSeen = readLastSeen();
      if (!lastSeen) writeLastSeen(APP_VERSION);
      setUnseen(shouldAnnounceRelease(lastSeen, signedIn));
      setReady(true);
    };
    supabase.auth.getSession().then(({ data }) => decide(Boolean(data.session)));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => decide(Boolean(s)));
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const markSeen = useCallback(() => {
    writeLastSeen(APP_VERSION);
    setUnseen(false);
  }, []);

  return {
    ready,
    /** true quando há versão nova para quem está logado e já usou uma anterior */
    hasUnseen: ready && unseen,
    latest: getLatestRelease(),
    version: APP_VERSION,
    markSeen,
  };
}

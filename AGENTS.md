<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

## Notas de atualização (regra permanente)

- `src/data/releaseNotes.ts` é a **única** fonte oficial das notas de versão. A
  página pública `/novidades` monta o histórico automaticamente a partir dela.
- Toda alteração visível para o usuário ou correção relevante deve atualizar
  esse arquivo **antes** da publicação, seguindo versionamento semântico.
- Nunca apague nem reescreva versões anteriores: o histórico é acumulativo.
- Nunca inclua chaves, dados pessoais, detalhes exploráveis de vulnerabilidades
  ou informações internas nas notas.
- Antes de publicar, siga `RELEASE_CHECKLIST.md`.
- Liturgical calendar lives in `src/lib/liturgical.ts`; dates are computed from Easter/Advent, never hardcoded per year, and readings come only from the lists the owner provided (tests in src/test/liturgical.test.ts).

## Bible text and reader
- Bible text lives only in `public/bible/<USFM>.json` (Almeida 1911, CC0; chapters → verse strings), fetched on demand via `src/lib/bible-text.ts`; never type scripture by hand. Why: owner forbids memorized text; `src/test/bible-text.test.ts` checks counts and daily-verse texts.
- All in-app "read" buttons go to `/ler/$bookId/$chapter`; YouVersion is a secondary link only.
- Guided plans (liturgical seasons/year, Fundamentos) use `guided_plans`/`guided_plan_days`; a day is marked via `complete_guided_day`, which calls `log_reading_atomic`. Why: one source for streak/progress.
- Offline marks queue in localStorage and sync through `log_reading_once(client_ref, …)` so retries never duplicate.
- Release banner/modal only for signed-in users who stored an older seen version (`shouldAnnounceRelease`).

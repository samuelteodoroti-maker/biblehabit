CREATE TABLE public.verse_marks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  book_id text NOT NULL REFERENCES public.bible_books(usfm),
  chapter integer NOT NULL CHECK (chapter > 0),
  verse integer NOT NULL CHECK (verse > 0),
  color text CHECK (color IS NULL OR color IN ('gold','blue','green','rose')),
  saved boolean NOT NULL DEFAULT false,
  note text CHECK (note IS NULL OR length(note) <= 2000),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, book_id, chapter, verse)
);
CREATE INDEX verse_marks_user_book_idx ON public.verse_marks (user_id, book_id, chapter);
ALTER TABLE public.verse_marks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own verse marks select" ON public.verse_marks FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Own verse marks insert" ON public.verse_marks FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Own verse marks update" ON public.verse_marks FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Own verse marks delete" ON public.verse_marks FOR DELETE TO authenticated USING (user_id = (select auth.uid()));
GRANT SELECT, INSERT, UPDATE, DELETE ON public.verse_marks TO authenticated;
GRANT ALL ON public.verse_marks TO service_role;
CREATE TRIGGER verse_marks_updated_at BEFORE UPDATE ON public.verse_marks FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
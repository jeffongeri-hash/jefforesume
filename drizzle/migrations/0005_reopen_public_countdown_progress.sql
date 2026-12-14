DROP POLICY IF EXISTS "Admins can view countdown_progress" ON public.countdown_progress;
DROP POLICY IF EXISTS "Admins can insert countdown_progress" ON public.countdown_progress;
DROP POLICY IF EXISTS "Admins can delete countdown_progress" ON public.countdown_progress;
GRANT SELECT, INSERT, DELETE ON public.countdown_progress TO anon, authenticated;
CREATE POLICY "Countdown progress is publicly readable" ON public.countdown_progress FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Anyone can insert countdown_progress" ON public.countdown_progress FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Anyone can delete countdown_progress" ON public.countdown_progress FOR DELETE TO anon, authenticated USING (true);
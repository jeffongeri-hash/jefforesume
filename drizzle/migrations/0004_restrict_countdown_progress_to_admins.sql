DROP POLICY IF EXISTS "Anyone can delete countdown_progress" ON public.countdown_progress;
DROP POLICY IF EXISTS "Anyone can insert countdown_progress" ON public.countdown_progress;
DROP POLICY IF EXISTS "Countdown progress is publicly readable" ON public.countdown_progress;
CREATE POLICY "Admins can view countdown_progress" ON public.countdown_progress FOR SELECT TO authenticated USING (EXISTS (SELECT 1 FROM public.admin_users a WHERE a.user_id = (select auth.uid())));
CREATE POLICY "Admins can insert countdown_progress" ON public.countdown_progress FOR INSERT TO authenticated WITH CHECK (EXISTS (SELECT 1 FROM public.admin_users a WHERE a.user_id = (select auth.uid())));
CREATE POLICY "Admins can delete countdown_progress" ON public.countdown_progress FOR DELETE TO authenticated USING (EXISTS (SELECT 1 FROM public.admin_users a WHERE a.user_id = (select auth.uid())));
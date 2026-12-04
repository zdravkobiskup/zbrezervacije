CREATE TABLE public.contact_submissions (
 id uuid PRIMARY KEY,
 created_at timestamptz NOT NULL DEFAULT now(),
 name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 1 AND 100),
 email text NOT NULL CHECK (char_length(email) BETWEEN 3 AND 255 AND email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
 subject text NOT NULL CHECK (char_length(btrim(subject)) BETWEEN 1 AND 150),
 message text NOT NULL CHECK (char_length(btrim(message)) BETWEEN 1 AND 5000),
 sender_hash text NOT NULL CHECK (sender_hash ~ '^[a-f0-9]{64}$'),
 notification_status text NOT NULL DEFAULT 'pending' CHECK (notification_status IN ('pending','sent','failed','suppressed'))
);
GRANT SELECT ON public.contact_submissions TO authenticated;
GRANT ALL ON public.contact_submissions TO service_role;
ALTER TABLE public.contact_submissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins read contact submissions" ON public.contact_submissions FOR SELECT TO authenticated USING ((select public.has_role((select auth.uid()), 'admin')));
CREATE INDEX contact_submissions_created_idx ON public.contact_submissions(created_at DESC);
CREATE INDEX contact_submissions_sender_idx ON public.contact_submissions(sender_hash, created_at DESC);
CREATE INDEX contact_submissions_email_idx ON public.contact_submissions(email, created_at DESC);
CREATE FUNCTION public.submit_contact(p_id uuid,p_name text,p_email text,p_subject text,p_message text,p_sender_hash text) RETURNS uuid LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE existing public.contact_submissions%ROWTYPE;
BEGIN
 PERFORM pg_advisory_xact_lock(hashtextextended('contact-global',0));
 SELECT * INTO existing FROM public.contact_submissions WHERE id=p_id;
 IF FOUND THEN
   IF existing.name IS DISTINCT FROM p_name OR existing.email IS DISTINCT FROM p_email OR existing.subject IS DISTINCT FROM p_subject OR existing.message IS DISTINCT FROM p_message OR existing.sender_hash IS DISTINCT FROM p_sender_hash THEN RAISE EXCEPTION 'Invalid retry'; END IF;
   RETURN existing.id;
 END IF;
 IF (SELECT count(*) FROM public.contact_submissions WHERE created_at > now()-interval '15 minutes' AND (sender_hash=p_sender_hash OR email=p_email)) >= 5 OR (SELECT count(*) FROM public.contact_submissions WHERE created_at > now()-interval '1 hour') >= 100 THEN RAISE EXCEPTION 'CONTACT_RATE_LIMIT'; END IF;
 INSERT INTO public.contact_submissions(id,name,email,subject,message,sender_hash) VALUES(p_id,p_name,p_email,p_subject,p_message,p_sender_hash);
 RETURN p_id;
END $$;
REVOKE EXECUTE ON FUNCTION public.submit_contact(uuid,text,text,text,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.submit_contact(uuid,text,text,text,text,text) TO service_role;
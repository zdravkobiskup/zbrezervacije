import { createClient } from 'npm:@supabase/supabase-js@2.120.0';
import { corsHeaders } from 'npm:@supabase/supabase-js@2.120.0/cors';
import { contactSchema } from '../_shared/contact-schema.ts';
import { sendTemplateEmail } from '../_shared/transactional-email-templates/send-email.ts';

const respond = (data: object, status = 200) => new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return respond({ error: 'Nedopušten zahtjev.' }, 405);
  try {
    const raw = await req.text();
    if (new TextEncoder().encode(raw).length > 30000) return respond({ error: 'Poruka je preduga.' }, 413);
    let body: unknown;
    try { body = JSON.parse(raw); } catch { return respond({ error: 'Neispravan zahtjev.' }, 400); }
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) return respond({ error: 'Provjerite unesene podatke.' }, 400);
    const { id, name, email, subject, message } = parsed.data;
    const url = Deno.env.get('SUPABASE_URL');
    const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!url || !key) return respond({ error: 'Slanje trenutačno nije dostupno.' }, 503);
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`${key}:${ip}`));
    const senderHash = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
    const db = createClient(url, key);
    const { error } = await db.rpc('submit_contact', { p_id: id, p_name: name, p_email: email, p_subject: subject, p_message: message, p_sender_hash: senderHash });
    if (error) return respond({ error: error.message.includes('CONTACT_RATE_LIMIT') ? 'Previše upita. Pokušajte ponovno za 15 minuta.' : 'Upit nije spremljen. Pokušajte ponovno.' }, error.message.includes('CONTACT_RATE_LIMIT') ? 429 : 400);
    const { data: saved } = await db.from('contact_submissions').select('notification_status').eq('id', id).single();
    let notified = saved?.notification_status === 'sent';
    if (!notified && saved?.notification_status !== 'suppressed') {
      try {
        const result = await sendTemplateEmail('contact-notification', '', { templateData: { name, email, subject, message, submissionId: id }, replyTo: email, idempotencyKey: `contact-notification-${id}` });
        notified = result.sent;
        await db.from('contact_submissions').update({ notification_status: result.sent ? 'sent' : 'suppressed' }).eq('id', id);
      } catch {
        await db.from('contact_submissions').update({ notification_status: 'failed' }).eq('id', id);
      }
    }
    return respond({ success: true, id, notified });
  } catch {
    return respond({ error: 'Upit nije spremljen. Pokušajte ponovno.' }, 500);
  }
});
import { FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import SiteFooter from "@/components/SiteFooter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { platformInfo, platformPriceLabel } from "@/lib/platform-info";

const empty = { name: "", email: "", subject: "", message: "", website: "" };

export default function Contact() {
  const [form, setForm] = useState(empty);
  const [requestId, setRequestId] = useState(() => crypto.randomUUID());
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const update = (key: keyof typeof empty, value: string) => setForm(current => ({ ...current, [key]: value }));

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setSending(true);
    const { data, error } = await supabase.functions.invoke("submit-contact", { body: { id: requestId, ...form } });
    setSending(false);
    if (error || !data?.success) {
      let message = "Upit nije poslan. Pokušajte ponovno.";
      try { message = (await (error as any)?.context?.json())?.error || message; } catch { /* default */ }
      toast.error(message);
      return;
    }
    setSent(true);
    setForm(empty);
    setRequestId(crypto.randomUUID());
  };

  return <>
    <main className="container mx-auto grid max-w-5xl gap-10 px-4 py-10 md:grid-cols-[1fr_1.4fr]">
      <section className="space-y-6">
        <Link to="/" className="text-primary underline underline-offset-4">ZB rezervacije</Link>
        <h1 className="text-4xl font-bold">Kontakt</h1>
        <p className="text-muted-foreground">Pošaljite upit o ugovoru, korištenju platforme ili svojim podacima.</p>
        <div className="space-y-2 border-t pt-6 text-sm">
          <h2 className="text-lg font-semibold">Cjenik platforme</h2>
          <p>Pružatelji usluga: <strong>{platformPriceLabel("business")}</strong></p>
          <p>Bazna cijena na datum aktiviranja aplikacije: <strong>{platformPriceLabel("business", "base")}</strong></p>
          <p>Korisnici: <strong>{platformPriceLabel("client")}</strong></p>
          <p className="flex gap-4 pt-2"><a className="text-primary underline" href="/cjenik.json">Cjenik JSON</a><a className="text-primary underline" href="/cjenik.csv">Cjenik CSV</a></p>
        </div>
        <p className="text-sm text-muted-foreground">Možete pisati i izravno na <a className="text-primary underline" href={`mailto:${platformInfo.email}`}>{platformInfo.email}</a>.</p>
        <p className="text-sm text-muted-foreground">{platformInfo.companyName}, vl. {platformInfo.owner}, OIB {platformInfo.oib}.</p>
      </section>
      <section className="border-t-2 border-primary pt-6">
        {sent && <p role="status" className="mb-6 rounded-lg bg-muted p-4 font-medium">Hvala, upit je zaprimljen. Odgovorit ćemo vam na unesenu e-poštu.</p>}
        <form onSubmit={submit} className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2"><Label htmlFor="contact-name">Ime i prezime *</Label><Input id="contact-name" maxLength={100} required value={form.name} onChange={e => update("name", e.target.value)} /></div>
            <div className="space-y-2"><Label htmlFor="contact-email">E-pošta *</Label><Input id="contact-email" type="email" maxLength={255} required value={form.email} onChange={e => update("email", e.target.value)} /></div>
          </div>
          <div className="space-y-2"><Label htmlFor="contact-subject">Tema *</Label><Input id="contact-subject" maxLength={150} required value={form.subject} onChange={e => update("subject", e.target.value)} /></div>
          <div className="space-y-2"><Label htmlFor="contact-message">Poruka *</Label><Textarea id="contact-message" rows={7} maxLength={5000} required value={form.message} onChange={e => update("message", e.target.value)} /></div>
          <input className="hidden" tabIndex={-1} autoComplete="off" aria-hidden="true" value={form.website} onChange={e => update("website", e.target.value)} />
          <p className="text-xs text-muted-foreground">Podatke iz upita koristimo samo za odgovor. Više u <Link className="underline" to="/privatnost">pravilima privatnosti</Link>.</p>
          <Button type="submit" className="w-full sm:w-auto" disabled={sending}>{sending ? "Slanje..." : "Pošalji upit"}</Button>
        </form>
      </section>
    </main>
    <SiteFooter />
  </>;
}
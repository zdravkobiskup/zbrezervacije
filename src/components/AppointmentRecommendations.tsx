import { useState } from "react";
import { formatInTimeZone } from "date-fns-tz";
import { Sparkles, Loader2, CalendarDays, MapPin } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import BookingDialog from "./BookingDialog";
import type { SuggestedSlot, WorkingHours } from "../../supabase/functions/_shared/appointment-slots";

interface Recommendation {
  business: { id: string; name: string; address: string | null; working_hours: WorkingHours };
  service: { id: string; name: string; description: string | null; duration_minutes: number; price: number; sale_price: number | null };
  slots: SuggestedSlot[];
}

export default function AppointmentRecommendations() {
  const today = formatInTimeZone(new Date(), "Europe/Zagreb", "yyyy-MM-dd");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(today);
  const [from, setFrom] = useState("09:00");
  const [to, setTo] = useState("17:00");
  const [location, setLocation] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<Recommendation[] | null>(null);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<{ result: Recommendation; slot: SuggestedSlot } | null>(null);

  const search = async (event: React.FormEvent) => {
    event.preventDefault();
    if (from > to) { setError("Početak vremenskog raspona mora biti prije završetka."); return; }
    setLoading(true); setError(""); setResults(null);
    try {
      const { data, error: requestError } = await supabase.functions.invoke("recommend-appointments", { body: { description, date, from, to, location } });
      if (requestError) {
        const response = requestError.context;
        const details = response instanceof Response ? await response.json().catch(() => null) : null;
        throw new Error(details?.error ?? "Preporuke trenutačno nisu dostupne. Pokušajte ponovno kasnije.");
      }
      if (data?.error) throw new Error(data.error);
      setResults(data?.recommendations ?? []);
    } catch (e) { setError(e instanceof Error ? e.message : "Preporuke nije moguće učitati."); }
    finally { setLoading(false); }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={search} className="max-w-3xl space-y-5">
        <h3 className="flex items-center gap-2 text-xl font-semibold"><Sparkles className="h-5 w-5 text-primary" />Pronađi uslugu i termin</h3>
        <div className="space-y-2">
          <Label htmlFor="desired-service">Željena usluga</Label>
          <Textarea id="desired-service" placeholder="Npr. šišanje i bojanje kose ili opuštajuća masaža" value={description} onChange={e => setDescription(e.target.value)} minLength={3} maxLength={1000} required disabled={loading} rows={3} />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="min-w-0 space-y-2"><Label htmlFor="preferred-date">Datum</Label><Input id="preferred-date" className="min-w-0" type="date" min={today} value={date} onChange={e => setDate(e.target.value)} required disabled={loading} /></div>
          <div className="min-w-0 space-y-2"><Label htmlFor="preferred-from">Najraniji početak</Label><Input id="preferred-from" type="time" value={from} onChange={e => setFrom(e.target.value)} required disabled={loading} /></div>
          <div className="min-w-0 space-y-2"><Label htmlFor="preferred-to">Najkasniji početak</Label><Input id="preferred-to" type="time" value={to} onChange={e => setTo(e.target.value)} required disabled={loading} /></div>
        </div>
        <div className="space-y-2"><Label htmlFor="preferred-location">Mjesto (opcionalno)</Label><Input id="preferred-location" placeholder="Grad ili dio adrese" value={location} onChange={e => setLocation(e.target.value)} maxLength={150} disabled={loading} /></div>
        <Button type="submit" disabled={loading} className="gap-2">{loading ? <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" /> : <Sparkles className="h-4 w-4" />}{loading ? "Tražim odgovarajuće termine…" : "Pronađi preporuke"}</Button>
      </form>
      <div aria-live="polite" aria-busy={loading}>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        {results?.length === 0 && <p className="text-muted-foreground">Nema odgovarajućih slobodnih termina za ovaj opis i vrijeme. Odaberite drugi datum ili širi vremenski raspon.</p>}
        {results && results.length > 0 && <div className="space-y-5">
          <h3 className="text-xl font-semibold">Preporučeni termini</h3>
          <p className="text-sm text-muted-foreground">Termini su po vremenu Europe/Zagreb i mogu se zauzeti do potvrde rezervacije.</p>
          <div className="grid gap-5 lg:grid-cols-2">
            {results.map(result => <article key={result.service.id} className="min-w-0 space-y-4 rounded-lg border bg-card p-5">
              <div className="space-y-1"><h4 className="break-words text-lg font-semibold">{result.service.name}</h4><p className="break-words text-primary">{result.business.name}</p>
                {result.business.address && <p className="flex items-start gap-2 text-sm text-muted-foreground"><MapPin className="mt-0.5 h-4 w-4 shrink-0" />{result.business.address}</p>}
                <p className="text-sm text-muted-foreground">{result.service.duration_minutes} min · {(result.service.sale_price ?? result.service.price).toLocaleString("hr-HR", { style: "currency", currency: "EUR" })}</p>
              </div>
              <div className="flex flex-wrap gap-2">{result.slots.map(slot => <Button key={`${slot.time}-${slot.employeeId}`} variant="outline" className="h-auto min-h-10 max-w-full whitespace-normal text-left" onClick={() => setSelected({ result, slot })}>
                <CalendarDays className="h-4 w-4 shrink-0" /><span>{slot.date.split("-").reverse().join(".")}. · {slot.time}{slot.employeeName && <span className="block text-xs text-muted-foreground">{slot.employeeName}</span>}</span>
              </Button>)}</div>
            </article>)}
          </div>
        </div>}
      </div>
      {selected && <BookingDialog open onOpenChange={open => { if (!open) { setSelected(null); setResults(null); } }} business={selected.result.business} initialBooking={{ serviceId: selected.result.service.id, ...selected.slot }} />}
    </div>
  );
}
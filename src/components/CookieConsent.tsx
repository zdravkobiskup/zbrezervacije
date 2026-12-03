import { useEffect, useRef, useState } from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Link, useLocation } from "react-router-dom";
import { Cookie, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { needsAnswer, onConsentChange, readChoice, saveChoices } from "@/lib/consent";

export default function CookieConsent() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [settings, setSettings] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const policy = pathname === "/privatnost";
  const privacySignal = (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true;

  useEffect(() => {
    let active = true;
    const sync = () => {
      setAnalytics(readChoice("analytics") === "granted");
      void needsAnswer(["analytics"]).then(answer => { if (active) setOpen(answer); });
    };
    sync();
    const unsubscribe = onConsentChange(sync);
    return () => { active = false; unsubscribe(); };
  }, []);

  useEffect(() => {
    const content = document.getElementById("app-content");
    if (!content || !open || policy) return;
    content.setAttribute("inert", "");
    return () => { content.removeAttribute("inert"); };
  }, [open, policy]);

  useEffect(() => {
    const content = document.getElementById("app-content");
    if (!content || !open || !policy || !panel.current) return;
    const measure = () => { content.style.paddingBottom = `${panel.current?.getBoundingClientRect().height ?? 0}px`; };
    const observer = new ResizeObserver(measure);
    observer.observe(panel.current);
    measure();
    return () => { observer.disconnect(); content.style.paddingBottom = ""; };
  }, [open, policy, settings]);

  const choose = (granted: boolean) => {
    saveChoices({ analytics: granted ? "granted" : "denied" });
    setOpen(false);
    setSettings(false);
  };
  const title = settings ? "Postavke kolačića" : "Vaša privatnost";
  const body = <>
    <div className="flex items-center gap-3">
      <Cookie className="h-6 w-6 shrink-0 text-primary" aria-hidden="true" />
      <h2 id="consent-title" className="text-xl font-semibold">{title}</h2>
    </div>
    <p id="consent-description" className="text-sm leading-relaxed text-muted-foreground">
      Nužni kolačići omogućuju rad stranice. Brojimo posjete bez utvrđivanja vašeg identiteta.
      Ako prihvatite, mjerimo i klikove. To nam pomaže poboljšati stranicu.{" "}
      <Link to="/privatnost" className="text-primary underline underline-offset-4">Pravila privatnosti i kolačića</Link>
    </p>
    {settings && <div className="space-y-4 border-y py-4">
      <div className="flex items-start justify-between gap-4">
        <div><h3 className="font-medium">Nužni</h3><p className="text-sm text-muted-foreground">Rad stranice i prijava na račun.</p></div>
        <span className="inline-flex shrink-0 items-center gap-1 text-sm text-muted-foreground"><ShieldCheck className="h-4 w-4" />Uvijek aktivni</span>
      </div>
      <div className="flex items-center justify-between gap-4">
        <div><label htmlFor="consent-analytics" className="font-medium">Analitika, pruža Lovable</label><p className="text-sm text-muted-foreground">Mjerenje klikova. Posjete brojimo bez utvrđivanja vašeg identiteta.</p></div>
        <Switch id="consent-analytics" checked={!privacySignal && analytics} onCheckedChange={setAnalytics} disabled={privacySignal} />
      </div>
      {privacySignal && <p className="text-sm text-muted-foreground">Primjenjuje se signal privatnosti vašeg preglednika. Dodatno mjerenje je isključeno.</p>}
    </div>}
    {settings ? <Button className="w-full" onClick={() => choose(!privacySignal && analytics)}>Spremi postavke</Button> : <>
      <div className="grid grid-cols-2 gap-3">
        <Button variant="outline" className="h-11" onClick={() => choose(false)}>Odbij sve</Button>
        <Button variant="outline" className="h-11" onClick={() => choose(true)}>Prihvati sve</Button>
      </div>
      <Button variant="ghost" className="w-full" onClick={() => setSettings(true)}>Postavke kolačića</Button>
    </>}
  </>;

  return <>
    <div className="border-t bg-card px-4 py-3 text-center">
      <Button variant="link" onClick={() => { setAnalytics(readChoice("analytics") === "granted"); setSettings(true); setOpen(true); }}>Postavke kolačića</Button>
    </div>
    {open && policy && <div ref={panel} role="region" aria-labelledby="consent-title" className="fixed inset-x-0 bottom-0 z-50 max-h-[65dvh] overflow-y-auto border-t bg-background p-4 shadow-lg">
      <div className="mx-auto max-w-2xl space-y-4">{body}</div>
    </div>}
    <DialogPrimitive.Root open={open && !policy}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-foreground/60" />
        <DialogPrimitive.Content aria-labelledby="consent-title" aria-describedby="consent-description" onEscapeKeyDown={event => event.preventDefault()} onPointerDownOutside={event => event.preventDefault()} onInteractOutside={event => event.preventDefault()} className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 space-y-5 overflow-y-auto max-h-[90dvh] rounded-lg border bg-background p-6 shadow-lg">
          {body}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  </>;
}
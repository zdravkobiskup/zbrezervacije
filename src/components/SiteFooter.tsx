import { Mail } from "lucide-react";
import { Link } from "react-router-dom";
import { platformInfo } from "@/lib/platform-info";

export default function SiteFooter() {
  return (
    <footer className="w-full border-t bg-card py-8">
      <div className="container mx-auto space-y-6 px-4">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-2 text-sm">
            <h2 className="font-semibold text-foreground">Kontakt i podaci obrta</h2>
            <p className="text-muted-foreground">{platformInfo.companyName}</p>
            <p className="text-muted-foreground">vl. {platformInfo.owner}</p>
            <p className="text-muted-foreground">OIB: {platformInfo.oib}</p>
            <a className="inline-flex items-center gap-2 break-all text-primary underline-offset-4 hover:underline" href={`mailto:${platformInfo.email}`}>
              <Mail className="h-4 w-4 shrink-0" />
              {platformInfo.email}
            </a>
            <div className="flex flex-wrap gap-4 pt-1">
              <Link to="/kontakt" className="text-primary underline-offset-4 hover:underline">Kontaktni obrazac</Link>
              <a href="/cjenik.json" className="text-primary underline-offset-4 hover:underline">Cjenik JSON</a>
              <a href="/cjenik.csv" className="text-primary underline-offset-4 hover:underline">Cjenik CSV</a>
            </div>
          </div>
          <div className="space-y-2 text-sm">
            <h2 className="font-semibold text-foreground">Kolačići i zaštita osobnih podataka (GDPR)</h2>
            <p className="max-w-xl text-muted-foreground">
              Pitanja kolačića i zaštite osobnih podataka (GDPR) za pružatelje usluga uređuju se pri potpisivanju ugovora.
            </p>
            <Link to="/privatnost" className="inline-block text-primary underline-offset-4 hover:underline">Pravila privatnosti i kolačića</Link>
          </div>
        </div>
        <p className="border-t pt-6 text-center text-sm text-muted-foreground">{platformInfo.copyright}</p>
      </div>
    </footer>
  );
}
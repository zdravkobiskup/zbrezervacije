import { Link } from "react-router-dom";
import SiteFooter from "@/components/SiteFooter";
import { platformInfo } from "@/lib/platform-info";

export default function Privacy() {
  return <>
    <main className="container mx-auto max-w-3xl space-y-8 px-4 py-10">
      <Link to="/" className="text-primary underline underline-offset-4">ZB rezervacije</Link>
      <h1 className="text-3xl font-bold">Pravila privatnosti i kolačića</h1>
      <section className="space-y-3"><h2 className="text-xl font-semibold">Tko upravlja platformom</h2><p>{platformInfo.companyName}, vl. {platformInfo.owner}, OIB {platformInfo.oib}.</p><p>Za pitanja o privatnosti i svojim podacima možete se javiti na <a href={`mailto:${platformInfo.email}`} className="text-primary underline">{platformInfo.email}</a>.</p></section>
      <section className="space-y-3"><h2 className="text-xl font-semibold">Račun i rezervacije</h2><p>Podatke računa, kontaktne podatke i podatke rezervacije koristimo za prijavu, dogovaranje termina i slanje potvrda i podsjetnika. Pružatelju usluge dostupni su podaci potrebni za upravljanje njegovim rezervacijama. Ne unosite osjetljive osobne podatke u napomene.</p><p>Pitanja zaštite osobnih podataka i kolačića za pružatelje usluga uređuju se pri potpisivanju ugovora.</p></section>
      <section className="space-y-3"><h2 className="text-xl font-semibold">Nužni kolačići i spremanje postavki</h2><p>Hosting postavlja nužni kolačić __dpl (na nekim vrstama hostinga __Host-dpl) kako biste tijekom posjeta ostali na istoj verziji stranice. Traje 24 sata ili 7 dana. Prijava koristi pohranu sesije na vašem uređaju.</p><p>Vaš izbor analitike spremamo na uređaj: prihvaćanje vrijedi 365 dana, a odbijanje 183 dana. Nakon toga ponovno tražimo izbor. Postavke možete promijeniti putem poveznice „Postavke kolačića” na svakoj stranici.</p></section>
      <section className="space-y-3"><h2 className="text-xl font-semibold">Mjerenje posjeta</h2><p>Lovable pruža analitiku posjeta. Brojimo otvorene stranice, izvore posjeta, zemlju, vrstu uređaja i preglednika, trajanje posjeta, brzinu učitavanja i pogreške bez utvrđivanja vašeg identiteta. Ne čuvaju se IP adrese i ne prepoznaju se povratni posjetitelji. Ovo osnovno mjerenje ostaje uključeno i prije izbora ili nakon odbijanja.</p><p>Mjerenje klikova omogućuje se nakon prihvaćanja. Dok čekamo izbor, klikovi se zadržavaju samo u otvorenoj stranici; šalju se ako prihvatite, a odbacuju pri odlasku ili nakon 30 minuta. Signal privatnosti preglednika (Global Privacy Control) isključuje dodatno mjerenje.</p><p>Detaljni analitički podaci čuvaju se 90 dana, a dnevni sažeci godinu dana.</p></section>
      <section className="space-y-3"><h2 className="text-xl font-semibold">AI preporuke</h2><p>Za preporuku usluge obrađuju se vaš opis željene usluge i opisi dostupnih usluga. Podaci klijenata i rezervacija ne šalju se modelu.</p></section>
      <section className="space-y-3"><h2 className="text-xl font-semibold">Zahtjevi vezani uz vaše podatke</h2><p>Za pristup, ispravak ili brisanje svojih podataka te druga pitanja o njihovoj obradi obratite nam se putem navedenog kontakta. Za podatke koje obrađuje pojedini pružatelj usluge obratite se i tom pružatelju.</p></section>
    </main>
    <SiteFooter />
  </>;
}
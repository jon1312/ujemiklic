# UjemiKlic

SMS ob zgrešenem klicu + stran za rezervacijo + AI asistent za mala podjetja (saloni, servisi, ambulante).

## Kaj je kje
- `/` – prodajna stran (paketi, kalkulator, obrazec za povpraševanje)
- `/s/<slug>` – stran podjetja: rezervacija termina + AI asistent (demo: `/s/salon-demo`)
- `/admin` – povpraševanja, rezervacije, zgrešeni klici, mesečno poročilo po strankah
- `/api/twilio/voice` – Twilio webhook za zgrešene klice
- `lib/businesses.ts` – **seznam strank** (nova stranka = nov vnos)

## Dodajanje nove stranke
1. V `lib/businesses.ts` skopiraj vnos `salon-demo`, spremeni `slug`, ime, naslov, storitve, cene, delovni čas, FAQ.
   Odstrani `demo: true`. Nastavi `notifyPhone` (mobilna lastnika) in `plan`.
2. V Twilio kupi številko, v nastavitvah številke "A call comes in" → Webhook `POST https://<domena>/api/twilio/voice`.
   Številko (E.164, npr. `+386...`) dodaj v `twilioNumbers` stranke.
3. Lastnik na svojem telefonu vklopi preusmeritev **neodgovorjenih** klicev na Twilio številko:
   `**61*+386XXXXXXXX#` (neodgovorjen), po želji `**67*...#` (zasedeno) in `**62*...#` (nedosegljiv).
   Izklop: `##61#`. Preusmeritev lahko pri operaterju stane kot običajen klic.
4. Objavi novo verzijo. Preizkusi: pokliči lastnika, ne oglasi se → v nekaj sekundah moraš dobiti SMS.

## Okoljske spremenljivke
Glej `.env.example`. Na Vercelu so že nastavljene: `BLOB_READ_WRITE_TOKEN`, `ADMIN_KEY`, `AI_MODEL`, `PUBLIC_BASE_URL`.
Manjkajo: `MISTRAL_API_KEY`, `TWILIO_*`, `OWNER_PHONE`, `NEXT_PUBLIC_OPERATOR_*`, `NEXT_PUBLIC_CONTACT_*`.

## AI klepet
- Z `MISTRAL_API_KEY` teče prek Mistrala (EU). Model nastaviš z `MISTRAL_MODEL` (privzeto `mistral-small-latest`).
- Brez njega teče prek Vercel AI Gateway (`AI_MODEL`).
- Če AI ne odgovori, klepet uporabi rezervne odgovore (delovni čas, cene, FAQ) – stranka nikoli ne vidi napake.
- Za prave stranke uporabljaj plačljivi paket ponudnika (DPA, podatki se ne uporabljajo za učenje).

## Lokalni razvoj
```
npm install
npm run dev
```

## Objava
Vsak push na `main` samodejno objavi produkcijo na Vercelu (projekt ujemiklic).

# UjemiKlic

SMS ob zgrešenem klicu + stran za rezervacijo + AI asistent za mala podjetja (saloni, servisi, ambulante).

## Kaj je kje
- `/` – prodajna stran (paketi, kalkulator, obrazec za povpraševanje)
- `/s/<slug>` – stran podjetja: rezervacija termina + AI asistent (demo: `/s/salon-demo`)
- `/admin` – povpraševanja, rezervacije, zgrešeni klici, mesečno poročilo po strankah, testni SMS
- `/api/vonage/answer` – Vonage webhook za zgrešene klice (privzeto)
- `/api/twilio/voice` – Twilio webhook (alternativa)
- `lib/businesses.ts` – **seznam strank** (nova stranka = nov vnos)

## Dodajanje nove stranke
1. V `lib/businesses.ts` skopiraj vnos `salon-demo`, spremeni `slug`, ime, naslov, storitve, cene, delovni čas, FAQ.
   Odstrani `demo: true`. Nastavi `notifyPhone` (mobilna lastnika) in `plan`. Slug naj bo kratek (SMS ostane v 160 znakih).
   Po želji `smsFrom` (ime pošiljatelja, do 11 znakov, npr. `SalonAna`).
2. V Vonage kupi številko z Voice in jo poveži z aplikacijo, katere Answer URL je
   `GET https://<domena>/api/vonage/answer?k=<VONAGE_WEBHOOK_TOKEN>`.
   Številko (E.164, npr. `+386...`) dodaj v `twilioNumbers` stranke (ime polja je ostalo iz časa Twilia).
3. Lastnik na svojem telefonu vklopi preusmeritev **neodgovorjenih** klicev na to številko:
   `**61*+386XXXXXXXX#` (neodgovorjen), po želji `**67*...#` (zasedeno) in `**62*...#` (nedosegljiv).
   Izklop: `##61#`. Preusmeritev lahko pri operaterju stane kot običajen klic.
4. Push na `main` (Vercel objavi sam). Preizkusi: pokliči lastnika, ne oglasi se → v nekaj sekundah moraš dobiti SMS.

## Okoljske spremenljivke
Glej `.env.example`. Na Vercelu so nastavljene: `BLOB_READ_WRITE_TOKEN`, `ADMIN_KEY`, `AI_MODEL`, `PUBLIC_BASE_URL`,
`VONAGE_API_KEY`, `VONAGE_API_SECRET`, `VONAGE_WEBHOOK_TOKEN`, `SMS_FROM`, `OWNER_PHONE`, `NEXT_PUBLIC_OPERATOR_*`, `NEXT_PUBLIC_CONTACT_EMAIL`.
SMS-i se pošiljajo brez šumnikov (cenejše, 160 znakov na SMS); izklop z `SMS_KEEP_DIACRITICS=1`.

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

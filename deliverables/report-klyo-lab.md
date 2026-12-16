# KLYO LAB · Nuova homepage: report (1 pagina)

**Stato:** codice sul branch `claude/happy-albattani-ell5zi` (repo klyolab). **URL Vercel non ancora disponibile**: il connettore Vercel di questa sessione non ha un account collegato (errore "User not found"). Per pubblicare: importare il repo in Vercel (framework Next.js, nessuna variabile obbligatoria) e disattivare la protezione sulle preview. Il sito è `noindex`; klyolab.it non è stato toccato.

## Scelte principali
- **Hero:** foto generata con IA + mappa di profondità → parallasse WebGL (three.js) con molle veloci; la linea magenta a 57° accende lo stand all'apertura, poi segue il cursore. Su touch la scena respira da sola. Con "riduci movimento" o senza WebGL: immagine statica.
- **Progetti:** concept 3D ruotabile (angoli limitati, no zoom, frecce da tastiera, pulsanti 48 px) + foto reali di Stand C e Stand B. Il 3D è dichiarato "esempio illustrativo, non una realizzazione".
- **Servizi:** accordion con un'immagine diversa per voce (sticky a sinistra su desktop, dentro la voce su mobile).
- **Chi siamo:** card dei 3 passaggi con immagini di sfondo.
- **Pulsanti:** magenta con testo bianco.
- Immagini generate con IA (Magnific, Nano Banana 3): nessun testo, logo o persona; dicitura nel footer. Nessun nome cliente nel sito.

## Misure (Lighthouse mobile, build di produzione in locale, WebGL software)
Performance 80 · Accessibilità 97 · Best practices 100 · SEO 63 (voluto: noindex) · LCP 2,2 s · CLS 0 · TBT 760 ms · FCP 0,8 s.
TBT alto per il rendering WebGL emulato (senza hero WebGL era 230 ms). **Da rimisurare sull'URL pubblicato e su un telefono reale.**
Controlli funzionali: nessun overflow orizzontale (375, 1280, 1440), console pulita, form con validazione/honeypot/fallback mailto, menu mobile accessibile, accordion e tab verificati.

## Punti aperti / limiti
1. **Contrasto pulsanti:** bianco su magenta = 4,01:1 (sotto 4,5:1 AA per testo piccolo). Scelta richiesta; soluzione: scurire di poco il magenta solo sui pulsanti.
2. **Stand A:** mancano foto/modello 3D (klyolab.it non raggiungibile da qui). Il concept 3D non riproduce uno stand reale.
3. **Immagini IA:** illustrative, da sostituire con foto reali di eventi/allestimenti dove disponibili.
4. Link privacy: l'area cliccabile nel testo del consenso è bassa (~21 px).
5. Form: senza `NEXT_PUBLIC_FORM_ENDPOINT` apre una mail precompilata (mai un falso successo).

## Da chiedere al cliente
Foto/render/disegni reali di Stand A; endpoint o casella per il form; URL LinkedIn; conferma fiera dello Stand A; liberatorie per mostrare i progetti senza nomi; eventuale dominio/URL definitivo.

## File
`deliverables/homepage-desktop-full.png`, `homepage-mobile-full.png`, `hero-mouse.webm` (hero con movimento del mouse).
Crediti Magnific usati in totale: ~1.800 (retouch foto + generazioni); restano ~15.500.

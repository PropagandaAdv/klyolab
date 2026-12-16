# KLYO LAB · Design package (breve, operativo)

## Premessa
Padiglione a luci spente in cui si accende uno stand. La luce viene dai progetti. Un solo gesto distintivo: la **linea di sezione magenta a 57°** (angolo della A del logo) che separa disegno tecnico (filo di ferro) e stand finito.

## Token
| Token | Valore | Uso |
|---|---|---|
| brand | #F50087 | CTA, focus, linea di sezione. Rara |
| ink | #0D0D0D | sfondo |
| graphite | #262626 | superfici, campi, divisori |
| white | #FFFFFF | testi su scuro, sezione chiara |
| mute | #A3A3A3 | testi secondari (7,7:1 su ink) |
Bottoni magenta: testo **ink** (4,84:1). Michroma 400 sola, `font-synthesis:none`; Hanken Grotesk 400/500 nel token `font-body`. `rounded-none` ovunque, bordi `white/10`.

## Mappa sezioni (un solo file `app/page.tsx`)
1. Header (trasparente → compatto ink) · Progetti · Servizi · Chi siamo · Contatti · CTA Parliamone
2. Hero `min-h-[100svh]`: stand 3D a destra, testo in basso a sinistra; mobile stand sopra, testo sotto
3. Vetrina `#progetti`: visore + selettore 01/02/03, confronto Progetto/Realizzato con linea 57° trascinabile (slider ARIA, frecce), "Esplora in 3D" solo dove il modello esiste
4. Servizi `#servizi`: Exhibition design guida + indice tipografico a righe che si aprono (touch: espandibili) + riga formazione
5. Chi siamo `#chi-siamo` (unica sezione chiara): 3 passaggi Concept/Progettazione/Allestimento, riquadro riservatezza, riquadro sede (link Maps, no mappa incorporata)
6. Contatti `#contatti`: modulo qualificante, UTM, fallback mailto se `NEXT_PUBLIC_FORM_ENDPOINT` assente, linea 57° al successo vero
7. Footer: logo bianco grande, payoff, recapiti, Instagram, dati societari, privacy/cookie

## Inquadrature 3D (Stand A)
Camera frontale leggermente alta, ±14° orizz., ±4° vert., solo zona documentata (fronte). Scroll: dolly leggero + calo luce. Touch: oscillazione ±6° in 18 s.

## Regia dei movimenti
Apertura: linea 57° attraversa lo stand in ~2,2 s (filo di ferro → finito), una volta. Titolo e CTA subito leggibili. Reduced motion/no WebGL/save-data: poster statico. Un solo canvas attivo tra hero e vetrina; loop fermo se immobile/fuori schermo/scheda nascosta; DPR max 2 (1.5 mobile).

## Decisioni annotate
- Stack: Next 16, React 19, Tailwind 4, motion, three (import dinamico in useEffect), lucide-react.
- Loghi ricavati dagli allegati del brief (ritagliati sull'area visibile) in `public/brand/`.

# DESIGN.md: info.moritzhammer.org

Diese Seite folgt der Designsprache aus [`MoritzHammer/library` DESIGN.md](https://github.com/MoritzHammer/library/blob/main/DESIGN.md) (Stand 18.12.2026). Dort stehen Tokens, Typo-Rollen, Komponenten und Verbote. Hier steht nur, was für diese Seite eigen ist.

## Domäne

| Frage | Antwort |
| --- | --- |
| Seitentyp | Einseitige Visitenkarte mit Lebenslauf, plus Impressum und Datenschutz |
| Fünf Ziele (Kopf-Tabs und untere Leiste) | Werdegang, Fokus, Lebenslauf, Technik, Kontakt (Anker `#werdegang`, `#schwerpunkte`, `#lebenslauf`, `#architektur`, `#kontakt`) |
| Hauptaktion | „Lebenslauf ansehen“ im Hero, „E-Mail schreiben“ am Ende; sonst nur Outline-Knöpfe |
| Zeichen | Drei überlappende Kreise in den festen Markenfarben `--circle-yellow/-blue/-red`, Tag `multiply`, Nacht `screen` |

## Eigene Entscheidungen

- **Darstellung Tag, Nacht, System.** `theme-boot.js` setzt `.is-night` auf `<html>` vor dem ersten Zeichnen. `mh_theme` = `day` | `night`, fehlt = System (gleiche Regel wie in der Bibliothek). „System“ löscht den Schlüssel und folgt Wechseln des Geräts live.
- **Titel von Stationen** (Firma, Rolle, Fokus-Karte, Technik-Beitrag) in Instrument Serif wie `.detail-title`; Display-Großbuchstaben nur für Abschnittstitel, Hero, Wortmarke und den Namen im Lebenslauf.
- **Hervorhebung** im Hero und in der Kontakt-Zeile: Serif kursiv mit gelbem Unterstrich (Gelb = Hervorhebung), keine rote Textfarbe.
- **Farblichtspiel**: Kreise nur mit Maus oder Stift ziehbar, Finger scrollen die Seite. Einmaliger Aufbau beim ersten Besuch pro Sitzung (0,48 s), aus bei reduzierter Bewegung.
- **Auszeichnungen** im Lebenslauf (`.cv-badge`) sind feste Bauhaus-Flächen mit AA-Kontrast in beiden Modi.
- **Handy (bis 960 px)**: Glas-Kopfzeile, schwebende untere Leiste, Menü mit Sprache, Darstellung und Profil-Links. Aktiver Abschnitt per Scroll-Position (`aria-current="location"`).

## Prüfen

`hugo --minify`, dann bei 390 x 844 und 1440 x 900, in Tag, Nacht und System, kein seitliches Scrollen bei 320 px, `grep -rn "—" layouts data static/js static/css` ohne Treffer.

## Kit

Seit Dezember 2026 kommen Tokens, Schriften, Kopfzeile, untere Leiste, Tag/Nacht, Sprachumschalter und Lesefortschritt aus dem Theme [`bauhaus-kit`](https://github.com/MoritzHammer/Bauhaus-Kit) (`themes/bauhaus-kit`, `static/kit`, nie von Hand ändern). Aktualisieren: `node <kit>/tools/sync-hugo.mjs .`, prüfen: `node themes/bauhaus-kit/check.mjs .`. Eigenes dieser Seite liegt in `assets/css/info.css` und `assets/js/info.js`. `kit.baseline.json` listet Altlasten im CSS (Schriftgrößen, Abstände, Farben des Zeichens); nur neue Verstöße blockieren. Beim Aufräumen `node themes/bauhaus-kit/check.mjs . --write-baseline` neu schreiben.

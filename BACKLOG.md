# Backlog

Ideen, damit Besucher regelmäßig wiederkommen. Alle dreizehn Punkte sind umgesetzt. Die Reihenfolge ist die vorgeschlagene Reihenfolge der Umsetzung.

## Ausgangslage

Man kann beliebig oft neu mischen, und die Seite merkt sich keine gezogene Karte. Nach wenigen Minuten hat man alles ausprobiert, und morgen ist nichts anders als heute.

## Konzept

Aus dem einmaligen Ausprobieren wird ein kleines tägliches Ritual:

1. **Anlass:** Jeden Tag wartet genau eine neue Karte.
2. **Fortschritt:** Jede Tageskarte kommt ins Sammelalbum. 78 Katzen, 78 Tage.
3. **Bindung:** Notizen und die eigene Katze machen das Album persönlich.

Dabei gilt:

- Kein Konto, kein Server, keine Übertragung. Alles bleibt im Browser.
- Kein Druck: Wer einen Tag auslässt, verliert nichts. Gezählt werden gesammelte Karten, keine Serien.
- Freies Ziehen und drei Karten bleiben ohne Einschränkung.
- Alles gibt es in allen Sprachen aus `tools/texts/`.

## 1. Karte des Tages

**Umgesetzt am 28. Dezember 2026.** Der Browser speichert Datum und Karte jedes Tages im Eintrag `katzentarot-album` (`site/assets/days.js`). Das Sammelalbum kann darauf aufbauen.

**Ziel:** Ein Grund, morgen wiederzukommen.

- Die erste Karte, die man an einem Tag auf der Startseite umdreht, ist die Karte des Tages. Man wählt sie wie bisher aus vier verdeckten Karten.
- Sie bleibt bis Mitternacht (Ortszeit des Geräts). Wer die Startseite am selben Tag wieder öffnet, sieht sie sofort.
- Darunter steht ein Satz wie „Die Katze schläft jetzt. Morgen hat sie eine neue Meinung.“
- Statt „Neu mischen“ heißt der Knopf dort „Frei ziehen“. Frei gezogene Karten zählen nicht fürs Album.
- Eine Tageskarte wiederholt sich erst, wenn alle 78 da waren.

**Fertig, wenn**

- die Karte nach dem Neuladen und nach dem Wechsel der Sprache dieselbe ist,
- am nächsten Kalendertag wieder vier verdeckte Karten liegen,
- ein geteilter Link die Karte des Absenders zeigt und die eigene Tageskarte weder verbraucht noch ersetzt,
- bei gesperrtem Speicher das Ziehen wie bisher funktioniert.

**Zu beachten:** Heute steht die gezogene Karte in der Adresszeile. Ein Lesezeichen zeigt dann immer wieder diese alte Karte. Die Tageskarte gehört deshalb nur in den Link zum Teilen, nicht in die Adresszeile.

## 2. Sammelalbum

**Umgesetzt am 28. Dezember 2026** unter `/album/` und `/en/album/` (`site/assets/days.js`, `site/assets/album.js`).

**Ziel:** Sichtbarer Fortschritt über Wochen.

- Das Album zeigt oben „23 von 78 gesammelt“ und darunter die gesammelten Karten.
- Nach dem Umdrehen der Tageskarte steht dort kurz „Neu in deinem Album“ mit dem Stand und einem Link.
- Ist das Album voll, gibt es eine Glückwunschseite zum Teilen. Danach beginnt eine neue Runde, die alte bleibt erhalten.
- Ohne Wiederholungen ist das Album nach 78 Tageskarten voll. Bei reinem Zufall wären es im Schnitt etwa 385.

**Fertig, wenn**

- ein leeres Album nicht wie ein Fehler aussieht, sondern erklärt, wie es sich füllt,
- der Zustand jeder Karte auch für Vorleseprogramme erkennbar ist,
- alle Kartenseiten offen und verlinkt bleiben, auch für Suchmaschinen und ohne JavaScript,
- man das Album löschen kann.

**Entschieden:** Das Album zeigt nur gesammelte Karten, damit die fehlenden eine Überraschung bleiben. Zum Nachschlagen gibt es die Übersicht mit allen Karten. Der Glückwunsch steht im Album selbst statt auf einer eigenen Seite.

## 3. Album sichern

**Umgesetzt am 28. Dezember 2026.** Der Aufbau des Sicherungslinks steht in `site/assets/days.js`.

**Ziel:** Niemand verliert nach Wochen sein Album. Gehört zeitlich direkt zu Punkt 2.

- Ein Sicherungslink enthält das Album hinter dem `#`, wie heute schon die eigene Katze. Auf einem anderen Gerät geöffnet, stellt er es nach einer Rückfrage wieder her.
- Das Album hat zusätzlich ein Feld zum Einfügen des Sicherungslinks. So kommt es auch in die App auf dem Startbildschirm (Punkt 4).
- Beim Wiederherstellen werden beide Alben zusammengeführt, nichts wird überschrieben.

**Zu beachten**

- Safari löscht solche Daten nach sieben Tagen Safari-Nutzung ohne Besuch der Website. Web-Apps auf dem Startbildschirm sind davon ausgenommen ([WebKit: Tracking Prevention](https://webkit.org/tracking-prevention/), abgerufen am 28. Dezember 2026).
- Web-Apps auf dem Startbildschirm haben laut derselben Quelle einen eigenen Speicher, getrennt von Safari. Ein in Safari begonnenes Album erscheint dort also nicht von selbst.
- Eine eigene Domain wäre für den Browser eine neue Website. Vor einem Umzug braucht es einen Weg, Album und Katze mitzunehmen.

## 4. App auf dem Startbildschirm und Erinnerung

**Umgesetzt am 28. Dezember 2026** unter `/app/` und `/en/app/` (`tools/app.py`, `site/assets/app.js`). Die Kalenderdateien liegen fertig auf der Website, weil das iPhone im Browser erzeugte Dateien nicht zuverlässig öffnet.

**Ziel:** Die Seite ist morgens einen Tipp entfernt.

- Name, Symbol und Farben für den Startbildschirm hinterlegen (Web-App-Manifest), dazu eine kurze Anleitung für iPhone und Android.
- Die Anleitung führt auch durch den Umzug des Albums in die App (Punkt 3).
- Ein täglicher Kalendereintrag zum Herunterladen (`.ics`) mit wählbarer Uhrzeit. Er erinnert ohne Konto und ohne Server.
- Beides erst anbieten, wenn jemand etwa drei Karten gesammelt hat, und nie als Fenster über der Karte.

## 5. Karten in sozialen Medien teilen

**Umgesetzt am 29. Dezember 2026** (`site/assets/share.js`, `tools/previews.js`). Auf echten Geräten noch auszuprobieren.

**Ziel:** Gezogene Karten bringen neue Besucher, und die Tageskarte wird zum täglichen Beitrag. Unabhängig von den Punkten 2 bis 4, lässt sich also vorziehen.

Heute teilt der Knopf nur einen Link ohne Bild. In sozialen Medien zählt aber das Bild.

- **Bild zum Teilen:** Der Browser macht aus der Karte ein Bild mit Karte, Katzenspruch und Adresse der Website. Es gibt ein Hochformat für Storys und ein Format für Beiträge. Die eigene Katze ist mit drauf.
- **Alle Legungen:** Das gilt für die Tageskarte, frei gezogene Karten, einzelne Kartenseiten und die drei Karten. Drei Karten kommen gemeinsam auf ein Bild, mit Vergangenheit, Gegenwart und Zukunft.
- **Am Handy:** „Bild teilen“ öffnet das Teilen-Menü des Geräts. Darüber sind die installierten Apps erreichbar, zum Beispiel WhatsApp, Instagram oder TikTok.
- **Am Computer:** „Bild speichern“ und „Link kopieren“, dazu Knöpfe für einzelne Plattformen.
- **Vorschau im Link:** Jede Seite bekommt Vorschautitel und Vorschaubild (Open Graph), jede Kartenseite das Bild ihrer Karte.

**Fertig, wenn**

- Bild und Text auf Deutsch und Englisch stimmen, auch mit eigener Katze und langem Namen,
- das Teilen auf iPhone, Android und am Computer ausprobiert ist,
- überall „Bild speichern“ bleibt, wo der Browser keine Bilder teilen kann,
- vor dem Teilen zu sehen ist, ob der Name der Katze mit auf dem Bild und im Link steht, und man ihn weglassen kann.

**Zu beachten**

- Der Teil hinter dem `#` geht nicht an den Server. Die Vorschau eines Links kann deshalb weder die gezogene Karte noch die eigene Katze kennen. Bei einer einzelnen Karte hilft ein Link auf ihre Kartenseite, für die eigene Katze und drei Karten nur das geteilte Bild.
- Die Karten sind SVG-Dateien. Für Vorschaubilder braucht es PNG oder JPEG, erzeugt beim Bauen.
- Die Knöpfe sind einfache Links. Skripte oder Zählpixel der Plattformen werden nicht eingebunden, Daten gehen erst nach dem Antippen dorthin. Das gehört auch in die Datenschutzerklärung.
- Notizen aus dem Tagebuch kommen nie auf das Bild.
- Die Adressen der Teilen-Links vor der Umsetzung in den offiziellen Anleitungen der Plattformen prüfen.

**Entschieden:** Am Computer gibt es Links zu WhatsApp, Facebook und Pinterest, weitere erst bei Bedarf.

## 6. Tagebuch

**Umgesetzt am 29. Dezember 2026** (`site/assets/notes.js`, `site/assets/diary.js`). Notizen stehen im Eintrag `katzentarot-notizen`, umziehen lassen sie sich mit einer Textdatei.

**Ziel:** Das Album wird persönlich.

- Unter der „Frage an dich“ gibt es bei der Tageskarte ein kleines Notizfeld.
- Im Album stehen zu jeder gesammelten Karte Datum und Notiz.
- Ein Monatsrückblick fasst zusammen, zum Beispiel „Im Januar hattest du fünfmal Kelche“.

**Zu beachten:** Notizen können sehr persönlich sein. Sie gehören nie in geteilte Karten oder Bilder. Seit dem 29. Dezember 2026 stehen sie in der Sicherung (`site/assets/backup.js`): als Link, solange alles hineinpasst, sonst als Datei. Die Seite weist darauf hin, sie nur sich selbst zu schicken.

## 7. Belohnungen für die eigene Katze

**Umgesetzt am 29. Dezember 2026** (`site/assets/rewards.js`, gezeichnet in `tools/kit.py`). Wo die Katze auf einer Karte schon eine Krone, einen Helm oder Ähnliches trägt, bleibt der Hut weg.

**Ziel:** Etwas, auf das man hinsammelt.

- Nach 7 Karten ein Halstuch, nach 30 ein Hut, nach 78 eine goldene Kartenrückseite.
- Die Stücke wählt man auf der Seite „Meine Katze“ aus. Noch fehlende sind dort zu sehen, mit der Zahl der nötigen Karten.
- Aufwendig, weil jedes Stück zu allen Posen, Mustern und zum Kätzchen passen muss.

## 8. Besondere Tage

**Umgesetzt am 29. Dezember 2026** (`site/assets/occasions.js`, `site/assets/years.js`, `site/assets/year.js`). Die Jahreskarte ist eine der 22 großen Karten. Ab dem 25. Dezember zieht man die für das nächste Jahr.

**Ziel:** Abwechslung über das Jahr und Anlässe zum Teilen.

- Eigene Sprüche oder Kartenrückseiten, zum Beispiel zu Neujahr, Vollmond, Weltkatzentag (8. August) und Halloween.
- Zum Jahreswechsel eine Jahreskarte, die das ganze Jahr im Album steht.

## 9. Legung „Du und deine Katze“

**Umgesetzt am 29. Dezember 2026** (`site/assets/spread.js`, Texte unter `SPREAD` in `tools/texts/`, Katzentexte in den Spalten `de_cat` und `en_cat` von `data/cards.tsv`).

**Ziel:** Eine Legung, die es nur hier gibt und die zur eigenen Katze passt.

- Drei Plätze: Du, deine Katze, ihr beide. Der Platz der Katze trägt ihren Namen und einen eigenen Text.
- Der Tipp am Ende richtet sich nach der gemeinsamen Karte.
- Bei Krankheit verweist die Seite an die Tierarztpraxis.

## 10. Keltisches Kreuz

**Umgesetzt am 29. Dezember 2026** unter `/keltisches-kreuz/` und `/en/celtic-cross/`. Zehn Karten, die zweite liegt quer über der ersten. Jeder Platz hat einen kurzen Text und ein kleines Bild der Karte.

## 11. Zwei Katzen, eine Legung

**Umgesetzt am 29. Dezember 2026** unter `/zwei-katzen/` und `/en/two-cats/`. Eine Karte für jede Katze und eine für beide zusammen. Die zweite Katze steht im Eintrag `cat-2`.

## 12. Quiz „Welche Karte ist deine Katze?“

**Umgesetzt am 29. Dezember 2026** unter `/quiz/` und `/en/quiz/`. Sechs Fragen, 21 mögliche Karten, „Der Tod“ ist nicht dabei. Im Link zum Teilen steht nur das Ergebnis.

## 13. Erinnerungskarte

**Umgesetzt am 29. Dezember 2026** unter `/erinnerung/` und `/en/memorial/`. Eine ruhige Karte für eine verstorbene Katze, als Bild zum Speichern oder Teilen. Darunter steht ein Hilfsangebot, dessen Nummer hin und wieder geprüft werden sollte.

## Gilt für alle Punkte

- **Speicher:** Alle Projekte unter `schwarzf.github.io` teilen sich denselben Browserspeicher. Neue Einträge brauchen eindeutige Namen, zum Beispiel `katzentarot-album`.
- **Datenschutzerklärung:** Jeden neuen Eintrag in `data/legal/` in allen Sprachen ergänzen. Der Test in `tests/unit/site.test.js` prüft eine feste Liste von Einträgen, neue gehören auch dort hinein.
- **Tests:** Datum und Tageswechsel mit gestellter Uhr prüfen, auch die Zeitumstellung und eine zurückgestellte Uhr.
- **Erfolg:** Es gibt keine Besucherzählung. Ob mehr Besucher wiederkommen, lässt sich deshalb nur über Rückmeldungen erkennen.

## Bewusst nicht geplant

- **Serien, die bei einem verpassten Tag auf null fallen:** Sie frustrieren und passen nicht zum entspannten Ton.
- **Konten und Newsletter:** Zu viel Aufwand und zu viele persönliche Daten für den Nutzen.
- **Push-Nachrichten:** Sie bräuchten einen Server. Der Kalendereintrag erfüllt denselben Zweck.

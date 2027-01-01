# Backlog

## Offen

1. **Quiz-Short:** Kurzvideo „Welche Tarotkarte ist deine Katze?“ auf Deutsch und Englisch. Zwei Fragen aus dem Quiz im Bild, das Ergebnis gibt es auf der Website.
2. **Tagebuch teilen:** Knopf zum Teilen unter jedem Eintrag, möglichst mit Comicbild.
3. **Folgen:** Link zum YouTube-Kanal `@felinopia` im Tagebuch, als einfacher Link ohne Skripte von dort.

### Mehr Reichweite

4. **Ja-Nein-Tarot:** eigene Seite „Frag die Katze: ja oder nein?“. Die Antworten je Karte gibt es schon (`data/topics/`), und danach wird oft gesucht.
5. **Sternzeichen deiner Katze:** Geburtstag oder Tag des Einzugs eingeben, dazu kommen Sternzeichen, passende Karte und ein Bild zum Teilen.
6. **Katzen aus dem Tierheim:** Tierheime gestalten ihre Katzen als Tarotkarte und teilen das Bild, um ein Zuhause für sie zu finden. Dazu eine kurze Anleitung für Tierheime.
7. **Hintergrundbilder:** Karten, Taro und die eigene Katze als Hintergrund fürs Handy zum Herunterladen, mit kleiner Adresse am Rand.
8. **Karte zum Einbetten:** Andere Websites und Blogs zeigen „Karte des Tages“ mit einer Zeile Code und einem Link hierher, ohne Skripte und ohne Daten.
9. **Feed fürs Tagebuch:** RSS je Sprache, damit Leser und Dienste neue Einträge von selbst bekommen.
10. **Pinterest:** Hochformatbilder zu den beliebtesten Karten und Comics, jedes mit Link zur passenden Seite.
11. **Shorts auf Spanisch und Portugiesisch:** Die Einträge sind schon übersetzt. Erst wenn feststeht, wie sich mehrere Sprachen auf einem Kanal vertragen.

## Umgesetzt

Alle dreizehn Ideen vom Dezember 2026 sind umgesetzt: Karte des Tages, Sammelalbum mit Sicherung, App und Erinnerung, Teilen als Bild, Tagebuch, Belohnungen, besondere Tage mit Jahreskarte, vier Legungen, Quiz und Erinnerungskarte. Wie sie funktionieren, steht in der `README.md`.

## Leitlinien

Aus dem einmaligen Ausprobieren soll ein kleines tägliches Ritual werden: jeden Tag eine neue Karte, die ins Album kommt.

- Kein Konto, kein Server. Karten, Katzen und Notizen bleiben im Browser.
- Kein Druck: Wer einen Tag auslässt, verliert nichts. Gezählt werden gesammelte Karten, keine Serien.
- Freies Ziehen und Legungen bleiben ohne Einschränkung.
- Alles gibt es in allen Sprachen. Auch Taros Tagebuch erscheint immer in allen Sprachen zugleich.

## Entscheidungen

- **Album:** Es zeigt nur gesammelte Karten, damit die fehlenden eine Überraschung bleiben. Alle Kartenseiten bleiben offen und verlinkt.
- **Tageskarte:** Sie steht nie in der Adresszeile, sonst zeigte ein Lesezeichen morgen noch die alte Karte.
- **Sicherung:** Safari löscht gespeicherte Daten nach sieben Tagen Nutzung ohne Besuch der Website, und Apps auf dem Startbildschirm haben einen eigenen Speicher ([WebKit](https://webkit.org/tracking-prevention/), abgerufen am 28. Dezember 2026). Deshalb gibt es Link und Datei zum Umziehen.
- **Kalenderdateien** liegen fertig auf der Website, weil das iPhone im Browser erzeugte Dateien nicht zuverlässig öffnet.
- **Teilen:** Der Teil eines Links hinter dem `#` geht nicht an den Server, die Vorschau kennt also weder gezogene Karte noch eigene Katze. Notizen kommen nie auf das Bild. Plattformen sind einfache Links ohne deren Skripte, weitere erst bei Bedarf.
- **Belohnungen:** Wo die Katze schon Krone oder Helm trägt, bleibt der Hut weg.
- **Jahreskarte:** Ab dem 25. Dezember zieht man die für das nächste Jahr.
- **Erinnerungskarte:** Ohne Scherze. Das Hilfsangebot darunter hin und wieder prüfen.

## Bewusst nicht geplant

- **Serien, die bei einem verpassten Tag auf null fallen:** Sie frustrieren und passen nicht zum entspannten Ton.
- **Konten und Newsletter:** Zu viel Aufwand und zu viele persönliche Daten für den Nutzen.
- **Push-Nachrichten:** Sie bräuchten einen Server. Der Kalendereintrag erfüllt denselben Zweck.

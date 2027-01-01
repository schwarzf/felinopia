# Felinopia

Katzentarot in sechs Sprachen, live unter https://felinopia.com/. Statische Website ohne Server: Python baut die Seiten, das Programm läuft im Browser.

## Arbeitsweise

- Antworten, Dokumentation und Commits auf Deutsch, Bezeichner im Code auf Englisch.
- Direkt auf `main` arbeiten, keine Pull Requests. Jeder Push wird getestet und danach veröffentlicht. Vorher `git pull`, denn manchmal arbeiten mehrere Sitzungen am Repo.
- Zuerst den Test, dann die Änderung. Tests nie abschalten, um sie grün zu bekommen.
- Das Repo ist öffentlich: keine Zugangsdaten und keine privaten Angaben ablegen.

## Befehle

| Befehl | Zweck |
|---|---|
| `npm run check sound day` | bauen, Lint und nur die Tests dieser Themen (`tests/*/<Thema>.test.js`), für zwischendurch |
| `npm run check -- --quick` | alles außer Browsertests, etwa 10 Sekunden |
| `npm run check` | alles, etwa 75 Sekunden, vor jedem Push |
| `npm run build` | nur bauen, etwa 1 Sekunde |
| `npm run find "Karte teilen"` | einen Text in allen sechs Sprachen auf einmal finden, mit Datei und Zeile |
| `npm run diary` | Vorrat des Tagebuchs, mit `new` nächsten Eintrag anlegen, mit `look <Tag>` Comics ansehen |
| `npm run video 2027-01-03 de en` | Kurzvideo nach `.cache/video/`, etwa 45 Sekunden je Sprache |
| `npm run previews` | Vorschaubilder zum Ansehen malen. Nötig ist das nie, sie entstehen bei jeder Veröffentlichung |
| `npm run care` | was demnächst zu tun ist: Vorrat des Tagebuchs, neuere Pakete. Ohne Ausgabe ist alles gut |

Ausgegeben werden nur Fehler und je Schritt eine Zeile. In Cloud-Sitzungen findet sich der Browser von selbst, bei Bedarf vorher `npm ci` und `pip install -r tools/requirements.txt`.

## Wo steht was

| Änderung an | Datei |
|---|---|
| Texten der Seiten und Knöpfe | `tools/texts/<Sprache>.py`, immer in allen Sprachen |
| Kartentexten | `data/cards/<Sprache>.tsv`, Liebe, Beruf und Ja/Nein der großen Karten in `data/topics/` |
| Taros Tagebuch (täglicher Eintrag) | alles zu einem Tag in `data/diary/<Tag>/`: `comic.py` und ein Text je Sprache. Vorrat `tools/stock.py`, Seiten `tools/diary.py`, Baukasten für Comics `tools/ink.py` |
| Kurzvideo zum Tagebucheintrag | `short.py`, `short.json` und `music.mp3` in `data/diary/<Tag>/`, Bausteine in `video/story.py`, siehe `README.md` unter „Kurzvideo“. Die ersten drei liegen in `video/1` bis `3` |
| Langes Video, Rundgang durch die Website | `video/tour/`, `npm run video tour de` |
| Impressum, Datenschutz | `data/legal/<Sprache>/` |
| Aufbau der Seiten | `tools/pages.py`, Rahmen und Bausteine in `tools/layout.py`, dazu `quiz.py`, `memorial.py`, `app.py`, Fehlerseite in `missing.py` |
| Verhalten im Browser | `src/assets/<Seite>.js`, Übersicht in `README.md` unter „Programm“ |
| Gestaltung | `src/assets/style.css`, auch die Grundfarben (`tools/colours.py` liest sie von dort) |
| Zeichnungen | `tools/kit.py` (Baukasten), `majors.py`, `minors.py` |
| Eigener Besucherzähler (Cloudflare) | `counter/`, wird nicht über GitHub veröffentlicht, siehe `counter/README.md` |
| Browserspeicher, überholte Aufrufe | `src/assets/common.js`, nie `localStorage` direkt |
| Sitemap, Stempel für frische Dateien | `tools/finish.py` |
| Testhilfen | `tests/site.js`, im Browser `tests/browser/helpers.js` |

## Häufige Aufgaben

- **Text ändern:** `npm run find "…"` zeigt die Stelle in allen Sprachen. In `tools/texts/` steht jeder Text in jeder Sprache in derselben Zeile, dort also mit `sed -n '54p' tools/texts/*.py` lesen und gezielt ändern. Danach `npm run check -- --quick`.
- **Tagebucheintrag:** `npm run diary new`, die Vorlagen im neuen Ordner füllen (`???` muss überall weg), `npm run diary look`, `npm run check`. Dazu gehört immer ein Kurzvideo: `short.py` und `short.json` nach dem Vorbild des letzten Tages, mit `npm run video <Tag> de -- --at=2,5,9` ansehen. Stil, Figuren und offene Rätsel stehen in `README.md` unter „Taros Tagebuch“.
- **Neue Seite:** Texte als Abschnitt in Großbuchstaben in allen `tools/texts/*.py`, Aufbau in `tools/pages.py`, Skript in `src/assets/`, Test nach dem Vorbild eines vorhandenen Themas. Bei `write` nur das eigene Skript nennen, was es über `window.X` nutzt, kommt von selbst dazu.
- **Neue Legung oder neues Spiel:** zusätzlich eine Zeile unter `CHOICE` in allen `tools/texts/*.py`, dann steht die Seite in der Auswahl und gehört im Menü zu „Ziehen“. Auf die Seite selbst kommt `choose(lang,path)`. Zeichen des Menüs stehen in `tools/icons.py`.
- **Echte Website prüfen:** `gh api -X POST repos/schwarzf/felinopia/actions/workflows/live.yml/dispatches -f ref=main` geht felinopia.com in Chrome, Edge, Firefox und Safari-Technik durch (`tools/live.js`). Hier nur Chromium: `node tools/live.js`.
- **Neuer besonderer Tag:** Eintrag in `tools/occasions.py`, Spruch unter `occasions` in allen `tools/texts/*.py`.

## Regeln

- `site/` ist das Ergebnis des Baus und steht nicht in git. Nie dort ändern, sondern in `src/`, `data/` oder `tools/`.
- Speichert oder überträgt eine Funktion etwas Neues, gehört es in die Datenschutzerklärung aller Sprachen und in die Liste in `tests/unit/site.test.js`.
- Alte Links, Sicherungen und Einträge im Browserspeicher müssen lesbar bleiben.
- Karten, Katzennamen und Notizen verlassen den Browser nicht, auch nicht über die Besucherzählung.
- Tests auf der echten Website setzen vorher `localStorage.tbTrackingEnabled = 'no'`, damit sie nicht als Besuch zählen.
- Große erzeugte oder lange Dateien nicht ganz lesen: `data/cards/*.tsv`, `data/topics/*.tsv`, `tools/texts/*.py`, `majors.py`, `minors.py`. Besser mit `npm run find` oder `grep` suchen.

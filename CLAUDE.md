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
| `npm run previews` | Vorschaubilder nach Änderungen an Kartenbild, Name oder Spruch |

Ausgegeben werden nur Fehler und je Schritt eine Zeile. In Cloud-Sitzungen vorher `export BROWSER_PATH=/opt/pw-browsers/chromium_headless_shell` und bei Bedarf `npm ci` und `pip install -r tools/requirements.txt`.

## Wo steht was

| Änderung an | Datei |
|---|---|
| Texten der Seiten und Knöpfe | `tools/texts/<Sprache>.py`, immer in allen Sprachen |
| Kartentexten | `data/cards/<Sprache>.tsv`, Liebe, Beruf und Ja/Nein der großen Karten in `data/topics/` |
| Taros Tagebuch (täglicher Eintrag) | Texte `data/diary/<Sprache>/<Tag>.md`, immer alle sechs Sprachen, Comics `tools/comics.py`, Seiten `tools/diary.py`, Ablauf in `README.md` |
| Impressum, Datenschutz | `data/legal/<Sprache>/` |
| Aufbau der Seiten | `tools/pages.py`, Rahmen und Bausteine in `tools/layout.py`, dazu `quiz.py`, `memorial.py`, `app.py`, Fehlerseite in `missing.py` |
| Verhalten im Browser | `src/assets/<Seite>.js`, Übersicht in `README.md` unter „Programm“ |
| Gestaltung | `src/assets/style.css` |
| Zeichnungen | `tools/kit.py` (Baukasten), `majors.py`, `minors.py` |
| Eigener Besucherzähler (Cloudflare) | `counter/`, wird nicht über GitHub veröffentlicht, siehe `counter/README.md` |
| Sitemap, Stempel für frische Dateien | `tools/finish.py` |
| Testhilfen | `tests/site.js`, im Browser `tests/browser/helpers.js` |

## Regeln

- `site/` ist das Ergebnis des Baus und steht nicht in git. Nie dort ändern, sondern in `src/`, `data/` oder `tools/`.
- Speichert oder überträgt eine Funktion etwas Neues, gehört es in die Datenschutzerklärung aller Sprachen und in die Liste in `tests/unit/site.test.js`.
- Alte Links, Sicherungen und Einträge im Browserspeicher müssen lesbar bleiben.
- Karten, Katzennamen und Notizen verlassen den Browser nicht, auch nicht über die Besucherzählung.
- Tests auf der echten Website setzen vorher `localStorage.tbTrackingEnabled = 'no'`, damit sie nicht als Besuch zählen.
- Große erzeugte oder lange Dateien nicht ganz lesen: `data/cards/*.tsv`, `data/topics/*.tsv`, `tools/comics.py`, `tools/texts/*.py`, `majors.py`, `minors.py`. Besser gezielt suchen.

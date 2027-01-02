# Felinopia

Das Katzentarot unter [felinopia.com](https://felinopia.com/): Tarot mit Katzen in sechs Sprachen (Deutsch, Englisch, Französisch, Spanisch, brasilianisches Portugiesisch, Italienisch), mit hellem und dunklem Modus.

Adresse: https://felinopia.com/ (weitere Sprachen: `/en/`, `/fr/`, `/es/`, `/pt/`, `/it/`). Früher lag es unter https://schwarzf.github.io/katzentarot/, siehe „Alte Adresse“.

## Aufbau

- `src/`: alles, was unverändert auf die Website kommt: Programm, Gestaltung, Schrift, Töne und fertige Bilder.
- `site/`: die gebaute Website. Sie entsteht bei jedem Bau neu und steht nicht in git. Jeder Push auf `main` baut, prüft und veröffentlicht sie über GitHub Pages.
- `data/cards/`: Namen und Texte aller 78 Karten, je Sprache eine Tabelle (Tabulator-getrennt): Katzenspruch, Kurzdeutung, ausführliche Deutung, eine Frage, ein Text über die Katze für die Legung „Du und deine Katze“ und einer über zwei Katzen.
- `data/topics/`: zu den 22 großen Karten je ein Text über Liebe und Beruf und eine Antwort auf Ja-oder-Nein-Fragen. Sie stehen nur auf der Seite der Karte.
- `tools/`: zeichnet die Karten. `kit.py` enthält Posen, Fellfarben, Symbole und Kulissen, `majors.py` die großen und `minors.py` die kleinen Arkana.
- `tools/build.py` baut alles. `pictures.py` schreibt die Bilder, `pages.py` die Seiten mit dem Rahmen aus `layout.py`, `finish.py` Sitemap und Stempel, `deck.py` verbindet Texte und Zeichnungen.
- `tools/texts/`: alle Texte der Seiten, je Sprache eine Datei. Unter `LABELS` stehen dort auch die kurzen Texte, die erst im Browser erscheinen, geordnet nach Skript. Fehlt in einer Sprache etwas, bricht der Bau ab. Jeder Text steht in allen Sprachen in derselben Zeile, `npm run find "…"` zeigt eine Stelle in allen zugleich.
- `tools/previews.js`: malt die Vorschaubilder für Links in sozialen Medien in die gebaute Website. Sie entstehen bei jeder Veröffentlichung neu (etwa zehn Sekunden) und stehen deshalb nicht in git. Fehlt zu einer Seite das Bild, wird nicht veröffentlicht. `npm run previews` malt sie zum Ansehen nach `site/assets/previews/`.
- `tools/occasions.py`: besondere Tage. Ein neuer braucht dort einen Eintrag mit Datum und Rückseite und in allen `tools/texts/*.py` einen Spruch unter `occasions`.
- `tools/colours.py`: liest die Grundfarben aus `style.css`. Nur dort werden sie geändert.
- `tools/app.py`: App auf dem Startbildschirm und Kalenderdateien für die tägliche Erinnerung. Die Symbole zeichnet `npm run icons` aus `favicon.svg`, das ist nur nach einer Änderung am Gesicht nötig.
- `data/legal/`: Impressum und Datenschutzerklärung je Sprache. `tools/legal.py` setzt die Angaben des Betreibers aus `data/operator.json` ein. Neue Funktionen, die Daten speichern oder übertragen, gehören auch dort hinein. In `operator.json` steht auch die Adresse der Ko-fi-Seite (`kofi`). Der Link dorthin steht im Fuß und im Feld zum Teilen, bewusst nicht auf der Erinnerungskarte.
- `tests/`: Prüfungen ohne Browser (`unit`) und im Browser (`browser`), je Datei ein Thema.

### Sprache beim Ankommen

Wer `felinopia.com` von außen öffnet, kommt zur Startseite in der Sprache des Browsers (`ARRIVAL` in `tools/layout.py`), ohne passende Sprache zur englischen. Eine selbst gewählte Sprache geht vor (Local Storage, `language`). Alle anderen Adressen leiten nie weiter. Suchmaschinen sind ausgenommen: Googles Browser ist auf Englisch eingestellt und sähe die deutsche Startseite sonst nie.

### Eine weitere Sprache

1. `tools/texts/<Sprache>.py`, `data/cards/<Sprache>.tsv`, `data/topics/<Sprache>.tsv` und `data/legal/<Sprache>/` nach dem Vorbild einer vorhandenen Sprache anlegen.
2. Das Kürzel in `LANGS` in `tools/texts/__init__.py` ergänzen.

Sprachauswahl, Vorschaubilder, Sitemap, Verweise für Suchmaschinen, App und Kalenderdateien entstehen von selbst, und die Tests prüfen die neue Sprache mit. Die Kartenschrift Federo enthält nicht alle Buchstaben, zum Beispiel fehlen polnische und türkische.

### Programm

Die Skripte teilen sich nur, was sie an `window` hängen. Jede Seite nennt in `tools/` nur ihr eigenes Skript. `tools/scripts.py` liest aus `window.Days`, `window.Page` und so weiter heraus, was es braucht, und lädt es in der richtigen Reihenfolge davor.

| Datei | Aufgabe | bietet |
|---|---|---|
| `common.js` | Browserspeicher lesen und schreiben, auch wenn er gesperrt ist, und überholte Aufrufe erkennen | `Common` |
| `page.js` | auf jeder Seite: Hell und Dunkel, Links teilen, Adressen, Datum | `Page` |
| `own.js` | Felder der eigenen Katzen, auf jeder Seite mit `own_panel` | |
| `deck-<Sprache>.js` | Kartentexte, erzeugt | `DECK` |
| `labels-<Sprache>.js` | kurze Texte für die Skripte, erzeugt | `LABELS` |
| `cat.js` | eigene Katze: Farben, Muster, Speicher, Link | `OwnCat` |
| `days.js` | Karte des Tages, Album und Sicherungslink im Speicher | `Days` |
| `notes.js` | Notizen je Tag | `Notes` |
| `backup.js` | Sicherung von Album, Notizen, Jahreskarten und eigenen Katzen als Link oder Datei | `Backup` |
| `rewards.js` | Belohnungen fürs Sammeln und die gewählte Kartenrückseite | `Rewards` |
| `occasions.js` | Besondere Tage mit eigenem Spruch und eigener Rückseite, auch Vollmond | `Occasions` |
| `years.js` | Jahreskarten | `Years` |
| `sound.js` | Miauen abspielen | `Meow` |
| `picture.js` | malt aus den Karten ein Bild zum Teilen | `Picture` |
| `share.js` | Feld zum Teilen: Bild, Link und Plattformen | `Sharing` |
| `stats.js` | Eigene Besucherzählung, nur auf felinopia.com, und ihr Schalter in der Datenschutzerklärung | |
| `draw.js` | Gemeinsames beim Ziehen: Karte zeigen, Tonschalter, frühes Tippen | `Draw` |
| `home.js`, `spread.js`, `overview.js`, `album.js` mit `diary.js` und `safe.js`, `card.js`, `editor.js`, `year.js`, `app.js` | je eine Seite: Startseite, Legungen, Übersicht, Album, einzelne Karte, „Meine Katze“, Jahreskarte, App und Erinnerung | |

`cat.js`: Die eigene Katze (Farben, Muster, Speicher, Link). Sie färbt die Vorlagen aus `site/cards/own/` im Browser ein. Welche Katze einer Karte ersetzt wird, steht unter `MAIN` in `majors.py` und `minors.py`. Muster, Langhaar und runde Kätzchenaugen sind Ebenen (`class="l-…"`) aus `tools/kit.py`, die `cat.js` ein- und ausblendet. Auf den Karten in `FREE` (`tools/pictures.py`) ist ein Kätzchen im Ganzen kleiner.

Beim Bau entstehen dazu `deck-*.js`, `labels-*.js`, `letters.json`, `favicon.svg`, `own-cat.svg`, `treat-cat.svg` und die `.webmanifest`-Dateien. Der Bau setzt auch den Stempel `?v=…`, damit Browser keine alten Dateien verwenden.

Einmalig einrichten:

```bash
npm ci
```

```bash
pip install -r tools/requirements.txt
```

Bauen und lokal ansehen:

```bash
npm run build
```

```bash
python3 -m http.server -d site 8000
```

## Taros Tagebuch

Unter `/taros-tagebuch/` erscheint jeden Morgen gegen 6 Uhr ein Eintrag mit Comic, in allen sechs Sprachen zugleich.

- **Vorrat:** Je Tag ein Ordner `data/diary/<Tag>/` mit dem Comic (`comic.py`), einem Text je Sprache (`de.md`, …: Titel und Beschreibung im Kopf, darunter Absätze, Listen und Bilder). Fehlt eine Sprache oder ist sie anders aufgebaut als die deutsche, bricht der Bau ab. Ein Eintrag erscheint ab 5:30 Uhr deutscher Zeit an seinem Tag. Ist der Vorrat leer, erscheint nichts Neues. `npm run diary` zeigt, wie lange er reicht, und unter fünf Tagen legt `care.yml` ein Issue an. Im Repo sind künftige Einträge schon lesbar.
- **Bilder im Text:** Eine Zeile `! Bildunterschrift | Beschreibung für Vorleser | Wort im Bild | …` setzt das nächste Bild an diese Stelle, zwei Zeilen hintereinander setzen zwei Bilder nebeneinander.
- **Comic:** In `comic.py` steht `CARD` für die Tarotkarte des Tages, `comic(w)` zeichnet die Bilder für alle Sprachen. `tools/ink.py` ist der Baukasten: Tuschestil, Taro (schwarz), Nachbarskater Knödel (weiß), Möbel. Lange Wörter werden von selbst kleiner. Von Menschen sieht man nur Beine und Hände, man erkennt sie an den Füßen: Mama rote Schuhe, Papa graue Socken mit Loch, Ben gelbe Socken, Lotte Ringelsocken, Oma Hausschuhe mit Bommel.
- **Übersetzung:** Frei nacherzählen, einfach und lustig. Taro, Ben, Lotte und Onkel Rolf behalten ihre Namen. Knödel heißt Dumpling, Gnocchi, Albóndigo, Bolinho, Gnocco. Unter das Sofa gerutscht ist das letzte T (en, fr, es), das Hütchen auf dem ô (pt) oder der Rest des Namens (it).
- **Neuer Eintrag:** `npm run diary new` legt den nächsten Ordner mit Vorlagen und der nächsten Karte an. Texte und Comic füllen, mit `npm run diary look` ansehen (auch wenn noch Sprachen fehlen), dann `npm run check`, Push. Solange irgendwo `???` steht, bricht der Bau ab. Die Tests bauen auch alle künftigen Einträge.
- **Probelesen:** `DIARY_NOW=2027-01-13T12:00 npm run build` baut die Website mit dem Stand dieses Tages.
- **Morgenlauf:** `.github/workflows/morning.yml` startet nachts, wartet bis 5:45 Uhr und stößt dann `pages.yml` an, falls ein fälliger Eintrag noch nicht online ist. GitHub lässt geplante Läufe oft aus, deshalb gibt es bis zum Vormittag viele Versuche.
- **Fortsetzung:** Karten der Reihe nach, jede einmal. Offene Rätsel: Wo ist das letzte T von „Tarot“ (Eintrag 1)? Was ist in Omas neunter Kiste, auf der „Erst im Frühling“ steht (12. Januar)? Im Kurzvideo vom 12. Januar bittet Taro um Vermutungen in den Kommentaren auf YouTube: Die lustigsten greift er einige Tage später in einem Eintrag auf, ohne Namen der Zuschauer.

## Kurzvideo

`npm run video 2 de en` baut aus `video/2/` ein Hochkantvideo zu einem Eintrag, 30 Sekunden, nach `.cache/video/`. Es kommt nicht auf die Website. `npm run video 2 de -- --at=3,25` malt nur einzelne Sekunden. Nötig ist `ffmpeg`.

Je Film ein Ordner: `words.json` (Wörter je Sprache), `sprites.py` (Zeichnungen aus `tools/ink.py`), `scenes.js` (Szenen und Bewegung), `sound.json` (Miauen und Rauschen) und `music.mp3`. Abspann mit Adresse, Schrift und Hilfen für Bewegungen stehen für alle in `film.html`. Film 1 gehört zum 31. Dezember, Film 2 zum 1. Januar, Film 3 zum 2. Januar. Unten und rechts bleibt Platz für die Knöpfe von YouTube.

**Zu jedem Tagebucheintrag ab dem 3. Januar 2027 gehört ein Kurzvideo**, es liegt beim Eintrag in `data/diary/<Tag>/`: `npm run video 2027-01-03 de en`.

- `short.py`: die Szenen, zusammen 24 Sekunden. Bausteine und Bewegungen erklärt `video/story.py`, gezeichnet wird wie im Comic.
- `short.json`: je Sprache Titel und Beschreibung für YouTube und alle Wörter im Bild. `meow` sagt, bei welchen Sekunden die Karte des Tages miaut.
- `music.mp3`: 30 Sekunden ohne Gesang.
- Erste Szene: eine Frage oder Behauptung, die neugierig macht. Danach fünf kurze Szenen mit wenigen Wörtern, am Ende eine Pointe.
- Auf YouTube erscheint Deutsch um 7:30 Uhr und Englisch um 19 Uhr desselben Tages.

`video/meme/` ist ein Meme aus dem ersten Kurzvideo (`npm run video meme en`, 14 Sekunden, 4:5): weiße Zeile oben, Adresse nur klein am Rand, kein Abspann.

`video/hase/` ist ein einzelnes Kurzvideo ohne Tagebucheintrag: „Lottes Hase“ (`npm run video hase de en`, 22,5 Sekunden). `film.json` legt dafür Länge und Dauer der Szenen fest. Der echte Hase liegt in den Szenen mit Bett von Anfang an darunter, das Schnurren am Schluss steckt in `music.mp3`.

`video/4/` ist die Kurzfassung des Rundgangs, mit denselben Dateien. `picture()` zeigt dort Karten, die `node video/tour/capture.js de` vorher fotografiert hat.

Der lange Rundgang durch die Website (`npm run video tour de en`, gut drei Minuten, Querformat) liegt in `video/tour/`. `film.json` legt Größe und Länge fest, `capture.js` fotografiert vorher die gebaute Website. Für eine weitere Sprache genügen ihre Wörter in `words.json`. `--keep` nimmt die vorhandenen Aufnahmen.

## Suchmaschinen

- **Kopfdaten:** Titel, Beschreibung, kanonische Adresse, Sprachverweise und strukturierte Daten entstehen in `tools/layout.py` und `tools/pages.py`.
- **Sitemap:** Sie nennt zu jeder Seite, wann sich ihr Inhalt geändert hat, und als Kommentar eine Prüfzahl dieses Inhalts. Bei der Veröffentlichung vergleicht der Bau mit der Sitemap, die gerade online ist. Google wertet das nur aus, solange es stimmt. Lokal gebaut steht überall jetzt.
- **IndexNow:** Nach jeder Veröffentlichung meldet `tools/indexnow.py` die geänderten Seiten an Bing, Yandex, Naver, Seznam und Yep. Der Nachweis dafür ist die Textdatei mit dem langen Namen in `src/`. Google nimmt nicht teil und liest die Sitemap über die Search Console.

## Geschwindigkeit

- **Nichts springt:** Was erst die Skripte füllen, hält seinen Platz vorher frei. `tests/browser/speed.test.js` misst das mit verspäteten Skripten.
- **Nächste Seite:** Zeigt oder tippt jemand auf einen Link, holt der Browser die Seite schon vorab (`AHEAD` in `tools/layout.py`).
- **Ausprobiert und verworfen:** Die Schrift der Überschriften vorab zu laden, verzögerte auf langsamen Handys das erste Bild.

## Besucherzählung

`src/assets/stats.js` meldet dem eigenen Zähler (`counter/`, läuft bei Cloudflare) jeden Seitenaufruf über ein unsichtbares Bild, auf allen Seiten außer Album und Erinnerungskarte (`counted=False` in `tools/`). Übertragen werden nur die Seite und der Name der Website, von der jemand kommt. Bildschirmgröße, Zeitzone und Ähnliches liest die Seite bewusst nicht aus, dafür könnte nach § 25 TDDDG eine Einwilligung nötig sein. `tests/browser/stats.test.js` prüft, dass nichts anderes hinausgeht. Wer der Zählung in der Datenschutzerklärung widerspricht (Eintrag `tbTrackingEnabled`, Name vom früheren Dienst Trackboxx), meldet nichts mehr.

## Fehlerseite und Titel

`tools/missing.py` baut `404.html`. GitHub Pages zeigt sie unter jeder Adresse, die es nicht gibt. Sie enthält alle Sprachen, `src/assets/missing.js` zeigt die zur Adresse passende, sonst die des Browsers.

Titel sind höchstens 60 Zeichen lang, Beschreibungen höchstens 160. Wird es mehr, lässt `shorten` in `tools/layout.py` den Namen der Website und den letzten Satz weg.

## Alte Adresse

Im Repo `katzentarot` liegt für jede alte Seite eine Weiterleitung auf dieselbe Seite hier. Sie entsteht aus der gebauten Website (vorher bauen) und muss bestehen bleiben, denn alte Links und Lesezeichen gibt es weiter:

```bash
python3 tools/old_address.py ../katzentarot/site
```

Was der Browser unter der alten Adresse gespeichert hat, wird bewusst nicht mitgenommen. Die Einträge im Browserspeicher und die Kennung im Kalender (`tools/app.py`) behalten ihre Namen, damit Gespeichertes erhalten bleibt und nichts doppelt entsteht.

Die Adresse steht in `tools/address.py`, `src/assets/picture.js`, `src/assets/stats.js` und `tests/site.js`. Eingetragen ist die Domain in den Einstellungen des Repos unter „Pages“, eine Datei `CNAME` ist dafür nicht nötig.

## Tests

```bash
npm run check
```

prüft alles: Bau, ESLint (JavaScript, CSS, JSON), Ruff (Python), Vorschaubilder und Tests. Gezeigt werden nur Fehler und je Schritt eine Zeile. `npm run check sound day` beschränkt die Tests auf diese Themen, `npm run check -- --quick` lässt die Browsertests weg.

Dasselbe läuft bei jedem Push, die Browsertests in Chromium, WebKit (Safari) und Firefox, jeweils auf drei Rechner verteilt. Schlägt etwas fehl, wird nicht veröffentlicht.

Lokal gilt Chromium. `BROWSER=webkit` oder `BROWSER=firefox` wählt einen anderen Browser. Fehlt er, einmalig `npx playwright install chromium` ausführen oder mit `BROWSER_PATH` einen schon installierten angeben. Den Browser von Cloud-Sitzungen findet `tools/browser.js` selbst.

## Pflege

`.github/workflows/care.yml` schaut täglich nach dem Vorrat des Tagebuchs und am Ersten des Monats nach neueren Paketen und Sicherheitslücken. Ist etwas zu tun, legt es ein Issue an und schließt es wieder, sobald es erledigt ist. Lokal zeigt `npm run care` dasselbe.

## Funktionen

Besucher können ihre eigene Katze zusammenstellen, sie ersetzt dann auf jeder Karte die Hauptkatze.

Die erste Karte, die man an einem Tag auf der Startseite umdreht, ist die Karte des Tages (`src/assets/days.js`). Sie gilt bis Mitternacht, danach zieht man frei.

Alle Karten des Tages kommen ins Sammelalbum unter `/album/`. Es zeigt nur gesammelte Karten, die Übersicht unter `/karten/` alle. Alte Links mit `karten/#album` leitet `overview.js` weiter. Nach 78 verschiedenen Karten ist es voll, dann beginnt eine neue Runde. Eine Sicherung bringt Karten, Notizen, Jahreskarten und die eigenen Katzen auf ein anderes Gerät: als Link, solange alles hineinpasst, sonst als Datei. Ihr Aufbau steht in `src/assets/backup.js` und `days.js` und muss lesbar bleiben, weil Leute alte Links und Dateien aufheben. Leitlinien und Entscheidungen stehen in `BACKLOG.md`.

Legungen gibt es vier: `/drei-karten/`, `/du-und-deine-katze/`, `/zwei-katzen/` und `/keltisches-kreuz/` mit zehn Karten. Alle laufen mit `src/assets/spread.js`, ihre Plätze und Texte stehen unter `SPREAD` in `tools/texts/`. Für `/zwei-katzen/` lässt sich unter `/meine-katze/#2` eine zweite Katze gestalten, die Texte über beide stehen in der Spalte `both` von `data/cards/`. Das Quiz unter `/quiz/` steht mit Fragen und Ergebnissen in `tools/quiz.py`: Jede Karte hat eine Antwortfolge, `src/assets/match.js` wählt die ähnlichste. Die Erinnerungskarte unter `/erinnerung/` steht in `tools/memorial.py`. Sie bleibt bewusst ohne Scherze, speichert nichts und ist nur auf `/meine-katze/` verlinkt. Beim Umdrehen miaut es leise, solange man den Ton nicht ausschaltet, abgespielt von `src/assets/sound.js`.

## Töne

Es gibt 26 Töne in `src/assets/meows/`: einen für jede große Karte und einen je Farbe. `python3 tools/sounds.py [Name …]` mischt sie neu (braucht numpy und ffmpeg), nur `02-hohepriesterin.mp3` ist fertig abgelegt. Die Aufnahmen in `data/meows/` stammen von Wikimedia Commons und sind frei nutzbar (CC0 oder gemeinfrei):

| Datei | Aufnahme |
|---|---|
| `kaetzin` | [Maullido de gata hembra](https://commons.wikimedia.org/wiki/File:Maullido_de_gata_hembra.ogg), George Miquilena, CC0 |
| `siam` | [Meow of a Siamese cat](https://commons.wikimedia.org/wiki/File:Meow_of_a_Siamese_cat_-_freemaster2.wav), freemaster2, CC0 |
| `griechin` | [νιαούρισμα](https://commons.wikimedia.org/wiki/File:2015-11-24.%CE%BD%CE%B9%CE%B1%CE%BF%CF%8D%CF%81%CE%B9%CF%83%CE%BC%CE%B1.%CE%9D%CE%B9%CE%AC%CE%BF%CF%85.noise_reduced.flac), Tsester, CC0 |
| `frage`, `gruss`, `murmeln`, `ruf` | [NoTrip](https://commons.wikimedia.org/wiki/File:NoTrip.ogg), Heismark, gemeinfrei |
| `klage`, `lang` | [GettingOutImpatient](https://commons.wikimedia.org/wiki/File:GettingOutImpatient.ogg), Heismark, gemeinfrei |
| `bitte`, `hoch` | [Meow of a pleading cat](https://commons.wikimedia.org/wiki/File:Meow_of_a_pleading_cat.oga), Heismark, gemeinfrei |
| `schnurren` | [Whiskers' purr](https://commons.wikimedia.org/wiki/File:Whiskers%27_purr_edit.ogg), gemeinfrei |

## Speicher und Lizenzen

Karten, Notizen, Katzen und Einstellungen bleiben im Browser. Die vollständige Liste steht in der Datenschutzerklärung (`data/legal/`), ein Test achtet darauf, dass kein bekannter Eintrag fehlt. Beim Teilen stehen Karte und Katze im Link hinter dem `#`. Die Schrift Federo steht unter der SIL Open Font License und wird mitgeliefert.

# Katzentarot

Tarot mit Katzen, auf Deutsch und Englisch, mit hellem und dunklem Modus.

Adresse: https://schwarzf.github.io/katzentarot/ (Englisch: `/en/`)

## Aufbau

- `site/`: die fertige Website. Jeder Push auf `main` veröffentlicht diesen Ordner über GitHub Pages.
- `data/cards.tsv`: Namen, Katzenspruch und Deutung aller 78 Karten in beiden Sprachen (Tabulator-getrennt).
- `tools/`: zeichnet die Karten. `kit.py` enthält Posen, Fellfarben, Symbole und Kulissen, `majors.py` die großen und `minors.py` die kleinen Arkana.
- `site/assets/app.js`: Karten ziehen und Hell-Dunkel-Umschalter.

Erzeugt und nicht von Hand zu ändern: `site/cards/`, `site/assets/deck.js`, `site/karten/` und `site/en/cards/`. Nach einer Änderung an `data/` oder `tools/` neu bauen und mit einchecken:

```bash
pip install -r tools/requirements.txt
```

```bash
python3 tools/build.py
```

Lokal ansehen:

```bash
python3 -m http.server -d site 8000
```

## Stand

Alle 78 Karten sind da. Die Seite steht auf `noindex`, bis Impressum und Datenschutzerklärung vorhanden sind.

Gespeichert wird nur die Wahl zwischen hell und dunkel, und zwar im Browser. Die Schrift Federo steht unter der SIL Open Font License und wird mitgeliefert.

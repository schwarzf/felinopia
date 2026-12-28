# Katzentarot

Tarot mit Katzen, auf Deutsch und Englisch, mit hellem und dunklem Modus.

Adresse: https://schwarzf.github.io/katzentarot/ (Englisch: `/en/`)

## Aufbau

- `site/`: die fertige Website. Jeder Push auf `main` veröffentlicht diesen Ordner über GitHub Pages.
- `site/assets/app.js`: Karten ziehen, Kartentexte in beiden Sprachen, Hell-Dunkel-Umschalter.
- `site/cards/`: Kartenbilder als SVG. Nicht von Hand ändern, sie werden erzeugt.
- `tools/build_cards.py`: zeichnet die Karten. Aufruf: `python3 tools/build_cards.py`

Lokal ansehen:

```bash
python3 -m http.server -d site 8000
```

## Stand

Testversion mit vier von 78 Karten. Die Seite steht auf `noindex`, bis Impressum und Datenschutzerklärung vorhanden sind.

Gespeichert wird nur die Wahl zwischen hell und dunkel, und zwar im Browser. Die Schrift Federo steht unter der SIL Open Font License und wird mitgeliefert.

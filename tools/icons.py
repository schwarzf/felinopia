"""Zeichen für Menü und Kopfzeile, als Linien in der Farbe der Schrift."""
PATHS=dict(
 draw='<rect x="4" y="5" width="10" height="15" rx="1.6" transform="rotate(-8 9 12)"/><path d="m13 4.6 5.4 1.2a1.4 1.4 0 0 1 1 1.7L16.6 19"/>',
 diary='<path d="M4 5.5C7 4.5 10 5 12 6.5 14 5 17 4.5 20 5.5V19c-3-1-6-.5-8 1-2-1.5-5-2-8-1zM12 6.5V20"/>',
 cards='<path d="M4 4h6.5v7H4zM13.5 4H20v7h-6.5zM4 13.5h6.5v7H4zM13.5 13.5H20v7h-6.5z"/>',
 album='<path d="m12 4 2.4 5 5.5.7-4 3.8 1 5.5-4.9-2.7L7.1 19l1-5.5-4-3.8 5.5-.7z"/>',
 cat='<path d="m5 4 3.6 3.2a9 9 0 0 1 6.8 0L19 4v9a7 7 0 0 1-14 0zM9.3 12v.8M14.7 12v.8m-3.7 2.7 1 .8 1-.8"/>',
 globe='<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c5 5 5 12 0 17-5-5-5-12 0-17"/>',
 moon='<path d="M19.5 14.5a8 8 0 0 1-10-10 8 8 0 1 0 10 10z"/>',
 sun='<circle cx="12" cy="12" r="4"/><path d="M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6 7 7m10 10 1.4 1.4m0-12.8L17 7M7 17l-1.4 1.4"/>',
)
def icon(name): return f'<svg class="icon {name}" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">{PATHS[name]}</svg>'

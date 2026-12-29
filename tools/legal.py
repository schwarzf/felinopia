"""Impressum und Datenschutzerklärung auf Deutsch und Englisch. Angaben stehen in data/operator.json."""
import html,json
from basis import ROOT

O={k:html.escape(v.strip()) for k,v in json.loads((ROOT/'data/operator.json').read_text(encoding='utf-8')).items()}
assert all(O.get(k) for k in ('name','street','city','email')), 'data/operator.json ist unvollständig'
MAIL=f'<a href="mailto:{O["email"]}">{O["email"]}</a>'
def address(country): return f'<address>{O["name"]}<br>{O["street"]}<br>{O["city"]}<br>{country}</address>'

IMPRINT_DE=f'''<h1>Impressum</h1>
<h2>Angaben gemäß § 5 DDG</h2>
{address('Deutschland')}
<p>E-Mail: {MAIL}</p>
<h2>Verantwortlich für den Inhalt gemäß § 18 Abs. 2 MStV</h2>
<p>{O['name']}, Anschrift wie oben</p>
<h2>Zur Unterhaltung</h2>
<p>Das Katzentarot ist ein Spiel. Die Karten sagen nicht die Zukunft voraus und ersetzen keinen Rat von Fachleuten, etwa bei Fragen zu Gesundheit, Recht oder Geld.</p>
<h2>Schrift</h2>
<p>Die Schrift Federo stammt von Cyreal und steht unter der <a href="../assets/federo-LICENSE.txt">SIL Open Font License 1.1</a>.</p>
<p>Stand: 28. Dezember 2026</p>'''

IMPRINT_EN=f'''<h1>Legal notice</h1>
<h2>Information according to § 5 DDG (German law)</h2>
{address('Germany')}
<p>Email: {MAIL}</p>
<h2>Responsible for the content according to § 18 (2) MStV</h2>
<p>{O['name']}, address as above</p>
<h2>For entertainment</h2>
<p>Cat Tarot is a game. The cards do not predict the future and are no substitute for professional advice, for example on health, legal or financial questions.</p>
<h2>Typeface</h2>
<p>The typeface Federo is by Cyreal and is licensed under the <a href="../../assets/federo-LICENSE.txt">SIL Open Font License 1.1</a>.</p>
<p>This is a translation. The <a href="../../impressum/" hreflang="de">German version</a> is the binding one.</p>
<p>Last updated: 28 December 2026</p>'''

PRIVACY_DE=f'''<h1>Datenschutzerklärung</h1>
<p>Kurz gesagt: Das Katzentarot läuft in deinem Browser. Welche Karten du ziehst, erfahre ich nicht. Es gibt keine Cookies, keine Besucherzählung und keine Werbung. Beim Aufruf der Seite speichert der Hoster GitHub deine IP-Adresse.</p>
<h2>Verantwortlich</h2>
{address('Deutschland')}
<p>E-Mail: {MAIL}</p>
<h2>Aufruf der Seite</h2>
<p>Diese Website liegt bei GitHub Pages. Anbieter ist GitHub B.V., Prins Bernhardplein 200, 1097 JB Amsterdam, Niederlande, zusammen mit GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA.</p>
<p>Wenn du eine Seite aufrufst, überträgt dein Browser technisch notwendige Daten an GitHub. Dazu gehören deine IP-Adresse, die aufgerufene Adresse, der Zeitpunkt und Angaben zu deinem Browser. Ohne diese Daten lässt sich die Seite nicht anzeigen. GitHub speichert die IP-Adresse nach <a href="https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection">eigenen Angaben</a> aus Sicherheitsgründen. Ich habe keinen Zugriff auf diese Protokolle.</p>
<p>Rechtsgrundlage ist Artikel 6 Absatz 1 Buchstabe f der Datenschutz-Grundverordnung (DSGVO). Mein berechtigtes Interesse ist, die Website sicher und zuverlässig anzubieten.</p>
<p>Eine feste Speicherdauer für diese Protokolle nennt GitHub nicht. Mehr dazu steht in der <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">Datenschutzerklärung von GitHub</a>.</p>
<h2>Übertragung in die USA</h2>
<p>GitHub verarbeitet Daten auch in den USA. Nach eigenen Angaben ist GitHub nach dem Datenschutzrahmen zwischen der EU und den USA (EU-U.S. Data Privacy Framework) zertifiziert und nutzt außerdem die Standardvertragsklauseln der EU-Kommission.</p>
<h2>Gezogene Karten</h2>
<p>Dein Browser mischt und zieht die Karten auf deinem Gerät. Frei gezogene Karten stehen in der Adresszeile hinter dem Zeichen #, ebenso die Karten aus den Legungen. Diesen Teil der Adresse überträgt der Browser nicht an den Server. Er lädt aber die Bilder der Karten von GitHub, und diese Abrufe können dort zusammen mit deiner IP-Adresse protokolliert werden. Die Karten können außerdem im Verlauf deines Browsers stehen. Wenn du den Link verschickst, sehen die Empfänger die Karten. Deine Antworten im Quiz wertet der Browser auf deinem Gerät aus. Sie werden weder gespeichert noch übertragen, in der Adresse steht nur die Karte, die dabei herauskommt.</p>
<h2>Karte des Tages</h2>
<p>Die erste Karte, die du an einem Tag auf der Startseite umdrehst, merkt sich dein Browser zusammen mit dem Datum auf deinem Gerät (Local Storage, Eintrag „katzentarot-album“). Er wird nicht übertragen. Auch frühere Tageskarten bleiben gespeichert: Daraus entsteht dein Sammelalbum, und keine Karte wiederholt sich, bevor alle 78 da waren. Der Eintrag bleibt, bis du dein Album oder die Websitedaten in deinem Browser löschst. Die Speicherung ist nötig, damit deine Karte des Tages bis Mitternacht dieselbe bleibt und dein Album sich füllt (§ 25 Absatz 2 Nummer 2 TDDDG).</p>
<h2>Jahreskarte</h2>
<p>Ziehst du eine Jahreskarte, merkt sich dein Browser das Jahr und die Karte (Local Storage, Eintrag „katzentarot-jahreskarten“). Der Eintrag wird nicht übertragen. Er bleibt, bis du dein Album oder die Websitedaten in deinem Browser löschst. Die Speicherung ist nötig, damit du deine Karte das ganze Jahr wiederfindest (§ 25 Absatz 2 Nummer 2 TDDDG).</p>
<h2>Notizen und Tagebuch</h2>
<p>Schreibst du eine Notiz zu deiner Karte des Tages, speichert dein Browser sie mit dem Datum auf deinem Gerät (Local Storage, Eintrag „katzentarot-notizen“). Sie wird nicht übertragen und steht weder in geteilten Karten noch auf Bildern, nur in deiner eigenen Sicherung. Wer dein Gerät benutzt, kann sie aber lesen. Sie bleibt, bis du sie leerst, dein Album oder die Websitedaten in deinem Browser löschst. Die Speicherung ist nötig, damit du deine Notizen wiederfindest (§ 25 Absatz 2 Nummer 2 TDDDG).</p>
<h2>Sicherung</h2>
<p>Eine Sicherung enthält deine Karten mit Datum, deine Notizen und deine Jahreskarten. Sie entsteht nur auf deinen Wunsch, als Link oder als Datei, und auch beim Laden bleibt alles in deinem Browser. Im Link stehen die Angaben hinter dem „#“, diesen Teil sendet dein Browser beim Öffnen nicht an den Server. Die Notizen sind nicht verschlüsselt: Wer Link oder Datei bekommt, kann sie lesen. Verschickst du die Sicherung über eine App, erhält auch deren Anbieter die Daten.</p>
<h2>App und Erinnerung</h2>
<p>Die App auf dem Startbildschirm ist dieselbe Website. Alles, was hier steht, gilt auch dort. Auf iPhone und iPad hat sie einen eigenen Speicher, getrennt von Safari.</p>
<p>Für die tägliche Erinnerung lädt dein Browser eine Kalenderdatei von GitHub. Der Name der Datei enthält die gewählte Uhrzeit, GitHub kann den Abruf wie jeden anderen protokollieren. Ob und wann du danach erinnert wirst, regelt allein dein Kalender. Gleichst du ihn mit einem Anbieter ab, erhält dieser auch den Eintrag. Ich erfahre davon nichts.</p>
<h2>Eigene Katze</h2>
<p>Wenn du deine Katze zusammenstellst, speichert dein Browser Fell, Muster, Felllänge, Alter, Augenfarbe, Halstuch, Hut und Namen auf deinem Gerät (Local Storage, Eintrag „cat“, für eine zweite Katze „cat-2“). Der Eintrag wird nicht übertragen. Er bleibt, bis du auf „Katze löschen“ tippst oder die Websitedaten in deinem Browser löschst. Die Speicherung ist nötig, damit deine Katze auf den Karten erscheint (§ 25 Absatz 2 Nummer 2 TDDDG).</p>
<p>Aussehen und Name stehen außerdem in der Adresszeile hinter dem Zeichen #. Auch dieser Teil geht nicht an den Server. Wenn du den Link verschickst, sehen die Empfänger deine Katze und ihren Namen.</p>
<p>Wählst du die goldene Kartenrückseite, merkt sich dein Browser auch das (Local Storage, Eintrag „katzentarot-rueckseite“), bis du sie abwählst oder die Websitedaten löschst. Auch dieser Eintrag wird nicht übertragen und ist nötig, damit deine Wahl erhalten bleibt (§ 25 Absatz 2 Nummer 2 TDDDG).</p>
<p>Was du für eine Erinnerungskarte auswählst oder schreibst, bleibt auf deinem Gerät. Es wird weder gespeichert noch übertragen und ist weg, sobald du die Seite verlässt. Das fertige Bild erhält nur, wem du es schickst.</p>
<h2>Karten teilen</h2>
<p>Das Bild zum Teilen entsteht in deinem Browser und wird nicht zu mir übertragen. Du entscheidest, ob der Name deiner Katze darauf und im Link steht. „Bild teilen“ und „Link teilen“ öffnen das Teilen-Menü deines Geräts. Was die gewählte App damit macht, bestimmt ihr Anbieter.</p>
<p>Die Links zu WhatsApp, Facebook und Pinterest sind einfache Links ohne eingebaute Programme dieser Anbieter. Erst wenn du einen antippst, öffnet sich deren Website und erhält den Link zur Karte, Titel oder Bildadresse und deine IP-Adresse. Dann gilt die Datenschutzerklärung des jeweiligen Anbieters.</p>
<h2>Heller und dunkler Modus, Miauen</h2>
<p>Wenn du oben zwischen hell und dunkel umschaltest, speichert dein Browser diese Wahl auf deinem Gerät (Local Storage, Eintrag „theme“ mit dem Wert „light“ oder „dark“). Schaltest du das Miauen ein, merkt er sich das ebenso (Eintrag „sound“ mit dem Wert „on“). Die Einträge werden nicht übertragen. „theme“ bleibt, bis du die Websitedaten in deinem Browser löschst, „sound“ auch nur so lange, bis du das Miauen wieder ausschaltest. Schaltest du nichts um, wird nichts gespeichert. Die Töne lädt dein Browser nur dann von GitHub, wenn das Miauen eingeschaltet ist. Weil jede Karte ihren eigenen Ton haben kann, lässt sich an diesen Abrufen wie bei den Bildern erkennen, welche Karten ausliegen. Die Speicherung ist nötig, um die von dir gewünschte Einstellung zu behalten (§ 25 Absatz 2 Nummer 2 TDDDG).</p>
<h2>Cookies und Besucherzählung</h2>
<p>Ich setze keine Cookies und zähle keine Besuche. Schriften und Bilder liegen auf dieser Website, es werden keine Inhalte anderer Anbieter geladen.</p>
<h2>Wenn du mir eine E-Mail schreibst</h2>
<p>Wenn du mir schreibst, verarbeite ich deine E-Mail-Adresse und deine Nachricht, um zu antworten. Rechtsgrundlage ist Artikel 6 Absatz 1 Buchstabe f DSGVO. Mein berechtigtes Interesse ist die Beantwortung deiner Anfrage. Ich lösche die Nachricht, sobald sie erledigt ist und keine gesetzliche Pflicht zur Aufbewahrung besteht.</p>
<p>Das Postfach liegt bei Gmail. Anbieter ist Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Irland. Dabei können Daten auch in die USA gelangen. Näheres steht in der <a href="https://policies.google.com/privacy?hl=de">Datenschutzerklärung von Google</a>.</p>
<h2>Deine Rechte</h2>
<ul>
<li>Auskunft über deine Daten (Artikel 15 DSGVO)</li>
<li>Berichtigung (Artikel 16) und Löschung (Artikel 17)</li>
<li>Einschränkung der Verarbeitung (Artikel 18)</li>
<li>Übertragbarkeit deiner Daten (Artikel 20), soweit die Voraussetzungen vorliegen</li>
</ul>
<p>Du kannst dich außerdem bei einer Datenschutzbehörde beschweren (Artikel 77 DSGVO). Für mich zuständig ist das Bayerische Landesamt für Datenschutzaufsicht, Promenade 18, 91522 Ansbach, <a href="https://www.lda.bayern.de/">www.lda.bayern.de</a>.</p>
<h2>Dein Widerspruchsrecht</h2>
<p><strong>Du kannst aus Gründen, die sich aus deiner besonderen Situation ergeben, jederzeit der Verarbeitung widersprechen, die sich auf Artikel 6 Absatz 1 Buchstabe f DSGVO stützt (Artikel 21 DSGVO). Eine E-Mail genügt.</strong></p>
<h2>Automatisierte Entscheidungen</h2>
<p>Es gibt keine automatisierten Entscheidungen über dich und kein Profiling.</p>
<p>Stand: 28. Dezember 2026</p>'''

PRIVACY_EN=f'''<h1>Privacy policy</h1>
<p>In short: Cat Tarot runs in your browser. I do not learn which cards you draw. There are no cookies, no visitor statistics and no advertising. When you open the site, the host GitHub stores your IP address.</p>
<h2>Controller</h2>
{address('Germany')}
<p>Email: {MAIL}</p>
<h2>Visiting the site</h2>
<p>This website is hosted on GitHub Pages. The provider is GitHub B.V., Prins Bernhardplein 200, 1097 JB Amsterdam, Netherlands, together with GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, USA.</p>
<p>When you open a page, your browser sends technically necessary data to GitHub. This includes your IP address, the address requested, the time and details about your browser. The page cannot be displayed without this data. GitHub stores the IP address for security purposes, <a href="https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection">according to its own information</a>. I have no access to these logs.</p>
<p>The legal basis is Article 6(1)(f) of the General Data Protection Regulation (GDPR). My legitimate interest is to provide the website securely and reliably.</p>
<p>GitHub does not state a fixed retention period for these logs. You can find more in the <a href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement">GitHub privacy statement</a>.</p>
<h2>Transfer to the USA</h2>
<p>GitHub also processes data in the USA. According to its own information, GitHub is certified under the EU-U.S. Data Privacy Framework and also uses the standard contractual clauses of the European Commission.</p>
<h2>Cards you draw</h2>
<p>Your browser shuffles and draws the cards on your device. Cards you draw freely appear in the address bar after the # sign, as do the cards of the spreads. The browser does not send this part of the address to the server. It does load the pictures of the cards from GitHub, and those requests may be logged there together with your IP address. The cards may also appear in your browser history. If you share the link, the recipients will see the cards. Your answers in the quiz are evaluated by the browser on your device. They are neither stored nor transmitted, and the address only contains the card that comes out.</p>
<h2>Card of the day</h2>
<p>Your browser remembers the first card you turn over on the home page each day, together with the date, on your device (local storage, entry “katzentarot-album”). It is not transmitted. Earlier cards of the day remain stored as well: they make up your album, and none is repeated before all 78 have appeared. The entry remains until you delete your album or the site data in your browser. Storing it is necessary for your card of the day to stay the same until midnight and for your album to fill up (§ 25(2) no. 2 of the German TDDDG).</p>
<h2>Card of the year</h2>
<p>If you draw a card of the year, your browser remembers the year and the card (local storage, entry “katzentarot-jahreskarten”). The entry is not transmitted. It remains until you delete your album or the site data in your browser. Storing it is necessary so that you can find your card again all year (§ 25(2) no. 2 of the German TDDDG).</p>
<h2>Notes and diary</h2>
<p>If you write a note about your card of the day, your browser stores it with the date on your device (local storage, entry “katzentarot-notizen”). It is not transmitted and appears neither in shared cards nor in pictures, only in your own backup. Anyone who uses your device can read it, however. It remains until you empty it, or delete your album or the site data in your browser. Storing it is necessary so that you can find your notes again (section 25(2) no. 2 TDDDG).</p>
<h2>Backup</h2>
<p>A backup contains your cards with their dates, your notes and your cards of the year. It is only created when you ask for it, as a link or as a file, and when you load one, everything stays in your browser too. In the link, these details come after the “#”, a part your browser does not send to the server when the link is opened. The notes are not encrypted: anyone who receives the link or file can read them. If you send the backup through an app, that app’s provider receives the data as well.</p>
<h2>App and reminder</h2>
<p>The app on your home screen is the same website, and everything on this page applies there too. On iPhone and iPad it has its own storage, separate from Safari.</p>
<p>For the daily reminder, your browser downloads a calendar file from GitHub. The file name contains the time you chose, and GitHub may log the request like any other. Whether and when you are reminded is then up to your calendar alone. If you sync it with a provider, that provider also receives the entry. I do not learn anything about it.</p>
<h2>Your own cat</h2>
<p>If you put your cat together, your browser stores its coat, pattern, coat length, age, eye colour, scarf, hat and name on your device (local storage, entry “cat”, or “cat-2” for a second cat). The entry is not transmitted. It remains until you tap “Delete cat” or delete the site data in your browser. Storing it is necessary for your cat to appear on the cards (§ 25(2) no. 2 of the German TDDDG).</p>
<p>Its looks and name also appear in the address bar after the # sign. This part is not sent to the server either. If you share the link, the recipients will see your cat and its name.</p>
<p>If you choose the golden card back, your browser remembers that too (local storage, entry “katzentarot-rueckseite”) until you deselect it or delete the site data. This entry is not transmitted either and is necessary to keep your choice (§ 25(2) no. 2 of the German TDDDG).</p>
<p>What you choose or write for a memorial card stays on your device. It is neither stored nor transmitted, and it is gone as soon as you leave the page. Only the people you send the finished picture to will receive it.</p>
<h2>Sharing cards</h2>
<p>The picture for sharing is created in your browser and is not sent to me. You decide whether your cat’s name appears on it and in the link. “Share picture” and “Share link” open your device’s share menu. What the app you choose does with it is up to its provider.</p>
<p>The links to WhatsApp, Facebook and Pinterest are plain links with no built-in code from these providers. Only when you tap one does their website open and receive the link to the card, its title or picture address, and your IP address. The privacy policy of that provider then applies.</p>
<h2>Light and dark mode, meowing</h2>
<p>If you switch between light and dark at the top of the page, your browser stores this choice on your device (local storage, entry “theme” with the value “light” or “dark”). If you turn the meowing on, it remembers that too (entry “sound” with the value “on”). The entries are not transmitted. “theme” remains until you delete the site data in your browser, “sound” only until you turn the meowing off again. If you change neither, nothing is stored. Your browser loads the sounds from GitHub only while the meowing is turned on. As cards can have their own sound, these requests, like those for the pictures, can show which cards are on the table. Storing it is necessary to keep the setting you asked for (§ 25(2) no. 2 of the German TDDDG).</p>
<h2>Cookies and visitor statistics</h2>
<p>I do not set cookies and do not count visits. Fonts and pictures are hosted on this website; no content from other providers is loaded.</p>
<h2>If you send me an email</h2>
<p>If you write to me, I process your email address and your message in order to reply. The legal basis is Article 6(1)(f) GDPR. My legitimate interest is answering your enquiry. I delete the message once it has been dealt with, unless the law requires me to keep it.</p>
<p>The mailbox is hosted by Gmail. The provider is Google Ireland Limited, Gordon House, Barrow Street, Dublin 4, Ireland. Data may also reach the USA. Details can be found in the <a href="https://policies.google.com/privacy?hl=en">Google privacy policy</a>.</p>
<h2>Your rights</h2>
<ul>
<li>Access to your data (Article 15 GDPR)</li>
<li>Rectification (Article 16) and erasure (Article 17)</li>
<li>Restriction of processing (Article 18)</li>
<li>Data portability (Article 20), where the conditions are met</li>
</ul>
<p>You can also lodge a complaint with a data protection authority (Article 77 GDPR). The authority responsible for me is the Bayerisches Landesamt für Datenschutzaufsicht, Promenade 18, 91522 Ansbach, Germany, <a href="https://www.lda.bayern.de/">www.lda.bayern.de</a>.</p>
<h2>Your right to object</h2>
<p><strong>You can object at any time, on grounds relating to your particular situation, to processing based on Article 6(1)(f) GDPR (Article 21 GDPR). An email is enough.</strong></p>
<h2>Automated decisions</h2>
<p>There are no automated decisions about you and no profiling.</p>
<p>This is a translation. The <a href="../../datenschutz/" hreflang="de">German version</a> is the binding one.</p>
<p>Last updated: 28 December 2026</p>'''

# Ordner, Text, Ordner der anderen Sprache
PAGES={'de':(('impressum',IMPRINT_DE,'en/legal-notice'),('datenschutz',PRIVACY_DE,'en/privacy')),
       'en':(('en/legal-notice',IMPRINT_EN,'impressum'),('en/privacy',PRIVACY_EN,'datenschutz'))}

# 🎥 VideoChat Platform – Konzept

*Stand: Mai 2026 · Bestätigte Features*

---

## 💡 Grundidee

Eine webbasierte Video-Chat-Plattform, bei der User über einen **einfachen Link** in einen Raum eingeladen werden können. Mehrere Personen sehen sich gleichzeitig per Video. Vollständig **mobiloptimiert** – funktioniert auf Handy genauso wie am PC.

---

## 👤 Rollen & Berechtigungen

| Berechtigung                        | Admin | Moderator | Registriert / Premium | Gast |
|-------------------------------------|:-----:|:---------:|:---------------------:|:----:|
| Admin Panel (voll)                  | ✅    | ❌        | ❌                    | ❌   |
| Rollen vergeben                     | ✅    | ❌        | ❌                    | ❌   |
| Bans (IP + MAC)                     | ✅    | ✅        | ❌                    | ❌   |
| Räume kontrollieren (global)        | ✅    | ✅        | ❌                    | ❌   |
| Chat überwachen / löschen           | ✅    | ✅        | ❌                    | ❌   |
| User kicken / stummschalten (global)| ✅    | ✅        | ❌                    | ❌   |
| Raum sperren (Lock)                 | ✅    | ✅        | ❌                    | ❌   |
| Eigenen Raum verwalten              | ✅    | ✅        | ✅                    | ❌   |
| Einladungslinks erstellen           | ✅    | ✅        | ✅                    | ❌   |
| Raum erstellen (1 gleichzeitig)     | ✅    | ✅        | ✅                    | ❌   |
| Raum beitreten (per Link)           | ✅    | ✅        | ✅                    | ✅   |
| Profil anlegen                      | ✅    | ✅        | ✅                    | ❌   |
| Live gehen (öffentlich/privat)      | ✅    | ✅        | ✅                    | ❌   |
| Andere User melden (Report)         | ✅    | ✅        | ✅                    | ❌   |
| Nur als Gast beitreten              | ❌    | ❌        | ❌                    | ✅   |

---

### 🔴 Administrator
- Vollzugriff auf die gesamte Plattform
- Kann alle Rollen vergeben und entziehen
- Sieht alle Räume (aktiv & inaktiv)
- Kann User per IP und MAC-Adresse bannen
- Sieht alle Meldungen (Reports) inkl. Grund und Häufigkeit
- Zugriff auf komplettes Admin Panel inkl. Fehler-Log, Backup & Statistiken

---

### 🟠 Moderator
- Übernimmt teilweise die Admin-Rolle im Alltag
- Kann Räume überwachen, sperren und kontrollieren
- Kann Nachrichten im Chat löschen
- Kann User kicken und stummschalten
- Kann User per IP und MAC-Adresse bannen
- Kann Einladungslinks erstellen → Räume erstellen
- Sieht Meldungen (Reports) von Usern inkl. Grund und reagiert darauf
- Kein Zugriff auf globale Admin-Einstellungen

---

### 🟡 Registrierter User (= Premium User)
- Registrierung per **E-Mail + Passwort**
- Bekommt ein eigenes **Profil** – ähnlich wie Instagram:
  - Profilbild, Name, Bio
  - Andere User können das Profil besuchen
  - **Live-Status** sichtbar – andere sehen ob der User gerade in einem Raum ist
- Kann **einen Raum gleichzeitig** erstellen und selbst verwalten
- Sobald der Raum leer ist → Raum automatisch geschlossen, Link ungültig

#### 🏠 Eigener Raum – Verwaltung durch den Ersteller
- Raum-Name, Beschreibung und Passwort jederzeit änderbar (auch während der Raum läuft)
- User aus dem eigenen Raum **kicken**
- User im eigenen Raum **stummschalten**
- User im eigenen Raum die **Kamera verbieten**
- **Co-Host** festlegen – anderer User bekommt Mod-Rechte nur in diesem Raum
- Max. Teilnehmeranzahl festlegen
- Link-Ablaufzeit einstellen

#### 🔴 Live-Modus (über öffentliches Profil)
Registrierte User können über ihr Profil **live gehen** – ähnlich wie TikTok Live:

**Sichtbarkeit wählbar:**
- 🌍 **Öffentlich** – jeder sieht den Live-Status und kann zuschauen (nur zuhören, kein Mikro/Kamera)
- 👥 **Freunde & Follower** – nur Bekannte sehen den Live-Status im Profil
- 🔗 **Nur per Link** – niemand sieht es öffentlich, nur wer den Link hat

**Anklopfen (bei nicht-öffentlichen Räumen):**
- User die über das Profil beitreten wollen müssen **anklopfen**
- Raum-Ersteller entscheidet: annehmen oder ablehnen

**Zuschauen (bei öffentlichen Räumen):**
- Zuschauer können **zuhören und zuschauen**
- Mikrofon und Kamera sind standardmäßig **deaktiviert**
- Ersteller kann einzelne Zuschauer **nach oben einladen** – dann dürfen sie reden und Kamera aktivieren
- Ähnlich wie TikTok Live: Zuschauer wird zum aktiven Teilnehmer hochgestuft

#### 🚩 Meldung (Report)
- Registrierte User können andere User melden
- Beim Melden: **Grund angeben** (z.B. Beleidigung, Spam, unangemessenes Verhalten)
- Admin und Moderatoren sehen:
  - Wer wurde gemeldet
  - Von wem gemeldet
  - Mit welchem Grund
  - Wie oft insgesamt gemeldet

---

### ⚪ Gast
- Kein Account, keine Registrierung
- Kann nur über einen **bestehenden Link** einem Raum beitreten
- Gibt beim Beitreten einen **Spitznamen** ein
- Kein Profil, kein Live-Modus, keine weiteren Berechtigungen
- Kann **keine** anderen User melden

---

## 🚫 Ban & Strafen-System

### IP-Ban
- Die IP-Adresse des Users wird gesperrt
- Beim nächsten Verbindungsversuch → Zugriff verweigert
- Gilt plattformweit

### MAC-Adressen-Ban
- Die MAC-Adresse des Geräts wird gesperrt
- ⚠️ Nur im lokalen Netzwerk direkt auslesbar – extern via Browser-Fingerprint als Ersatz

### Temporärer Block (Auto-Sperre)
- Wird ausgelöst wenn **mehrere User denselben User melden**
- Gilt auch für registrierte User (E-Mail-Account)
- In der Sperrzeit: kann Räume noch **beitreten**, aber **weder sprechen noch Video zeigen**
- Rate Limiting: zu viele Verbindungsversuche → temporärer Block

### Ban-Verwaltung (Admin Panel)
- Liste aller aktiven Bans einsehen
- Bans aufheben
- Grund und Datum werden gespeichert
- Zeitlich befristete Bans möglich (z.B. 24h, 7 Tage, permanent)

---

## 🔗 Räume & Links

- Jeder Raum hat einen eindeutigen Einladungslink
  - Beispiel: `https://meineseite.de/room/abc123`
- Link wird von Admin, Moderator oder registriertem User erstellt
- Wer den Link hat, kann dem Raum beitreten

### Raum-Einstellungen (durch Ersteller)
- **Name & Beschreibung** – sichtbar bevor man beitritt
- **Passwort** – optionaler Schutz zusätzlich zum Link, jederzeit änderbar
- **Max. Teilnehmer** – Obergrenze festlegen
- **Zeitlich begrenzter Link** – Link läuft nach X Stunden/Tagen ab
- **Co-Host** – anderer User bekommt Mod-Rechte nur in diesem Raum
- **Sichtbarkeit** – öffentlich / Freunde & Follower / nur per Link

### Raum-Verhalten
- Raum aktiv solange mindestens 1 Person drin ist
- Sobald alle den Raum verlassen → Raum automatisch deaktiviert, Link ungültig
- Registrierte User: nur 1 Raum gleichzeitig möglich
- Deaktivierter Raum → "Raum geschlossen"-Seite

### Raum-Kontrolle (Moderator & Admin – global)
- Teilnehmer-Liste einsehen
- User kicken oder stummschalten
- Kamera/Mikrofon einzelner User deaktivieren
- Chat-Nachrichten löschen
- Raum sperren – niemand kommt mehr rein (auch nicht mit Link)
- Raum komplett schließen

---

## 📹 Video & Audio im Raum

### Video
- Mehrere Video-Streams gleichzeitig – Grid-Layout (wie Google Meet)
- Spotlight – Moderator/Ersteller schaltet einen User groß für alle
- Bildschirm teilen – ganzer Bildschirm oder nur ein Tab
- Bilder & Videos aus der Handy-Galerie zeigen
- Bild einfrieren – eigenes Video pausieren, Standbild wird angezeigt
- Virtueller Hintergrund – einfarbig oder eigenes Bild
- Video mit Weichzeichner/Hintergrund-Unschärfe
- Kamera wechseln (Front/Back) auf Mobile per Tap
- Option: nur Audio, kein Video

### Audio
- Rauschunterdrückung automatisch im Hintergrund
- Echo-Unterdrückung (wichtig auf Mobile ohne Headset)
- Lautstärke einzelner Teilnehmer individuell regulieren
- Push-to-Talk Modus – nur sprechen wenn Taste gedrückt
- Automatisch stummschalten wenn niemand spricht (Noise Gate)
- "Hand heben" – User meldet sich, Mod/Ersteller sieht wer sprechen will

### Präsentation
- Whiteboard – gemeinsam zeichnen/skizzieren im Raum
- PDF direkt im Raum präsentieren – alle sehen dasselbe Dokument
- YouTube-Video gemeinsam schauen (synchron für alle)
- Pointer-Funktion – Mauszeiger beim Präsentieren für alle sichtbar

---

## 👥 Community & Profile

- Öffentliches Profil für registrierte User – Profilbild, Name, Bio
- Live-Status im Profil – andere sehen ob jemand gerade live ist
- Follower-System – User folgt einem Host, bekommt Benachrichtigung wenn Raum öffnet
- Freundesliste – bestimmte User als Kontakt speichern
- Direktnachricht an einen User außerhalb eines Raums
- Community-Board – Ankündigungen vom Admin für alle sichtbar
- Status-Seite – User können sehen ob der Server läuft oder Probleme hat

---

## 📱 Mobile Optimierung

Mobile-First Entwicklung:

- Touch-freundliche Buttons (min. 48x48px)
- Video-Grid passt sich automatisch an – 1 Spalte auf Handy, Grid auf Desktop
- Hochformat (Portrait) vollständig unterstützt
- Mikro & Kamera als fixe Leiste unten immer erreichbar
- "Link kopieren"-Button – direktes Kopieren in die Zwischenablage
- Kamera wechseln (Front/Back) per Tap
- Dark Mode / Light Mode (auch automatisch nach System)
- PWA-fähig – kann wie eine App auf dem Homescreen gespeichert werden
- Widget auf dem Homescreen – aktive Räume auf einen Blick
- Kein Flash, kein Plugin – alles läuft im Browser

---

## 🔔 Benachrichtigungen

- Push-Benachrichtigung wenn jemand den eigenen Raum betritt
- Benachrichtigung wenn ein User anklopft
- Benachrichtigung wenn ein User gemeldet wird (für Mods & Admin)
- Benachrichtigung wenn ein Link bald abläuft
- Benachrichtigung wenn ein gefolgter User live geht
- Automatischer Wochenbericht für Admin

---

## 🤖 Telegram-Integration (Webhook)

- Plattform kann mit einem **Telegram-Bot** verbunden werden
- Manuell einstellbar – welche Gruppe oder welche User benachrichtigt werden
- Bot sendet eine Nachricht wenn ein Raum **startet** – inkl. Link
- Bot zeigt **wie viele User** gerade im Raum sind
- Bot zeigt **welche User** aktuell im Raum sind
- Bot sendet Nachricht wenn Raum **endet**

---

## 🛠️ Admin Panel

### Admin-Bereich
- **Dashboard** – aktive Räume, aktive User, Bans heute – live
- **User-Verwaltung** – Rollen vergeben, User sperren/bannen
- **Ban-Liste** – IP & MAC verwalten, Bans aufheben
- **Raum-Übersicht** – alle aktiven & inaktiven Räume
- **Link-Verwaltung** – Links einsehen und deaktivieren
- **Meldungen (Reports)** – wer wurde gemeldet, von wem, mit welchem Grund
- **Moderations-Log** – wer hat wann wen gebannt/gekickt/gelöscht
- **Aktivitäts-Historie** – welche Räume hat ein User besucht, wann zuletzt aktiv
- **Fehler-Log** – was ist technisch schiefgelaufen
- **Statistiken** – Link-Nutzung, Raumdauer, Stoßzeiten, aktivste User
- **Backup & Restore** – direkt aus dem Admin Panel, Download als ZIP
- **Automatische Updates** – per Docker-Pull

### Moderator-Bereich (eingeschränktes Panel)
- Eigene und zugewiesene Räume überwachen
- Meldungen (Reports) einsehen und bearbeiten
- Bans aussprechen
- Chat moderieren

---

## 🌍 Datenschutz & Sicherheit

- Schwarze Liste für Namen – "Admin", "Moderator" etc. als Name verboten
- Altersbeschränkung – Checkbox bestätigen bevor man beitritt
- User kann Anzeigenamen jederzeit ändern
- "Unsichtbar zuschauen" für Mods – Mod betritt Raum ohne in Teilnehmerliste zu erscheinen
- Zwei-Faktor-Authentifizierung für Admin und Moderator Accounts
- Browser-Fingerprint als zusätzliche Identifikation

---

## 🌐 Netzwerk & Verbindung

- Verbindungsqualität anzeigen – grün/gelb/rot pro Teilnehmer
- Automatisch auf niedrigere Videoqualität wechseln bei schlechtem Internet
- Fallback auf Audio-only wenn Video zu langsam ist
- Netzwerktest vor dem Beitreten – "Deine Verbindung ist gut/schlecht"
- Bandbreiten-Limit pro Raum einstellbar (schont den Server)
- Health-Check Endpoint `/health` – Synology/Docker Monitoring

---

## 📊 Statistiken (Admin)

- Wie oft wurde ein Link benutzt
- Durchschnittliche Raumdauer
- Welche registrierten User sind am aktivsten
- Wie viele Bans pro Woche
- Wie viele Meldungen pro Woche
- Stoßzeiten – wann ist die Plattform am meisten genutzt
- Anwesenheitsliste – wer war wann im Raum
- Zusammenfassung nach Raumende – Dauer, Teilnehmerzahl

---

## ❓ Offene Fragen (noch zu klären)

- [ ] Wie lange bleibt ein temporärer Block aktiv?
- [ ] Ab wie vielen Meldungen wird der temporäre Block automatisch ausgelöst?
- [ ] Wie lange bleiben deaktivierte Räume in der Datenbank?
- [ ] Soll der Telegram-Bot auch Moderations-Aktionen melden?
- [ ] Können Gäste den Live-Status eines registrierten Users sehen?

---

## 🏷️ Profil-Extras

- **Verifizierter Badge** – Admin kann vertrauenswürdige User mit einem Haken markieren (ähnlich Twitter/Instagram)
- **Profilbanner** – großes Hintergrundbild oben im Profil (wie Twitter/Discord)
- **Soziale Links** – Instagram, Telegram, TikTok etc. im Profil verlinken
- **Geburtstag** – optional eintragen, wird im Profil angezeigt
- **"Zuletzt online"** – Anzeige wann der User zuletzt aktiv war (datenschutzrechtlich optional ausblendbar)

---

## 💬 Chat-Erweiterungen im Raum

- **Nachrichten liken** – User können auf Nachrichten mit einem Herz reagieren
- **Reply-Funktion** – auf einzelne Nachrichten direkt antworten
- **Slow Mode** – Moderator/Ersteller stellt ein dass jeder User nur alle X Sekunden schreiben darf
- **Nur-Lesen-Modus** – Moderator schaltet den Chat komplett auf stumm, niemand kann schreiben
- **Automatischer Schimpfwort-Filter** – konfigurierbar durch Admin, geblockte Wörter werden zensiert oder gelöscht

---

## 🛡️ Erweiterte Moderation

- **Wort-Blacklist** – bestimmte Wörter im Chat werden automatisch geblockt oder mit *** zensiert
- **Verwarnungs-System** – 1. Verwarnung, 2. Verwarnung, dann automatischer temporärer Ban
- **Automatische Warnung** – User sieht "Du hast X von Y Verwarnungen" bevor er gebannt wird
- **Screenshot-Schutz Hinweis** – User werden beim Beitreten darauf hingewiesen dass Screenshots verboten sind
- **Raum-Passwort Sperre** – nach X Fehlversuchen wird der Zugang zum Raum temporär gesperrt

---

## 📊 Statistiken für registrierte User

Jeder registrierte User hat in seinem Profil eine persönliche Statistik-Seite:

- Wie viele Besucher hatte mein Profil
- Wie viele Zuschauer hatte mein letzter Live-Raum
- Follower-Wachstum über Zeit als Grafik
- Wie lange war mein Raum durchschnittlich aktiv
- Wie viele Räume habe ich insgesamt erstellt

---

## 🔐 Account-Sicherheit

- **Login-Historie** – wann und von wo wurde sich eingeloggt (Gerät, IP, Uhrzeit)
- **Aktive Sitzungen verwalten** – andere Geräte einzeln abmelden
- **Passwort ändern** – mit E-Mail-Bestätigung als Sicherheitsschritt
- **Account löschen** – mit Bestätigung, alle Daten werden gelöscht
- **E-Mail ändern** – altes Passwort muss eingegeben werden zur Bestätigung

---

## ⚙️ Einstellungen für registrierte User

- **Benachrichtigungen** – individuell konfigurieren was wann gesendet wird (Push, E-Mail, beides, nichts)
- **Sprache** – Oberflächensprache wählen (Deutsch, Englisch, weitere)
- **Datenschutz** – wer kann mir folgen, wer sieht mein Profil, wer sieht "Zuletzt online"
- **Blockieren** – bestimmte User blockieren: können nicht mehr folgen, schreiben oder dem Raum beitreten

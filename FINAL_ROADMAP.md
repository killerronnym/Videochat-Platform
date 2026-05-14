# 🚀 VideoChat Platform: Erweiterte Roadmap (Konzept-Integration)

*Basierend auf dem offiziellen CONCEPT.md. Diese Roadmap definiert die verbleibenden Schritte bis zum endgültigen Produktions-Release.*

---

## ✅ Phase 1 & 2: MVP (Abgeschlossen)
- [x] Grundlegendes Frontend (Lobby, Room, Auth-Pages)
- [x] Backend-Infrastruktur (Node.js, Express, SQLite)
- [x] Authentifizierung (Login / Registrierung via JWT)
- [x] Raum-Management (Räume erstellen, beitreten, Passwortschutz)
- [x] Admin-Dashboard (Echtzeit-Statistiken, User-Verwaltung)
- [x] Rollensystem Basis (Admin, Moderator, Premium, User)
- [x] LiveKit Serverseitige Integration (Token-Generierung, Kick-Logic)
- [x] Basic Reporting (Problem melden & im Admin-Panel bearbeiten)
- [x] PWA-Support (App-Feeling auf Mobile)

---

## 🛠️ Phase 3: Erweitertes Account- & Gastsystem

### 3.1 Gast-Zugang (Fokus)
- [x] **Gast-Login**: Beitritt zu Räumen per Link ohne Registrierung.
- [x] **Spitznamen-Eingabe**: Gäste werden beim Klick auf den Link nach einem temporären Namen gefragt.
- [x] **Rechte-Limitierung**: Gäste können keine eigenen Räume erstellen und keine User melden (Teilweise impliziert durch fehlenden Account).

### 3.2 Admin & Security
- [x] **Admin-Seed**: Automatisches Erstellen eines unlöschbaren Admin-Accounts in der Datenbank beim Start.
- [x] **Erweitertes Ban-System**: IP-Bans implementiert (Backend & Admin Panel).
- [x] **Automatische Sperre**: Temporärer Block (SUSPENDED), wenn ein User 3x gemeldet wird.

### 3.3 User Profile (Premium)
- [x] **Profil-Seite**: `/profile` für registrierte User.
- [x] **Profil-Daten**: Upload/Auswahl von Profilbild (URL), Bio, Social Links (Speichern in DB).
- [x] **Statistiken für User**: Anzeige von erstellten Räumen & Live-Status im Profil.

---

## 🎥 Phase 4: Erweiterte Raum-Logik

### 4.1 Raum-Lebenszyklus
- [x] **Auto-Close**: Räume werden automatisch gelöscht/deaktiviert, wenn der letzte Teilnehmer den Raum verlässt.
- [x] **1-Raum-Limit**: Registrierte User dürfen nur einen Raum gleichzeitig aktiv haben (Alte Räume werden auto-deaktiviert).
- [x] **Ablaufdatum**: Links/Räume können mit einem Ablaufdatum versehen werden (Enforced in getToken).

### 4.2 Live-Modus & Sichtbarkeit
- [x] **Sichtbarkeits-Level**: Öffentlich (für alle sichtbar), Nur Freunde, Privat (nur per Link).
- [x] **Anklopfen**: User müssen bei privaten Räumen "anklopfen", der Host muss zustimmen (Implementiert via HTTP-Polling).
- [x] **Live-Status**: Anzeige im Profil, ob der User gerade in einem Raum live ist (🟢 Badge + klickbar).

---

## 💬 Phase 5: Chat & Moderation im Raum

### 5.1 Host- & Mod-Rechte im Raum
- [x] **Co-Host**: Der Ersteller kann eine andere Person im Raum zum Co-Host machen (via Metadata).
- [x] **Individuelles Muten**: Host kann Teilnehmer über den Teilnehmer-Tab stummschalten/freigeben.
- [x] **Spotlight**: Host kann einen Teilnehmer für alle "groß" schalten (via Metadata).

### 5.2 Text-Chat Features
- [x] **Nachrichten liken**: Herz-Reaktion auf Chat-Nachrichten (Implementiert in Custom Chat).
- [x] **Reply**: Direkt auf Nachrichten antworten (Implementiert in Custom Chat).
- [x] **Moderation**: Chat löschen, Slow-Mode, automatischer Schimpfwort-Filter.

---

## 🤖 Phase 6: Externe Integrationen

### 6.1 Telegram Bot (Webhook)
- [x] **Raum-Alerts**: Nachricht in eine Telegram-Gruppe, wenn ein neuer öffentlicher Raum startet (inkl. Name, Host, Link). Konfiguration via `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID` in `.env`.
- [x] **Status-Updates**: Bot meldet, wenn sich die Teilnehmerzahl ändert oder der Raum schließt.

---
*Die Umsetzung erfolgt iterativ. Alle Kern-Features der Phase 3-6 sind nun implementiert.*

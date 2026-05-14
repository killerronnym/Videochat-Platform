# 🏗️ VideoChat Platform – Projektstruktur & Architektur

Diese Datei dient als **Leitfaden und Dokumentation** für das Projekt. Sie wird kontinuierlich aktualisiert, damit wir jederzeit wissen, "wo was ist" und wie die Architektur aufgebaut ist.

---

## 📂 Ordnerstruktur (Aktueller Stand)

Wir haben das Projekt als **Vite + React (TypeScript)** Single Page Application (SPA) im Root-Verzeichnis initialisiert. Das bedeutet, das Frontend liegt direkt hier, um die Entwicklung zu vereinfachen. Ein separates Backend (Node.js) wird später bei Bedarf hinzugefügt.

```text
/
├── CONCEPT.md            # Das ursprüngliche Feature- und Projekt-Konzept (Mai 2026)
├── ARCHITECTURE.md       # Diese Datei: Überblick über Struktur und Architektur
├── index.html            # Haupteinstiegspunkt für die Web-App
├── package.json          # Projekt-Abhängigkeiten und Scripts
├── vite.config.ts        # Konfiguration für den Vite Bundler
├── public/               # Statische Assets (Favicon, Bilder, etc.)
└── src/                  # 🟢 Hier liegt der gesamte Frontend-Code!
    ├── assets/           # Bilder, Icons, globale CSS-Dateien
    ├── components/       # (Geplant) Wiederverwendbare UI-Komponenten (Buttons, Modals)
    ├── pages/            # (Geplant) Hauptseiten (Lobby, Raum, Profil, Admin)
    ├── context/          # (Geplant) Globales State-Management (User, Theme)
    ├── hooks/            # (Geplant) Custom React Hooks (z.B. für WebRTC, Sockets)
    ├── App.tsx           # React Hauptkomponente und Routing
    └── main.tsx          # React Bootstrapping-Datei
```

---

## 🛠️ Verwendeter Tech-Stack

1. **Frontend-Framework:** React 18 (mit TypeScript)
2. **Build-Tool:** Vite (für extrem schnelles lokales Entwickeln und Bauen)
3. **Styling:** Vanilla CSS / CSS Modules (Vollständige Kontrolle für Premium-Aesthetics, Dark Mode, etc.)
4. **Routing:** `react-router-dom` (wird als nächstes installiert)
5. **Echtzeit-Kommunikation:** (Geplant) LiveKit oder Socket.io + WebRTC
6. **Backend/API:** (Geplant) Node.js + Express
7. **Datenbank:** (Geplant) PostgreSQL (via Prisma)

---

## 📋 Nächste Schritte (Roadmap)

### Phase 1: Grundgerüst & UI-System (Aktuell)
- [x] Projekt mit Vite & React initialisieren.
- [x] Architektur- und Konzept-Dokumentation anlegen.
- [x] Dependencies installieren (`npm install`, React Router).
- [x] Globale CSS-Variablen & Design-System anlegen (Farbschema, Dark Mode).
- [x] Grundlegendes Routing & Lobby-Seite aufbauen.

### Phase 2: Echtzeit & Video (Abgeschlossen)
- [x] Kamera- und Mikrofon-Zugriff implementieren (Custom Hook).
- [x] Raum-Seite (`/room/:id`) mit Video-Layout & Controls erstellen.
- [x] Video-Grid-Logik für mehrere Teilnehmer (LiveKit/Socket.io - UI Mockup ready).
- [x] LiveKit / WebRTC Integration für echtes Streaming (Frontend & Backend Token Server).



### Phase 3: Accounts & Admin (Aktuell)
- [x] User-Authentifizierung (Registrierung, Login - SQLite Backend).
- [ ] Rollensystem (Admin, Mod, Premium, Gast).
- [x] Admin-Dashboard bauen (UI & Basis-Funktionalität).
- [ ] Bans & Reporting-System umsetzen.

---

*Letzte Aktualisierung: Mai 2026*

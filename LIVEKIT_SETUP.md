# 📡 LiveKit Server Setup Guide

Damit die VideoChat-Plattform Bilder und Töne überträgt, benötigen wir einen LiveKit-Server. Das ist der "Motor" hinter der WebRTC-Verbindung.

Hier sind die zwei einfachsten Wege, um ihn zum Laufen zu bringen:

## Option A: Schnell & Lokal (Zum Testen via Docker)

Wenn du Docker auf deinem PC installiert hast, kannst du den Server mit einem einzigen Befehl lokal starten.

**1. Öffne ein Terminal (PowerShell/CMD) und führe aus:**
```bash
docker run --rm -p 7880:7880 -p 7881:7881 -p 7882:7882/udp -e LIVEKIT_KEYS="devkey: secret" livekit/livekit-server --dev
```

**2. Trage die Daten in dein Backend ein:**
Gehe in den Ordner `server/` und öffne (oder erstelle) die Datei `.env`. Trage dort folgendes ein:
```env
LIVEKIT_URL=http://localhost:7880
LIVEKIT_API_KEY=devkey
LIVEKIT_API_SECRET=secret
```

*Das war's! Starte den Backend-Server (`npm run dev`) neu, und die Videofunktion wird funktionieren.*

---

## Option B: Für die echte Welt (LiveKit Cloud)

Wenn die App auch auf Smartphones von Freunden (über das Internet) funktionieren soll, brauchst du einen Server, der öffentlich erreichbar ist. Die einfachste (und kostenlose) Möglichkeit ist die LiveKit Cloud.

1. Gehe auf **[cloud.livekit.io](https://cloud.livekit.io/)** und erstelle dir einen kostenlosen Account.
2. Lege ein neues Projekt an.
3. Im Dashboard siehst du direkt deine **Keys** und die **WebSocket URL** (fängt meistens mit `wss://` an).
4. Gehe in deine lokale `server/.env` Datei und ersetze die Platzhalter mit deinen echten Cloud-Keys:
```env
LIVEKIT_URL=wss://dein-projekt-name.livekit.cloud
LIVEKIT_API_KEY=API...
LIVEKIT_API_SECRET=dein_geheimes_secret
```

Starte dein Backend neu. Jetzt läuft die gesamte Videokommunikation über das hochperformante LiveKit-Netzwerk.

---

### Fehlerbehebung
- **"Token Error" oder "Room is full"**: Stelle sicher, dass das Backend läuft und die `.env` Datei im Ordner `server` (nicht im Hauptordner!) liegt.
- **Kamera geht nicht an**: Dein Browser fragt beim ersten Betreten eines Raumes nach Kamera/Mikrofon-Rechten. Wenn du auf `localhost` entwickelst, ist das erlaubt. Sobald du die App im Internet hostest, **muss** die Seite über `https://` laufen, sonst blockiert der Browser die Kamera!

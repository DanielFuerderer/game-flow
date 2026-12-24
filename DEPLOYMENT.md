# 🎲 Game-Flow

Familienfreundlicher Spielleiter als installierbare Progressive Web App (PWA) für Qwirkle und Phase 10.

## Online veröffentlichen

1. In GitHub unter **Settings → Pages → Build and deployment** die Quelle **GitHub Actions** wählen.
2. Unter **Actions → Publish Game-Flow PWA → Run workflow** den ersten Build starten (oder einen Commit auf `main` pushen).
3. Die App unter **https://danielfuerderer.github.io/game-flow/** öffnen und auf Android/iOS zum Startbildschirm hinzufügen.

## Original-Phase-10-Karten einbinden

Die App erwartet die Original-PNG-Dateien unter `cards/rot_01.png`, `cards/gruen_01.png`, `cards/blau_01.png`, `cards/gelb_01.png` usw. (1–12 pro Farbe).

**Einfachste Methode:** Die ZIP `phase10_spielkarten_1-12.zip` unverändert in das **Hauptverzeichnis** des GitHub-Repositories hochladen. Der Pages-Workflow entpackt die Bilder automatisch beim Deployment. Alternativ `game-flow-karten.zip` mit einem enthaltenen `cards/`-Ordner hochladen.

Die hochgeladenen Karten sind Bildmaterial, das nicht durch den Quellcode ersetzt werden kann.

## Funktionen

- Runde für Runde Punkte eingeben, mit großen Tasten und Spielerstatus.
- Phase 10 mit individuell erreichter Phase, Häkchen und grafischen Kartenbeispielen.
- Gesamtspielzeit, Pause, Zugzeiten je Spieler.
- Gewinneranzeige mit Feuerwerk und Ton; Spielarchiv.
- Speicherung lokal im Browser. Spielstände werden nicht zwischen Geräten synchronisiert.

## Entwicklung

Lokalen Webserver im Repository starten: `python3 -m http.server 8000`. Die PWA benötigt für die Installation HTTPS (oder lokal `localhost`).

## Hinweis

Eine GitHub-Pages-Veröffentlichung ist öffentlich erreichbar. In der App keine vertraulichen Informationen hinterlegen.

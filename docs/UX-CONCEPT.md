# Game-Flow – Bedienkonzept

## Leitprinzipien
- Mobile first, Desktop bleibt nutzbar. Kompakte Oberfläche, gut erreichbare Touch-Ziele (möglichst mindestens 44 × 44 CSS-Pixel), eine konsistente Designsprache, keine redundanten Beschriftungen.
- Häufige Aktionen direkt sichtbar; seltene Verwaltung in Dialogen oder eingeklappten Bereichen.
- Keine unnötigen Bestätigungen bei reversiblen Aktionen; Bestätigung bei Löschen, Datenfreigabe und Ersetzen eines Spielstands.
- Local first: ohne Konto nutzbar; nur bewusst geteilte Gruppen und Partien online. Keine kostenpflichtigen Dienste voraussetzen.

## Designsystem
| Token | Farbe / Vorgabe |
|---|---|
| Hintergrund | #0d111a |
| Panel und Dialog | #171e2b |
| Sekundäre Bedienelemente | #263246 |
| Hauptaktion | #3565d4 |
| Primärtext | #f2f5fc |
| Sekundärtext | #b4c3da |
| Akzent | #a7c7ff |
| Erfolg | #62bd98 |
| Destruktiv | #f1a7aa auf dunklem Hintergrund |

- Kontur-Icons für Statistik, Gruppe, Bearbeiten, Einstellungen, Teilen, Zeitsteuerung und Schließen. Mit zugänglicher Bezeichnung; nicht allein auf Farbe verlassen. Strichstärke ca. 1,8 px und konsistente Größen. Spielbilder und Intro bleiben eigenständig.
- Blau für Hauptaktionen, zurückhaltende sekundäre Aktionen, destruktive Aktionen klar absetzen. Kontrast auch bei Phase, Bearbeitungsstift und Rundenverlauf erhalten.
- Einheitliche Radien (Bedienelemente 12–14 px, Panels/Dialogs ca. 20 px), konsistente Abstände und gut sichtbarer Tastaturfokus. Gestrichelte Panels für verfügbare Profile und Neuanlage.
- Dialoge über × oben rechts schließen bzw. ungespeicherte Bearbeitung abbrechen. Einheitliche Abdunklung, Größe und Anordnung. Eigene Dialoge für normale Bestätigungen und Eingaben; native Plattformdialoge (Installation, Berechtigungen, technische Fehler/Fallbacks) bleiben zulässig. Chevron links ausschließlich für Navigation zwischen regulären Ansichten; Speichern als eigene Aktion.

## Kopfzeile und Start
- Das Intro bleibt bewusst bei jedem regulären Aufruf erhalten: game-flow → dein Spielleiter als Wiedererkennung. Antippen zum Überspringen und Systemoption für reduzierte Bewegung erhalten.
- Links Pokal (Statistik) und dynamisches Einzelperson-/Gruppensymbol nebeneinander; rechts Game-Flow. Aktive Gruppe farblich erkennbar, kein zusätzlicher Lokal-/Gruppenname auf der Startseite. Gruppenkontext bestimmt Statistik und neue Partien.
- Spielauswahl durch direktes Touch-Rad mit Schwung und Einrasten; Maus, Tippen, Tastatur bleiben nutzbar. Vibration dauerhaft aus, kein Schalter. „Weiter“ mit Pfeil als Hauptaktion. Laufende Gruppenpartien darunter als schlichte Liste ohne Panel, Zähler oder Leerzustand. Je Zeile Spielname und Mitspieler; Antippen öffnet die Partie, ein separates Kontur-Icon teilt den Link. Ohne laufende Partie ist die Liste ausgeblendet. Zurück zur Spielauswahl über Chevron.

## Installation
Dezenter Installationsknopf unter der Spielauswahl, nur wenn der Browser eine Installation anbietet oder eine iOS-Anleitung sinnvoll ist. Nativer Installationsdialog, bei iOS Anleitung über Teilen. Im installierten Standalone-Modus und nach bestätigter Installation ausblenden; kein dauerhaftes Kopfzeilensymbol. Eine bereits installierte App lässt sich aus einem normalen Browser-Tab nicht auf jeder Plattform zuverlässig erkennen.

## Spielerauswahl
- Überschrift „Mitspieler“, ausgewählter Spieltyp dezent sichtbar. Übernommene Spieler mit Avatar und Namen, einzeln entfernbar und vor Beginn umsortierbar. Gäste zeigen Initialen; keine Zusätze „Profil“ oder „Gast“.
- Namensfeld dient als Filter und zum Hinzufügen von Gästen. Profile im stets sichtbaren gestrichelten Panel; bei Nameingabe Aktion zum Neuanlegen mit vorausgefülltem Namen. Kein Aufklappen. Alle Profile des aktiven Datenraums direkt per Stift bearbeiten (lokal oder Gruppe).
- „Spiel starten“ gut erreichbar unter Profilpanel, deaktiviert bis zur Mindestanzahl (Freies Spiel 1, Wizard 3, Backgammon genau 2, andere 2). Kein unnötiges Alle-entfernen.

## Profilverwaltung
- Zwei Zugänge: Verwaltungssymbol am Profilpanel und Meine Profile bzw. Gruppenprofile im Gruppendialog.
- Galerie aller Profile des aktiven Datenraums mit Avatar, Name und Bearbeitungsstift; Plus-Kachel für neue Profile. Editor mit Avatarvorschau und drei direkt daneben platzierten Kontur-Icons (Kamera für Foto/Selfie, kreisförmiger Refresh für DiceBear-Neugenerierung, Kopf mit Glanzstern für Anime-Studio), Name, Haarfarbe/-länge, Hautfarbe und Kleidung. Icons besitzen zugängliche Namen und Tooltips. Augen (zufällig, offen, geschlossen, Brille), Gesichtsausdruck (zufällig, lächeln, lachen, neutral, überrascht), Bart (keiner, beliebig, Schnurrbart, Vollbart) und Hintergrund direkt sichtbar; kein zusätzliches Generatoren-Menü. Sinnvolle Standards: braune kurze Haare, mittlerer heller Hautton, blaues Oberteil, offene Augen, Lächeln, kein Bart, neutraler Hintergrund. Änderungen am lokalen Avatar unmittelbar sichtbar; Zufall ist pro Auswahl stabil.
- Avatar-Optionen werden im aktiven Datenraum gespeichert. Bei jedem DiceBear-Refresh eine neue zufällige Seed-ID erzeugen und die gewählten Optionen über die DiceBear-11.x-Variant-Parameter und Wahrscheinlichkeiten verbindlich einschränken. Zufällig sind ausschließlich Varianten innerhalb der gewählten Haarlänge, Augen-/Brillenauswahl, Mimik und Bartkategorie sowie neutrale Kleidungsdetails; Farben bleiben fest. Nur bei Augen „Zufällig“ sind offene/geschlossene Augen und eine optionale Brille möglich. Bei „Beliebig“ für Bart ist auch kein Bart möglich (67 % Bartwahrscheinlichkeit bei DiceBear); „Zufällig“ für Gesichtsausdruck beschränkt die Wahl auf die vier angebotenen Ausdrücke. Listen im HTTP-Aufruf verwenden zwingend unkodierte Kommas (sonst HTTP 400). Keine Kopfbedeckungen, Sonnenbrillen oder zufälligen Shirt-Aufdrucke. Externe Generatoren nur bewusst öffnen; keine automatische Übertragung eines Selfies. Im Gruppenmodus auf gemeinsame Bearbeitungsrechte hinweisen.
- Speichern als einzige Hauptaktion, Löschen separat. Import/Export lokaler Profile am unteren Rand der lokalen Galerie. Profile haben stabile IDs; Gastnamen sind keine Profilidentitäten. Profildateien sind wegen Namen und Porträts vertraulich zu behandeln.

## Gruppen
Eine Gruppe ist ein gemeinsamer, eigenständiger Datenraum: alle Mitglieder sehen und bearbeiten die gleichen Profile, laufenden Partien und Ergebnisse. Keine Einzelprofilfreigaben, Eigentümer-Schlüssel oder Benutzerkonten. Gruppensymbol öffnet bekannte Gruppen und Lokal; Erstellen, Beitreten (QR oder Link), Einladen. Einmalige Bestätigung bei Beitritt/Erstellen mit Übernahme der lokalen Profile inklusive Porträts (oder ohne Übernahme). Die Gruppe ist anschließend automatisch synchronisiert; andere Gruppen und der lokale Bestand bleiben unabhängig. Vorhandene Gruppen einmalig auf das gemeinsame Modell aktualisieren. Laufende Partien automatisch veröffentlichen und Ergebnisse archivieren. QR-Erzeugung lokal. Details und Abnahmekriterien: [GROUP-WORKSPACE.md](GROUP-WORKSPACE.md).

## Spielbetrieb
- Mobil bestehende Ansicht „Eingabe“ und „Spielstand“ mit Reitern am unteren Rand unverändert; scrollbarer Inhalt bei vielen Spielern. Auf Desktop beide Bereiche nebeneinander. Keine neue Navigationsstruktur.
- Erster Spieler automatisch ausgewählt, aktiver Spieler klar hervorgehoben. Direktes Speichern durch Punktetipp, automatische Auswahl des nächsten Spielers und Rundenabschluss. Kurzzeitige Rückgängig-Aktion für letzte Punkteingabe (auch bei Rundenwechsel); keinen fremden/synchronisierten Spielstand überschreiben. Manuelle Punktzahl separat speichern.
- Manuelle und Spracheingabe über Spielstand; Spracheingabe erst nach Bestätigung übernehmen. Phase 10: Fortschritt und Phase vor Strafpunkten. Skyjo und Backgammon: niedrigere Summen vorrangig; Qwirkle/Wizard/Frei: höhere Summen vorrangig. Neueste Runde oben, ältere einklappbar; leere vorbereitete Runden nicht anzeigen.
- Eine Stop-Aktion. Dialog „Spiel beenden?“ mit „Spiel beenden“ (mit Wertung archivieren, Ergebnis anzeigen) oder „Spiel abbrechen“ (ohne Wertung verlassen). Bei leerem Spiel kein Sieger erfinden. × setzt Spiel fort. Nach Wertung über Neustart zur Auswahl; bei Abbruch direkt zur Auswahl.

## Abnahme
Bei Änderungen Syntax, mobile und Desktop-Ansicht, lokale Persistenz, gegebenenfalls zwei Geräte und Gruppen-Synchronisation prüfen. Deployment-Status separat ausweisen. Dieses Dokument beschreibt Zielverhalten; nicht jede Funktion ist bereits geräteübergreifend verifiziert.



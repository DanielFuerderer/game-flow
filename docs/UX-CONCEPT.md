# Game-Flow – Bedienkonzept

## Leitprinzipien
- Mobile first, Desktop bleibt nutzbar. Kompakte Oberfläche, große erreichbare Touch-Ziele, einheitliche Kontur-Icons, keine redundanten Beschriftungen.
- Häufige Aktionen direkt sichtbar; seltene Verwaltung in Dialogen oder eingeklappten Bereichen.
- Keine unnötigen Bestätigungen bei reversiblen Aktionen; Bestätigung bei Löschen, Datenfreigabe und Ersetzen eines Spielstands.
- Local first: ohne Konto nutzbar; nur bewusst geteilte Gruppen und Partien online. Keine kostenpflichtigen Dienste voraussetzen.

## Dialoge und Navigation
Dialoge einheitlich über × oben rechts schließen bzw. ungespeicherte Bearbeitung abbrechen. Keine zusätzlichen Zurück-/Abbrechen-Schaltflächen für denselben Vorgang. Nach Abbruch zur aufrufenden Ansicht zurückkehren. Chevron links ausschließlich für Navigation zwischen regulären Ansichten; Speichern als eigene Aktion.

## Kopfzeile und Start
Links Pokal (Statistik) und dynamisches Einzelperson-/Gruppensymbol nebeneinander; rechts Game-Flow. Gruppenkontext bestimmt Statistik und neue Partien. Spielauswahl per Touch-Rad; laufende Gruppenpartien darunter. Zurück zur Spielauswahl per kleinem Chevron.

## Installation
Dezenter Installationsknopf unter der Spielauswahl, nur wenn der Browser eine Installation anbietet oder eine iOS-Anleitung sinnvoll ist. Nativer Installationsdialog, bei iOS Anleitung über Teilen. Im installierten Standalone-Modus und nach bestätigter Installation ausblenden; kein dauerhaftes Kopfzeilensymbol. Eine bereits installierte App lässt sich aus einem normalen Browser-Tab nicht auf jeder Plattform zuverlässig erkennen.

## Spielerauswahl
Übernommene Spieler mit Avatar und Namen, einzeln entfernbar. Gäste zeigen Initialen statt Avatar; keine Zusätze „Profil“ oder „Gast“. Namensfeld dient als Filter und zum Hinzufügen von Gästen. Spiel starten oberhalb des stets sichtbaren, dezent gestrichelt umrandeten Profilpanels. Keine auf- oder zuklappbare Liste, kein Chevron. Bei Eingabe eines neuen Namens erscheint zusätzlich die gestrichelte Aktion zum Anlegen eines Profils mit vorausgefülltem Namen. Keine große Alle-entfernen-Schaltfläche.

## Profilverwaltung
Zwei Zugänge: kleines Profilverwaltungssymbol neben Bestehende Profile und Meine Profile im Gruppendialog. Kein zusätzliches dauerhaftes Kopfzeilensymbol.
Galerie eigener Profile mit Avatar, Name und Bearbeitungsstift; Plus-Kachel für neue Profile. Antippen öffnet Editor mit Name, Haarfarbe/-länge, Hautfarbe, Kleidung, Foto/Selfie und Gruppenfreigaben. Löschen nur im Editor. Import/Export am unteren Rand der Galerie. Fremde Gruppenprofile sind zur Spielerauswahl verfügbar, nicht zur lokalen Bearbeitung.
Profile haben stabile IDs; Gastnamen sind keine Profilidentitäten. Export enthält Bearbeitungsschlüssel und ist vertraulich zu behandeln.

## Gruppen
Gruppensymbol öffnet bekannte Gruppen und Lokal, darunter Erstellen, Beitreten (QR oder Link), Teilen. Weitere Einstellungen eingeklappt. Zuletzt gewählte Gruppe merken. Gruppenprofile explizit freigeben, Änderungen durch Besitzer/Schlüssel schützen. Ähnliche Namen nur nach Bestätigung für Statistik zuordnen. Gruppenpartien automatisch teilen und Ergebnisse archivieren; lokale Partien bleiben privat. QR-Erzeugung lokal.

## Spielbetrieb
Mobil Eingabe und Spielstand als Ansichten, Desktop nebeneinander. Runde automatisch abschließen, wenn alle Punkte erfasst sind. Manuelle und Spracheingabe über Spielstand; Spracheingabe erst nach Bestätigung übernehmen. Phase 10: Fortschritt und Phase vor Strafpunkten. Leere vorbereitete Runden nicht im Verlauf anzeigen.

## Abnahme
Bei Änderungen Syntax, mobile und Desktop-Ansicht, lokale Persistenz, gegebenenfalls zwei Geräte und Gruppen-Synchronisation prüfen. Deployment-Status separat ausweisen. Dieses Dokument beschreibt Zielverhalten; nicht jede Funktion ist bereits geräteübergreifend verifiziert.

# Game-Flow

Mobile, offlinefähige Punkteverwaltung für Qwirkle und Phase 10.

## Phase 10
Beim Erfassen der Punkte ist **Phase geschafft** standardmäßig aktiviert. Deaktivieren bedeutet: aktuelle Phase wiederholen. Der Phasenstand wird je Spieler separat gespeichert und in der Rangliste sowie in der Rundenhistorie angezeigt. Nach Phase 10 erscheint „Alle Phasen geschafft“.

Die Rangliste bei Phase 10 sortiert zuerst nach erreichter Phase (absteigend), dann nach Strafpunkten (aufsteigend). Qwirkle sortiert nach Punkten (absteigend).

## Start
`index.html` in einem lokalen Webserver öffnen (z. B. `python3 -m http.server 8000`). Daten werden lokal im Browser gespeichert. Für Installation als PWA ist HTTPS erforderlich.

# Fplo Lotse

Version 1.0.0 · Prototyp · Deutsch · Simulation

Fplo Lotse zeigt in sechs Schritten, wie ein Assistent mit KI einem Bahnunternehmen hilft, eine verspätete
Fahrplananordnung (Fplo) zu lesen, zu prüfen und umzusetzen. Die Planerin entscheidet, der Lotse macht die Fleißarbeit.

## Der Anlass

Am 9. Dezember 2026 kritisierten Die Güterbahnen und mofair in einer gemeinsamen Pressemitteilung die
InfraGO (Netzgesellschaft der Deutschen Bahn): Zum Fahrplanwechsel fehlen tausende Baufahrpläne, also
Feinplanungsergebnisse (FPE) und Fahrplananordnungen (Fplo). Laut InfraGO liegen bis Ende Januar 2027 nur 62 Prozent
vor, bis Ende Februar 81 Prozent. Ohne diese Unterlagen können die Unternehmen weder Personal noch Fahrzeuge
verlässlich planen, und Fahrgäste stehen ohne Information am Bahnsteig.

Der Lotse löst das Grundproblem nicht: Die Fplo muss trotzdem pünktlich kommen. Er zeigt aber, wie viel Zeit KI
einem Unternehmen zurückgibt, wenn eine Fplo spät und fehlerhaft eintrifft.

## Der Fall in sechs Schritten

Die erfundene Weserbergbahn fährt die Linie R2 von Hannover Hbf nach Göttingen. Von Freitag, 15. Januar 2027,
22:30 Uhr bis Montag, 18. Januar 2027, 04:30 Uhr ist die Strecke zwischen Alfeld (Leine) und Kreiensen gesperrt.
Die Fplo trifft am 6. Januar ein, 9 Tage vor der Sperrung und 12 Tage nach der Frist.

| Schritt | Was Sie sehen | Was der Lotse tut |
|---|---|---|
| Eingang | Fristen bis zur Sperrung | Rechnet die Arbeit von Hand und mit dem Lotsen gegen |
| Lesen | Die Fplo als Datei, die Strecke | Macht aus 12 Seiten 40 Züge, eine Zeile je Zug |
| Prüfen | Bildfahrplan mit drei Markierungen | Fünf Prüfungen, drei Fehler, schreibt die Rückfrage |
| Umplanen | Fahrzeuge am Samstag | Findet 16 Fahrten ohne Fahrzeug und schlägt eine Überführung vor |
| Informieren | Wann die Fahrgäste es erfahren | Schreibt die Fahrgastinfo aus der geprüften Liste |
| Bilanz | Planerzeit je Aufgabe | Was sich ändert, und was bleibt |

Am Wochenende fahren 72 Fahrten. Von Hand braucht die Fplo 19,9 Stunden, mit dem Lotsen 1,5 Stunden; die
Fahrgäste erfahren es 8 statt 3 Tage vorher.

## Was echt ist und was nicht

- **Echt:** die Kritik und die Zahlen 62 und 81 Prozent (eine Aussage der InfraGO) aus der Pressemitteilung von
  Die Güterbahnen und mofair vom 9. Dezember 2026; die Bahnhöfe der Strecke und ihre Reihenfolge.
- **Erfunden:** die Weserbergbahn, ihr Fahrplan, die Sperrung, die Fplo und ihre drei Fehler, die Frist von drei Wochen, die Fahrzeuge und
  alle Zeitannahmen. `tools/build-data.mjs` schreibt sie nach `data/case.js`; `--check` prüft, dass beides passt.
- **Simuliert:** der Lotse und seine KI. Die Seite hat keinen Live-Betrieb: Sie ruft kein Modell auf, verbindet
  sich mit keinem Server und speichert nichts.

## Aufbau

- `index.html`, `css/app.css`, `js/app.js`: die Seite auf Vici 2.0 (ViciDesign `bc5a0e6`), unverändert in `vici/`.
- `js/engine.js`: jede Zahl der Seite, in Browser und Node gleich. `js/glossary.js`: Kurzformen.
- `tests/`: die Testsuiten, alle mit `NODE_PATH="$(npm root -g)" node tests/run-all.mjs`.
- `history/GATES.md`: die Abnahmekriterien, mit `gate-check --cwd . --jobs 1` aus dem Wurzelverzeichnis.
- `history/REVIEW.md`: die Reviews und was sie fanden. `history/screenshots/`: Bilder aller Schritte.

## Lizenz

Code und Text: Victor Pflüger. Vici liegt mit eigener Lizenz in `vici/`.

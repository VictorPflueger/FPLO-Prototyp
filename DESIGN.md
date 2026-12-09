# Fplo Lotse: Gestaltung

Fplo Lotse ist in Vici 2.0 gezeichnet (ViciDesign `bc5a0e6`), unverändert aus `vici/`. Diese Datei hält fest, was
die Seite hinzufügt und warum. Vicis eigenes DESIGN.md enthält die Regeln.

## Der Bildschirm

`body.vc-screen`: das Band (Name mit dem Symbol memo, SIMULATION, sechs Schritte, So geht’s, das Design), die Aussage
mit vier Kennzahlen, zwei Felder, die Entscheidungsleiste und die Zeile „Erstellt von“ im Fuß. Links steht immer,
**was Fplo und Fahrplan zeigen**, rechts, **was der Lotse daraus macht**.

| Schritt | Abbildung n.1 | Abbildung n.2 |
|---|---|---|
| 1 Eingang | Zeitleiste: Frist, Eingang, Dienstplan, Sperrung | Arbeit an der Fplo, von Hand und mit dem Lotsen |
| 2 Lesen | Seite 1 der Fplo als Datei | Streckenkarte mit der Sperrung, Liste der Züge |
| 3 Prüfen | Bildfahrplan am Samstag, drei Markierungen | Fünf Prüfungen, drei Fehler, Rückfrage der KI |
| 4 Umplanen | Fahrzeugumlauf am Samstag | Vorschlag der KI |
| 5 Informieren | Zeitleiste der Fahrgastinfo | Texte der KI |
| 6 Bilanz | Planerzeit je Aufgabe (Balken) | Was sich ändert, und was bleibt |

## Farbe

| Farbe | Bedeutung |
|---|---|
| Grau (`--vc-data-rest`) | Alles, was nicht in Frage steht |
| Der Punkt (`--vc-data-point`) | Worum es in der Abbildung geht: die Sperrung, die Fehler, die fehlenden Fahrten |
| Info (`--vc-info-*`) mit dem Funken | Was die KI geschrieben oder gefunden hat (`vc-callout--ai`) |
| Tinte auf `--vc-surface-selected` | Sie: Ihre Freigabe |

## Bewegung

Der Marker zieht über eine Kennzahl, die eine Entscheidung bewegt hat (Vici.figure). Sonst bewegt sich nichts.
Mit reduzierter Bewegung zeichnet nichts.

## Eingehaltene Regeln

- Nichts geht von selbst weiter (`history/idle-gate.mjs`).
- Namen statt Nummern, wo es geht; Zugnummern bleiben, weil Planerinnen in ihnen denken.
- Jeder Zähler öffnet die Liste, die er zählt.
- Kurzformen mit zwei Großbuchstaben (InfraGO) werden beim ersten Auftreten je Schritt ausgeschrieben
  (`js/glossary.js`); Namen mit Bindestrich und Kurzform vermeidet die Seite, weil Vicis Prüfung sie nicht auflöst.
- Grafiken werden in ihrer Breite gezeichnet, damit ihre Schrift 14 px bleibt.
- Nichts wird gespeichert: Nur Vici hält `vc-theme` und `vc-guide`.

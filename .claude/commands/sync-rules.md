---
description: Regelwerk (simple_dsa.md) mit Generator-Definitionen und Cheatsheet abgleichen
argument-hint: "[Bereich, z. B. Zauber, Liturgien, Waffen – leer = alles]"
---

Gleiche die Regeln von Simple DSA zwischen diesen drei Dateien ab:

- `simple_dsa.md`: das Regelwerk. Es ist **maßgeblich**.
- `character_generator/simple_dsa_definitions.js`: `defText`-YAML mit `globals` (u. a. Formeln, AP), Sektionen, Katalogen, Zaubern, Liturgien.
- `simple_dsa_cheatsheet.html`: Kurzreferenz für den Spieltisch.

Bereich: $ARGUMENTS (leer = alle Bereiche)

## Vorgehen

1. **Bestandsaufnahme, noch ohne Änderungen.** Lies die relevanten Abschnitte aller drei Dateien und vergleiche je Bereich:
   - Eigenschaften und Ressourcen: Basis-Eigenschaften, Formeln (LE/AE/KE/MR), Startwerte.
   - AP-Ökonomie: Start-AP je Machtniveau, Steigerungskosten (`cost_per_increment`, `tri`-Kosten), Steigerungsgrenzen.
   - Talente: Gruppen, Namen, Basis-Eigenschaften.
   - Sprachen, Waffen, Rüstungen, Ausrüstung: Kataloge und Werte.
   - Zauber: Namen, Lehrfach/Kategorie, Kosten, Grundeffekt, Modifikatoren.
   - Gottheiten, Liturgien, Grundsegnungen, Liturgiekenntnis.
   - Cheatsheet: Proben, Modifikatoren, Heldenpunkte, Nah-/Fernkampf, Rüstung und Heilung, Zauber wirken, Liturgien, AP und Ressourcen.
2. **Berichte die Unterschiede als Tabelle:** Bereich | Element | Regelwerk | Generator | Cheatsheet | Vorschlag. Markiere die Fälle, in denen das Regelwerk selbst unklar oder widersprüchlich ist. Diese **nicht** eigenmächtig entscheiden, sondern nachfragen.
3. **Erst nach Bestätigung** Generator und Cheatsheet an das Regelwerk anpassen. `simple_dsa.md` nur ändern, wenn der Nutzer das ausdrücklich will.

## Regeln beim Anpassen

- Generator-Änderungen bleiben in der YAML (`simple_dsa_definitions.js`, ggf. `simple_dsa_layout.js`). `app.js` nur anfassen, wenn die Konfiguration eine Regel nicht ausdrücken kann. Dann generisch erweitern und einen Test in `app.test.cjs` ergänzen (siehe CLAUDE.md).
- Umbenannte oder entfernte IDs brechen Spielstände. Prüfe `character_generator/examples/*.sav` und passe sie an oder ergänze eine Migration.
- Alle sichtbaren Texte auf Deutsch, Begriffe genau wie im Regelwerk.
- Danach `cd character_generator && node --test app.test.cjs` ausführen und das Ergebnis berichten.
- Zum Schluss knapp zusammenfassen: was angepasst wurde, was offen ist, welche Rückfragen es gibt.

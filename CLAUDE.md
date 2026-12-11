# CLAUDE.md

Simple DSA ist eine vereinfachte Variante von *Das Schwarze Auge* mit einer einzigen Währung: Abenteuerpunkte (AP). Dieses Repo enthält das Regelwerk und einen konfigurationsgetriebenen, systemunabhängigen Charaktergenerator.

Ars Magica und Shadowrun dienen als Machbarkeitsnachweis: Sie zeigen, dass ein neues Rollenspielsystem nur durch Konfiguration hinzukommt, ohne den Generator-Code zu ändern. Jede Generator-Änderung muss diese Eigenschaft erhalten.

## Repo-Aufbau

- `simple_dsa.md`: das komplette deutsche Regelwerk (Quelle der Wahrheit für die Regeln).
- `ars_magica.md`: das komplette Ars-Magica-Regelwerk unter CC-BY-SA 4.0 (Lizenzhinweis steht in der Datei; er muss erhalten bleiben).
- `index.html`: Startseite mit Systemauswahl (`dsa`/`ars`/`sr`) und drei Modi:
  - Regelwerk: lädt `<system>.md` und rendert es mit `marked`. Für Shadowrun gibt es kein Regelwerk (urheberrechtlich geschützt), nur einen Hinweis.
  - Charaktergenerator: lädt `character_generator/index.html?system=<system>` in einem iframe.
  - Cheatsheet und Welt (`aventurien.md`): nur für DSA.
  - Auf GitHub Pages (`*.github.io`) rendert Pages die `.md` selbst zu `.html`; deshalb lädt `index.html` dort `<system>.html`. Diese HTML-Dateien liegen nicht im Repo, und das ist so gewollt.
- `aventurien.md`: Weltbeschreibung (Völker, Professionen, Regionen, Götter). Gespielt wird um **1000 BF**: Kaiser Hal regiert, Borbarad ist nur eine Legende, Schattenlande gibt es nicht. Neue Weltinhalte müssen zu dieser Zeit passen. Die Ankerlinks sind feste ASCII-`<a id>`, weil `marked` und GitHub Pages Überschriften-IDs unterschiedlich bilden. Die Datei enthält die ganze Weltbeschreibung in einem Dokument, auch die ausführlichen Abschnitte zu Völkern, Professionen und Regionen samt Herkunfts-Porträts und Bildquellen. Aufbau:
  - Kapitel sind `##`, Unterkapitel (z. B. eine Region) `###`, deren Abschnitte `####`, Geschichtentitel `#####`.
  - Vor jedem Kapitel und Unterkapitel steht ein fester Anker `<a id>`.
  - Unter jedem `###` steht eine Navigationszeile `<small class="kapitelnav">` mit Links zum Inhaltsverzeichnis, zum Kapitelanfang und zum nächsten Unterkapitel.
  - Das Inhaltsverzeichnis listet alle Kapitel und Unterkapitel.
  - Neue Unterkapitel: Anker, Navigationszeile und Eintrag im Inhaltsverzeichnis ergänzen und die Navigationszeile des vorigen Unterkapitels anpassen.
- `welt/`: Medien zu `aventurien.md`.
  - `welt/bilder/` enthält nur gemeinfreie oder CC0-Werke, keine DSA-Illustrationen. Die Nachweise stehen in `aventurien.md` unter `#bildquellen`.
  - `welt/karte/` enthält vereinfachte SVG-Karten nach den Geodaten von avesmaps.de (Grundlage: offizielle Aventurienkarte, Lizenz des Ulisses-Kartenpakets: nur nicht-kommerziell, als Fanprojekt gekennzeichnet; der Lizenzhinweis auf der Übersichtskarte und in `aventurien.md` muss erhalten bleiben).
    - `avesmaps_import.py` holt Küste, Inseln, Regionen, Städte, Flüsse und Gebirge von avesmaps.de und schreibt `kartendaten.py`. Diese Datei wird erzeugt und nicht von Hand bearbeitet. Optional nimmt das Skript ein Cache-Verzeichnis als Argument.
    - `karten.py` zeichnet daraus die Übersichtskarte und die Regionsausschnitte.
    - Ablauf: `python3 welt/karte/avesmaps_import.py`, dann `python3 welt/karte/karten.py`.
    - Neue Region: die avesmaps-Gebiete in `REGIONEN` (Importskript) und den Ausschnitt in `REGION_PAGES` (`karten.py`) ergänzen. Orte, Flüsse, Gebirge und Markierungspunkte stehen in `ORTE`, `FLUESSE`, `GEBIRGE` und `PUNKTE` im Importskript; markierte Gebiete (z. B. Siedlungsgebiete von Völkern) in `FLAECHEN`, zusammengesetzt aus avesmaps-Landschaften. In `karten.py` werden sie mit `marker()` bzw. `flaeche()` in `REGION_PAGES` eingetragen.
    - Die Provinzen des Mittelreichs um 1000 BF stehen in `PROVINZEN`. avesmaps zeigt die politische Lage von 1049 BF; die Provinzen von 1000 BF werden daraus aus späteren Gebieten und Baronien zusammengesetzt (Begründung im Kommentar dort). Ihre Fläche bildet die Region Mittelreich. Die Flächen der einzelnen Provinzen berechnet `karten.py` (`province_areas()`) aus dem Umriss des Mittelreichs und den Provinzgrenzen; in `REGION_PAGES` stehen sie wie Regionen (z. B. `"kosch": (["kosch"], …)`).
- `simple_dsa_cheatsheet.html`: Kurzreferenz für den Spieltisch, eigenständiges HTML.
- `dsa_simulator.py`: einmaliger Test der Kampfregeln (pandas). Wird nicht gepflegt; nur ändern, wenn das ausdrücklich verlangt wird.
- `character_generator/`
  - `index.html`: Shell. `SYSTEM_CONFIG` ordnet `?system=dsa|ars|sr` den Definitions-/Layout-Dateien und Beispielcharakteren zu; dann werden defs → layout → `app.js` geladen.
  - `app.js`: generische Laufzeit (State, YAML-Parsing, Normalisierung, Rendering, Neuberechnung, Sichtbarkeit, Speichern/Laden).
  - `simple_dsa_definitions.js` / `ars_magica_definitions.js` / `shadowrun_definitions.js`: `defText`, YAML als JS-String (Sektionen, Gruppen, Items, Formeln, Globals).
  - `simple_dsa_layout.js` / `ars_magica_layout.js` / `shadowrun_layout.js`: `layText`, YAML als JS-String (Seiten, Raster, Spalten, Sichtbarkeit, Druck).
  - `style.css`: Bildschirm- und Druck-Styles (Druck nur im Block `@media print`).
  - `examples/*.sav`: Beispielcharaktere (YAML, `save_format: character_state_v2`).
  - `app.test.cjs`: Tests mit `node:test`; lädt `app.js` in einer `vm`-Sandbox.

## Befehle

```sh
cd character_generator && node --test app.test.cjs   # Tests
python3 -m http.server                               # aus dem Repo-Root, dann /index.html oder /character_generator/?system=dsa öffnen
```

Kein Build-Schritt, keine Abhängigkeiten außer js-yaml (CDN) im Generator und marked (CDN) auf der Startseite.

## Zwei Arbeitsweisen

### 1. Regelwerk redigieren (`simple_dsa.md`)

- Bei Änderungen, die nur die Regeln betreffen, nur `simple_dsa.md` bearbeiten. Generator-Definitionen, Cheatsheet, Code und Tests erst anpassen, wenn das ausdrücklich verlangt wird.
- Bei reiner Redaktionsarbeit keine Tests oder Git-Prüfungen ausführen, außer sie werden verlangt.
- Der Text soll sich lesen, als wäre er von Anfang an für das Regelwerk geschrieben: kein Bezug auf den Prompt, den Nutzer oder den Bearbeitungsprozess.
- Klar und direkt formulieren: Standardeffekte, Grenzen, Beispiele. Ausdrücklich sagen, ob ein Effekt zur Grundversion eines Zaubers gehört oder einen Modifikator braucht.
- Konsistenz mit dem Rest des Dokuments halten (Begriffe, Abkürzungen, Tabellenformat, AP-Kosten).
- Den Abgleich mit Generator und Cheatsheet übernimmt später `/sync-rules`.

### 2. Am Generator arbeiten (`character_generator/`)

**Grundprinzip:** `app.js`, `index.html` und `style.css` bleiben eine RPG-unabhängige Hülle. Spielspezifisches Verhalten gehört in die Definitions- und Layout-YAML. Ein neues System soll sich hinzufügen lassen, indem man ein neues defs/layout-Paar in `SYSTEM_CONFIG` einträgt, ohne Laufzeitcode zu ändern.

- Neue Mechaniken zuerst als Daten modellieren (Formel-IDs, Felder, Sektionen, Sichtbarkeitsregeln). Den Laufzeitcode nur ändern, wenn die Konfiguration sie nicht ausdrücken kann, und ihn dann generisch erweitern.
- Keine spiel- oder lore-spezifischen Begriffe (z. B. `MU`, `Zauber`, `Hermetic`) in `app.js` fest einbauen. Labels und IDs kommen aus der YAML.
- Nur Vanilla JS/HTML/CSS. Keine Frameworks, kein TypeScript, keine Bundler, keine ES-Module.
- Vorhandene Hilfsfunktionen wiederverwenden (`parseNum`, `get`, `tri`, `basisFrom`, `cpi`, `total`, Key-Helper). Konventionen: `snake_case`-IDs in der YAML, camelCase in JS.
- Formeln:
  - Sektionsformeln laufen über `calc_id` in `total()` (`value_only`, `level_cost`, `base_plus_value`, `base_plus_value_minus_10`, `weighted_base_value`, …).
  - Globale Formeln stehen unter `globals.formulas` und werden über `GLOBAL_FORMULA_HANDLERS` nach `type` aufgelöst.
  - Neue Formeln mit sicherem Fallback und abwärtskompatibel hinzufügen.
  - `sum_terms`, `scaled_sum_terms` und `selected_section_item_value_plus_terms` runden mit `round: ceil|floor|round` das Ergebnis; derselbe Schlüssel an einem einzelnen Term rundet nur diesen.
  - `globals.ap_label` benennt die Punktewährung in der Kopfleiste (Standard `AP`, Shadowrun `Karma`).
  - `tri(n)` ist die Dreieckszahl n(n+1)/2 (Steigerungskosten), *kein* Mittelwert.
- Darstellung: Der Bogen ist ein helles A4-Blatt, am Bildschirm wie im Druck (`Einstellungen.print.content_width: 194mm`). Unter 700 px wird er einspaltig. Layout-Optionen:
  - pro System `Einstellungen.theme` (Farben, Schriften);
  - pro Seite `titel` und `seitenkopf: false`;
  - pro Tabellenspalte `show_if`: Regel gegen die Felder der eigenen Zeile; die Spalte erscheint nur, wenn eine Zeile sie braucht, sonst bleibt die Zelle leer (z. B. Parade nur bei Nahkampfwaffen);
  - pro Bereich `titel_anzeigen`, `hinweis` und `leerzeilen` (Linien zum Ausfüllen nur im Druck; am Bildschirm bleibt ihr Platz frei).
  - Am Bildschirm teilt `paginatePages` jede Layoutseite in A4-Blätter auf wie der Druck (Blöcke rutschen aufs nächste Blatt, Seitenzahl unten rechts); `alignAreaContent` lässt den Inhalt nebeneinanderliegender Bereiche auf gleicher Höhe beginnen.
- Der aktuelle Charakter wird automatisch im localStorage gespeichert, als v2-Spielstand unter `charaktergenerator.<system>`.
- Sichtbarkeitsoperatoren: `equals`, `not_equals`, `in`, `not_in`, `has_value`, `is_empty`, `greater_than`, `less_than`, `greater_equal`, `less_equal`. Keine neuen erfinden, wenn diese reichen.
- AP- und Stat-Zähler müssen nach jeder relevanten Eingabe synchron bleiben.
- Werden YAML-IDs oder Keys umbenannt, bricht das bestehende `.sav`-Dateien. Die Beispiele in `examples/` mitziehen oder in `applySaveData` eine Migration ergänzen.
- CSS: `:root`-Variablen beibehalten, kompakte Druckausgabe und die Klassen `print-page-break-before/after` erhalten. Keine großflächigen Änderungen, die dichte Tabellen kaputt machen.
- Der Generator läuft vollständig im Client. Die einzige externe Abhängigkeit ist das js-yaml-CDN.

**Vor dem Abschluss von Generator-Änderungen:** `node --test app.test.cjs` muss grün sein. Für neues generisches Verhalten einen Test in `app.test.cjs` ergänzen, mit einer minimalen Fake-Konfiguration statt echter DSA-Daten. Wenn sich UI oder Layout ändern, im Browser prüfen: keine Konsolenfehler, Beispielcharaktere laden, Druckansicht kompakt.

## Sprache

- Alle Spielinhalte und alle sichtbaren UI-Texte sind auf Deutsch, einschließlich Fehlermeldungen in der UI.
- Code-Kommentare und Bezeichner dürfen englisch sein.

## Fachbegriffe

Eigenschaften: MU (Mut), KL (Klugheit), IN (Intuition), CH (Charisma), GE (Gewandtheit), KK (Körperkraft), KO (Konstitution).

Ressourcen:
- LE: Lebensenergie
- AE: Astralenergie
- KE: Karmaenergie
- MR: Magieresistenz
- Heldenpunkte

Weitere Begriffe:
- Talente
- Probe
- Schwelle
- Basiswert
- Steigerung
- Charakterbogen
- Zauber/Liturgien

Die genauen Formeln stehen in `simple_dsa.md` und `simple_dsa_definitions.js`. Bei Abweichungen gilt das Regelwerk.

## Git

- Niemals committen oder pushen; der Nutzer committet selbst.
- Die Quellmaterialien im Root (`*.pdf`, `The_*_Tribunal.md`, `[AM5e]*.txt`) sind lokale Referenzen und stehen in `.gitignore`. Lesen ist in Ordnung, aber nicht wörtlich in `simple_dsa.md` übernehmen: Das DSA-Material ist urheberrechtlich geschützt.

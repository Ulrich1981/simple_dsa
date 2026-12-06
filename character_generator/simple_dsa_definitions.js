var defText = `
globals:
  ap_total: 4000
  formulas:
    value_only:      { type: "value" }
    base_plus_value: { type: "sum" }
    display_basis:
      type: "item_basis"
    display_total:
      type: "item_total"
    display_basis_formula:
      type: "item_basis_formula"
    display_total_formula:
      type: "item_total_formula"
    weighted_base_value:
      type: "weighted"
      params: { b: 2, w: 3 }
    weapon_attack_value:
      type: "selected_group_total_plus_field_minus_section_field"
      params:
        selected_field_id: "kampftalent"
        source_section_id: "Talente"
        source_group_id: "kampf"
        add_field_id: "f2"
        subtract_section_id: "Rüstung"
        subtract_item_id: "armor_1"
        subtract_field_id: "kampf"
        bracket: "selected_value"
    weapon_parry_value:
      type: "field_plus_section_field"
      params:
        own_field_id: "f3"
        section_id: "Rüstung"
        item_id: "armor_1"
        section_field_id: "armor"
    armor_rs:
      type: "sum_terms"
      params:
        terms:
          - { source: "section_item_field", section_id: "Rüstung", item_id: "armor_1", field_id: "armor" }
    # Rüstungsmali werden negativ angezeigt: Körper gilt für Athletik und Heimlichkeit; Kampf für Kampfproben
    armor_body_penalty:
      type: "scaled_sum_terms"
      params:
        scale: -1
        terms:
          - { source: "section_item_field", section_id: "Rüstung", item_id: "armor_1", field_id: "malus" }
    armor_combat_penalty:
      type: "scaled_sum_terms"
      params:
        scale: -1
        terms:
          - { source: "section_item_field", section_id: "Rüstung", item_id: "armor_1", field_id: "kampf" }
    weapon_damage_roll:
      type: "dice_plus_field"
      params:
        dice: "1W6"
        own_field_id: "f1"

sections:
  - id: Kopfzeile
    label: "Charakter"
    type: "header"
    items:
      # Jede Zeile: frei beschreibbarer Name und Waffenwerte
      - id: character
        label: ""                  # frei befüllbar
        fields:                    # zusätzliche Felder in dieser Zeile
          - id: race
            label: "Rasse"
            type: "select"
            value: ""
            empty_label: "-- Rasse auswählen --"
            options: ["Mensch", "Elf", "Halbelf", "Zwerg"]
          - id: profession
            label: "Profession"
            type: "select"
            value: ""
            empty_label: "-- Profession auswählen --"
            options: ["Abenteurer", "Barde", "Dieb/Streuner", "Geweihter", "Jäger/Waldläufer", "Krieger", "Magier", "Magiedilettant", "Söldner"]
          - { id: culture, label: "Kultur", type: "text", value: "" }
          - { id: age, label: "Alter", type: "text", value: "" }
          - { id: home, label: "Heimat", type: "text", value: "" }
          - { id: concept, label: "Konzept / Herkunft", type: "text", value: "" }
  - id: Eigenschaften
    label: "Eigenschaften"
    calc_id: "value_only"
    cost_per_increment: 20
    items:
      - { id: MU, label: "Mut", value: 0 }
      - { id: KL, label: "Klugheit", value: 0 }
      - { id: IN, label: "Intuition", value: 0 }
      - { id: CH, label: "Charisma", value: 0 }
      - { id: GE, label: "Gewandtheit", value: 0 }
      - { id: KK, label: "Körperkraft", value: 0 }
      - { id: KO, label: "Konstitution", value: 0 }
  
  - id: Ressourcen
    label: "Ressourcen"
    calc_id: "weighted_base_value"
    cost_per_increment: 20
    items:
      - id: LE
        label: "Lebensenergie"
        basis: [KK, KO, KO]
        value: 0
        fields:
          - { id: current, type: "number", value: 0 }
      - id: AE
        label: "Astralenergie"
        # Magiebegabt: Elf, Halbelf, Magier oder Magiedilettant, aber nicht Geweihter. Der Anker wird bei den Zaubern wiederverwendet.
        show_if: &magiebegabt
          logic: "and"
          rules:
            # Geweihte haben nie Astralenergie, auch geweihte Elfen und Halbelfen nicht
            - { field: "Kopfzeile-character-profession", operator: "not_equals", value: "Geweihter" }
            - logic: "or"
              rules:
                - { field: "Kopfzeile-character-race", operator: "in", values: ["Elf", "Halbelf"] }
                - { field: "Kopfzeile-character-profession", operator: "in", values: ["Magier", "Magiedilettant"] }
        basis: [KL, IN, CH]
        value: 0
        fields:
          - { id: current, type: "number", value: 0 }
      - id: KE
        label: "Karmaenergie"
        show_if:
          field: "Kopfzeile-character-profession"
          operator: "equals"
          value: "Geweihter"
        basis: [MU, IN, CH]
        value: 0
        fields:
          - { id: current, type: "number", value: 0 }
      - id: MR
        label: "Magieresistenz"
        calc_id: "base_plus_value_minus_10"
        basis: [MU, KL, KO]
        value: 0
      - id: Heldenpunkte
        label: "Heldenpunkte"
        calc_id: "value_only"
        cost_per_increment: 100
        value: 0
        fields:
          - { id: current, type: "number", value: 0 }

  - id: Talente
    label: "Talente"
    calc_id: "base_plus_value"
    cost_per_increment: 5
    # Steigerungsgrenze: Wert höchstens Basiswert (außer durch Heldenpunkte oder Artefakte)
    max_value_from_basis: true
    max_value_hint: "Über dem Basiswert, nur mit Heldenpunkten oder Artefakten"
    groups:
      - id: kampf
        label: "Kampftalente"
        basis: [MU, GE, KK]
        items:
          - { id: waffenloser_nahkampf, label: "Waffenlos", value: 0 }
          - { id: bewaffneter_nahkampf, label: "Bewaffnet", value: 0 }
          - { id: wurfwaffen, label: "Wurfwaffen", value: 0 }
          - { id: schusswaffen, label: "Schusswaffen", value: 0 }
      - id: koerper
        label: "Körperliche Talente"
        basis: [GE, KK, KO]
        items:
          # IDs "akrobatik", "reiten" bleiben, damit bestehende Spielstände gültig bleiben
          - { id: akrobatik, label: "Athletik", value: 0 }
          # Das Fach (z. B. Schmied) wird in der Spalte "Fach" notiert
          - { id: handwerk, label: "Handwerk", value: 0, fields: [{ id: fach, type: "text", value: "" }] }
          - { id: reiten, label: "Tierführung", value: 0 }
      - id: gesellschaft
        label: "Gesellschaftliche Talente"
        basis: [IN, CH, CH]
        items:
          - { id: etikette, label: "Etikette", value: 0 }
          - { id: gassenwissen, label: "Gassenwissen", value: 0 }
          # ID bleibt "schaetzen", damit bestehende Spielstände gültig bleiben
          - { id: schaetzen, label: "Handeln", value: 0 }
          - { id: lehren, label: "Lehren", value: 0 }
          - { id: menschenkenntnis, label: "Menschenkenntnis", value: 0 }
          - { id: ueberzeugen, label: "Überzeugen", value: 0 }
          - { id: vortrag, label: "Vortrag", value: 0 }
      - id: wissen
        label: "Wissenstalente"
        basis: [KL, KL, IN]
        items:
          - { id: alchemie, label: "Alchemie", value: 0 }
          - { id: goetter_und_kulte, label: "Götter und Kulte", value: 0 }
          - { id: kriegskunst, label: "Kriegskunst", value: 0 }
          - { id: magiekunde, label: "Magiekunde", value: 0 }
          - { id: gelehrsamkeit, label: "Gelehrsamkeit", value: 0 }
          - { id: heilkunde, label: "Heilkunde", value: 0 }
      - id: natur
        label: "Naturtalente"
        basis: [IN, GE, KO]
        items:
          - { id: jagen, label: "Jagen", value: 0 }
          - { id: sinnesschaerfe, label: "Sinnesschärfe", value: 0 }
          - { id: wildnisleben, label: "Wildnisleben", value: 0 }
      - id: gauner
        label: "Gaunertalente"
        basis: [MU, IN, GE]
        items:
          - { id: heimlichkeit, label: "Heimlichkeit", value: 0 }
          - { id: gluecksspiel, label: "Glücksspiel", value: 0 }
          # ID bleibt "diebstahl", damit bestehende Spielstände gültig bleiben
          - { id: diebstahl, label: "Fingerfertigkeit", value: 0 }
          - { id: schloesser_knacken, label: "Schlösser knacken", value: 0 }

  - id: SprachenKatalog
    label: "Sprachenkatalog"
    calc_id: "value_only"
    exclude_from_ap: true
    items:
      - {id: "Garethi", label: "Garethi", value: 0}
      - {id: "Isdira", label: "Isdira", value: 0}
      - {id: "Rogolan", label: "Rogolan", value: 0}
      - {id: "Tulamydia", label: "Tulamydia", value: 0}
      - {id: "Thorwalsch", label: "Thorwalsch", value: 0}
      - {id: "Alaani", label: "Alaani", value: 0}
      - {id: "Mnujuka", label: "Mnujuka", value: 0}
      - {id: "Mohisch", label: "Mohisch", value: 0}
      - {id: "Zelemia", label: "Zelemia", value: 0}
      - {id: "Trollisch", label: "Trollisch", value: 0}
      - {id: "Rssahh", label: "Rssahh", value: 0}
      - {id: "Koboldisch", label: "Koboldisch", value: 0}
      - {id: "Orkisch", label: "Orkisch", value: 0}
      - {id: "Goblinisch", label: "Goblinisch", value: 0}
      - {id: "Atak", label: "Atak", value: 0}
      - {id: "Zhayad", label: "Zhayad", value: 0}
      - {id: "Füchsisch", label: "Füchsisch", value: 0}
      - {id: "Bosparano", label: "Bosparano", value: 0}
      - {id: "Asdharia", label: "Asdharia", value: 0}
      - {id: "Ur-Tulamydia", label: "Ur-Tulamydia", value: 0}
      - {id: "Yash'Hualay", label: "Yash'Hualay", value: 0}
      - {id: "Drachisch", label: "Drachisch", value: 0}
  - id: Sprachen
    label: "Sprachen"
    cost_per_increment: 2
    calc_id: "base_plus_value"
    basis: [KL, IN, CH]
    allowed_text_values: ["M"]
    repeatable_rows:
      enabled: true
      min_rows: 1
      default_rows: 6
      template_item_id: "sprache_01"
      add_label: "+ Sprache"
      remove_label: "Entfernen"
    items:
      - id: sprache_01
        label: ""
        value: 0
        fields:
          - id: label
            type: "select"
            value: ""
            allow_empty: true
            empty_label: "-- Sprache auswählen --"
            options_from:
              section_id: "SprachenKatalog"
              exclude_selected_from_section: "Sprachen"
              exclude_selected_field_id: "label"
            on_change_set_label_from_source: false
            rerender_on_change: true

  - id: Waffen
    label: "Waffen"
    calc_id: "value_only"
    cost_per_increment: 0
    exclude_from_ap: true
    repeatable_rows:
      enabled: true
      min_rows: 1
      default_rows: 3
      template_item_id: "weapon_1"
      add_label: "+ Waffe"
      remove_label: "Entfernen"
    items:
      - id: weapon_1
        label: ""
        fields:
          - { id: kampftalent, type: "select", value: "", options_from: { section_id: "Talente", group_id: "kampf" }, rerender_on_change: true }
          - { id: f1, type: "number", value: "" }
          - { id: f2, type: "number", value: "" }
          - { id: f3, type: "number", value: "" }
          - { id: geschwindigkeit, type: "number", value: "" }
          - { id: reichweite, type: "number", value: "" }
          - { id: verbergen, type: "number", value: "" }

  - id: Rüstungskatalog
    label: "Rüstungskatalog"
    calc_id: "value_only"
    cost_per_increment: 0
    exclude_from_ap: true
    items:
      - id: lederruestung
        label: "Lederrüstung"
        value: 1
        fields:
          - { id: armor, type: "number", value: 1 }
          - { id: malus, type: "number", value: 1 }
          - { id: kampf, type: "number", value: 0 }
      - id: verstaerkte_lederruestung
        label: "Verstärkte Lederrüstung"
        value: 2
        fields:
          - { id: armor, type: "number", value: 2 }
          - { id: malus, type: "number", value: 2 }
          - { id: kampf, type: "number", value: 1 }
      - id: kettenhemd
        label: "Kettenhemd"
        value: 3
        fields:
          - { id: armor, type: "number", value: 3 }
          - { id: malus, type: "number", value: 3 }
          - { id: kampf, type: "number", value: 1 }
      - id: schuppenpanzer
        label: "Schuppenpanzer"
        value: 4
        fields:
          - { id: armor, type: "number", value: 4 }
          - { id: malus, type: "number", value: 4 }
          - { id: kampf, type: "number", value: 2 }
      - id: plattenpanzer
        label: "Plattenpanzer"
        value: 5
        fields:
          - { id: armor, type: "number", value: 5 }
          - { id: malus, type: "number", value: 5 }
          - { id: kampf, type: "number", value: 2 }

  - id: Rüstung
    label: "Rüstung"
    calc_id: "value_only"          # keine Berechnung
    cost_per_increment: 0          # keine Kosten
    exclude_from_ap: true        # nicht in AP-Zähler einbeziehen
    items:
      # Jede Zeile: frei beschreibbarer Name und drei Werte
      - id: armor_1
        label: ""                  # frei befüllbar
        fields:                    # zusätzliche Felder in dieser Zeile
          - id: armor_type
            type: "select"
            value: ""
            allow_empty: true
            empty_label: "-- Rüstung auswählen --"
            options_from:
              section_id: "Rüstungskatalog"
            on_change_set_label_from_source: false
            on_change_set_fields:
              "": { armor: 0, malus: 0, kampf: 0 }
          - { id: armor, type: "number", value: 0 }
          - { id: malus, type: "number", value: 0 }
          - { id: kampf, type: "number", value: 0 }
  - id: Ausrüstung
    label: "Ausrüstung"
    calc_id: "value_only"          # keine Berechnung
    cost_per_increment: 0          # keine Kosten
    exclude_from_ap: true        # nicht in AP-Zähler einbeziehen
    repeatable_rows:
      enabled: true
      min_rows: 1
      default_rows: 4
      template_item_id: "gear_1"
      add_label: "+ Eintrag"
      remove_label: "Entfernen"
    items:
      # Jede Zeile: frei beschreibbarer Name und drei Werte
      - id: gear_1
        label: ""
        fields:
          - { id: quantity, type: "number", value: 0 }
          - { id: note, type: "text", value: "" }
  
  - id: Zauber
    label: "Zauber"
    calc_id: "base_plus_value"
    cost_per_increment: 5
    # Steigerungsgrenze: Wert höchstens Basiswert (außer durch Heldenpunkte oder Artefakte)
    max_value_from_basis: true
    max_value_hint: "Über dem Basiswert, nur mit Heldenpunkten oder Artefakten"
    repeatable_rows:
      enabled: true
      min_rows: 1
      default_rows: 8
    common_modifiers:
      - "Kleine Manifestation (-1 Kategorie): Abgeschwächte, begrenzte Anwendung der Grundwirkung."
      - "Bereich (+2 Kategorien): Etwa 5 Schritt Radius."
      - "Selektiver Bereich (+3 Kategorien): Etwa 5 Schritt Radius; Bereich ist enthalten."
      - "Mehrere Ziele (+1 Kategorie je weiterem Ziel)."
      - "Mehrfachausprägung (+1 Kategorie je zusätzlicher passender Ausprägung)."
      - "Reichweite oder Wirkungsdauer erhöhen (+1 Kategorie je Stufe)."
      - "Erschwernis, Kosten oder Zauberdauer senken (+1 Kategorie je Stufe)."
      - "Reichweite oder Wirkungsdauer senken (-1 Kategorie je Stufe)."
      - "Erschwernis, Kosten oder Zauberdauer erhöhen (-1 Kategorie je Stufe)."
      - "Elementwahl: eigenes Element +0, angrenzend +1, missgünstig +2, feindlich +3 Kategorien."
    item_details: {
  "magischer_schutz": {
    "basis": "KL, IN, CH",
    "erschwernis": "0",
    "kosten": "20",
    "zauberdauer": "1 KR",
    "reichweite": "Berührung",
    "wirkungsdauer": "5 Min",
    "wirkung": "Verleiht dem Ziel für die Wirkungsdauer magischen Rüstungsschutz in Höhe von QP/2 (aufgerundet). Er reduziert physischen Schaden gewöhnlicher und verzauberter Waffen sowie direkten magischen Schaden, höchstens bis 0 Schaden. Er schützt nicht vor Beherrschung, Täuschungen oder anderen schadenslosen Zaubereffekten. Mehrere Anwendungen dieses Zaubers stapeln sich nicht, nur der höchste Schutz gilt.",
    "modifikatoren": [
      "Unsichtbar (+1 Kategorie): Der magische Schutz ist nicht sichtbar"
    ]
  },
  "magieresistenz": {
    "basis": "KL, IN, CH",
    "erschwernis": "0",
    "kosten": "20",
    "zauberdauer": "1 KR",
    "reichweite": "Berührung",
    "wirkungsdauer": "5 Min",
    "wirkung": "Erhöht die Magieresistenz des Ziels für die Wirkungsdauer um QP/2 (aufgerundet). Der erhöhte MR-Wert gilt sowohl für die Abwehr von Zaubern als auch für Proben, bei denen MR ausdrücklich als Bonus verwendet wird, etwa beim Durchschauen von Illusionen. Er gewährt keinen Rüstungsschutz. Mehrere Anwendungen dieses Zaubers stapeln sich nicht, nur die höchste zusätzliche MR gilt.",
    "modifikatoren": [
      "Reflektierend (+2 Kategorien): Wirft direkt gegen das geschützte Ziel gerichtete Zauber zurück, wenn dessen Probe ohne die zusätzliche MR gelungen wäre, durch sie aber scheitert. Für den ursprünglichen Wirker wird derselbe Wurf gegen dieselbe Zauberschwelle verwendet, nun mit seiner eigenen MR statt der MR des geschützten Ziels. Flächenwirkungen und verzauberte Waffen werden nicht reflektiert. Ein bereits reflektierter Zauber kann nicht erneut reflektiert werden."
    ]
  },
  "bann": {
    "basis": "KL, IN, CH",
    "erschwernis": "0",
    "kosten": "25",
    "zauberdauer": "1 KR",
    "reichweite": "Sicht",
    "wirkungsdauer": "Sofort",
    "wirkung": "Beendet eine vor der Probe bestimmte aktive magische Wirkung, wenn QP mindestens deren ursprüngliche Qualität erreicht. Auch permanente Verzauberungen und magische Beschwörungsbindungen können aufgehoben werden. Dafür müssen aber zu den Zauberkosten ebenso viele permanente AsP verwendet werden, wie in den permanenten Zauber geflossen sind. Der materielle Träger einer Verzauberung bleibt erhalten. Bereits abgeschlossene Sofortwirkungen werden nicht rückgängig gemacht."
  },
  "artefaktbindung": {
    "basis": "KL, IN, CH",
    "erschwernis": "0",
    "kosten": "10 + gespeicherter Zauber",
    "zauberdauer": "1 Std",
    "reichweite": "Berührung",
    "wirkungsdauer": "1 Monat",
    "wirkung": "Speichert einen bekannten Zaubereffekt in einem Gegenstand, einschließlich eines Zaubertranks. Der gespeicherte Zauber wird mit seinen gewählten Modifikationen gewirkt; seine erzielte Qualität wird gedeckelt durch die QP der Artefaktbindung. Die AsP des gespeicherten Zaubers kommen zu den Bindungskosten hinzu und werden nicht durch Modifikationen der Artefaktbindung verändert. Das Grundprofil speichert eine einmal auslösbare Wirkung. Ohne besonderen Auslöser aktiviert der Benutzer sie durch eine bewusste Berührung des Gegenstands, bei einem Trank durch dessen Einnahme. Beim Speichern werden Wirkung und Zielauswahl festgelegt; Reichweite und Wirkungsdauer des gespeicherten Zaubers gelten beim Auslösen vom Gegenstand aus. Es wird keine neue Zauberprobe abgelegt und keine weitere AsP-Zahlung fällig. Nach dem Auslösen ist die Ladung verbraucht. Die ungenutzte Bindung besteht bis zum Ende der Wirkungsdauer. Weitere verschiedene Zaubereffekte benötigen Mehrfachausprägung und jeweils eigene Zauberproben und AsP. Permanente Artefakte: Für ein permanentes Artefakt müssen beide Wirkungsdauern auf Permanent erhöht werden: die der Artefaktbindung (+1 Kategorie, von 1 Monat auf Permanent) und die des gespeicherten Zaubers mit Wirkungsdauer erhöhen. Der Aufschlag des gespeicherten Zaubers zählt zu dessen eigenen Modifikationen und unterliegt seiner Talentwert-Grenze. Die gespeicherte Wirkung ist dann dauerhaft aktiv, mit Bedingung immer dann, wenn die Bedingung erfüllt ist; Ladungen werden dabei nicht verbraucht. Zusätzlich zu den normalen Kosten wird 1 AsP permanent je angefangene 10 AsP des gespeicherten Zaubers gebunden. Möglich ist das nur für gespeicherte Zauber mit anhaltender Wirkung, deren Wirkungsdauer also nicht Sofort ist, etwa Magischer Schutz, Magieresistenz oder Illusion. Sofortwirkungen wie Schaden, Heilung oder Wesenbann können nicht permanent gebunden werden; eine permanente Flammenlanze oder ein permanenter Wesenbann ist daher ausgeschlossen.",
    "modifikatoren": [
      "Ladungen (+1 Kategorie je zusätzlicher Ladung): Speichert weitere einzeln auslösbare Anwendungen derselben Wirkung. Der gebundene Zauber wird bei der Erstellung nur einmal gesprochen. Seine QP gelten dann für jede der Ladungen.",
      "Bedingung (+1 Kategorie): Legt einen äußerlich feststellbaren Auslöser fest, etwa Berührung durch eine bekannte Person, ein Kommandowort oder das Öffnen eines Behälters. Beim Eintreten wird eine passende Ladung ausgelöst, höchstens einmal pro Ereignis. Die Bedingung liest keine Gedanken und erkennt keine unbekannten Identitäten.",
      "Intelligentes Artefakt (+5 Kategorien): Wählt anhand seiner wahrnehmbaren Umgebung selbstständig zwischen gespeicherten Wirkungen und entscheidet über deren Auslösung. Seine Aufgaben und Entscheidungsmöglichkeiten werden beim Speichern festgelegt. Bedingung ist enthalten und wird nicht zusätzlich bezahlt. Das Artefakt gewinnt kein fremdes Wissen, liest keine Gedanken, wirkt keine unbekannten Zauber und erzeugt keine neuen Ladungen."
    ]
  },
  "einfluss": {
    "basis": "MU, IN, CH",
    "erschwernis": "0",
    "kosten": "15",
    "zauberdauer": "1 KR",
    "reichweite": "Nah",
    "wirkungsdauer": "5 Min",
    "wirkung": "Verändert ein gewähltes Gefühl, etwa Angst, Wut, Liebe, Hass oder Schmerz. Das Ziel erlebt das Gefühl als eigene Regung und erkennt keine magische Ursache. Die QP bestimmen die Intensität: QP 1–3 erzeugen einen spürbaren Impuls, QP 4–6 ein stark handlungsleitendes Gefühl, QP 7–9 eine überwältigende Regung und QP 10+ eine das momentane Erleben beherrschende Emotion. Unmittelbar beeinträchtigte Zielaktionen sind um QP/2 erschwert. Das Gefühl kann zu dazu passendem Verhalten bewegen, erzwingt aber weder eine bestimmte Handlung noch eine Unterlassung und überwindet nicht Selbsterhaltung oder grundlegende Überzeugungen. Solcher Zwang gehört zum gleichnamigen Grundzauber. Bei unfreiwilliger Beeinflussung kommt die MR des Opfers als Erschwernis hinzu; bei mehreren Zielen die höchste MR + 1 pro weiterer Person."
  },
  "bewusstseinstruebung": {
    "basis": "MU, IN, CH",
    "erschwernis": "0",
    "kosten": "15",
    "zauberdauer": "1 KR",
    "reichweite": "Nah",
    "wirkungsdauer": "5 Min",
    "wirkung": "Trübt Konzentration und Zielklarheit. Bei QP 1–3 entsteht leichte Unruhe, bei QP 4–6 deutliche Ablenkung, bei QP 7–9 starke Verwirrung; ab QP 10 schläft das Ziel ein. Solange es wach ist, sind alle Proben des Ziels um QP/2 erschwert. Tiefe des Schlafs und Schwierigkeit des Aufweckens entsprechen der QP; starke Einflüsse oder Schmerz können es wecken. Bei unfreiwilliger Beeinflussung gelten die MR-Regeln von Einfluss."
  },
  "zwang": {
    "basis": "MU, IN, CH",
    "erschwernis": "0",
    "kosten": "15",
    "zauberdauer": "1 KR",
    "reichweite": "Nah",
    "wirkungsdauer": "5 Min",
    "wirkung": "Erzwingt während der Wirkungsdauer eine einzelne, klar festgelegte Handlung oder Unterlassung oder wahrheitsgemäße Antworten auf konkrete Fragen. Bei Antworten bestimmt die QP Anzahl und Detailtiefe: höchstens QP/2 Fragen, mindestens eine; QP 1–3 liefert eine knappe Antwort, QP 4–6 zusätzlich den unmittelbaren Zusammenhang, QP 7–9 relevante Einschränkungen und QP 10+ wichtige Einzelheiten und Zusammenhänge. Der Zauber erzwingt keine unbekannten Informationen; eine Antwort beendet ihn nicht vorzeitig. Bei einer Lähmung kann das Ziel bei QP 1–9 noch sprechen, ab QP 10 ist sie vollständig. Unfreiwillige Ziele wehren sich mit ihrer MR.",
    "modifikatoren": [
      "Selektiv (-1 Kategorie): Beschränkt den Zwang auf eine einzelne Körperfunktion oder einen eng abgegrenzten Teil der gewählten Handlung, etwa nur Sprache, Hände oder Beine."
    ]
  },
  "gedankenlesen": {
    "basis": "MU, IN, CH",
    "erschwernis": "0",
    "kosten": "20",
    "zauberdauer": "1 KR",
    "reichweite": "Nah",
    "wirkungsdauer": "1 Min",
    "wirkung": "Liest aktuelle Gedanken und erschließt mit steigender QP zunehmend tiefere Erinnerungen: QP 1–3 erfasst bewusste Gedanken und unmittelbare Absichten, QP 4–6 zusätzlich unmittelbar zusammenhängende Eindrücke und jüngere Erinnerungen, QP 7–9 zusammenhängende Erlebnisse aus der jüngeren Vergangenheit, QP 10+ auch ältere oder weniger präsente Erinnerungen, zunächst als Szenen oder Fragmente. Höhere QP erhöhen die Detailtiefe. Gefühle und aktuelle Gedanken gehören bereits zur Grundwirkung. Der Zauber liefert keine objektive Wahrheit; Irrtümer und falsche Überzeugungen bleiben erhalten. Unfreiwilliges Lesen muss die MR des Ziels überwinden; freiwilliger Austausch gehört zu Geistiger Kontakt."
  },
  "geistiger_kontakt": {
    "basis": "KL, IN, IN",
    "erschwernis": "0",
    "kosten": "20",
    "zauberdauer": "1 KR",
    "reichweite": "Sicht",
    "wirkungsdauer": "5 Min",
    "wirkung": "Übermittelt zwischen dem Zaubernden und einem lebenden Ziel freiwillig gewählte Sinneseindrücke, Gefühle oder kurze Botschaften. Der Kontakt ist in beide Richtungen offen; die Beteiligten können während der Wirkungsdauer abwechselnd senden und empfangen. Die QP bestimmen die Übermittlung: QP 1–3 vermittelt einen groben Eindruck oder eine kurze, einfache Botschaft, QP 4–6 eine klare Botschaft samt wesentlichem Zusammenhang, QP 7–9 zusätzliche Details und emotionale Färbungen, QP 10+ feine Unterschiede, Nebenumstände und Nuancen. Der Zauber ergänzt oder korrigiert keine Informationen. Ein nicht empfangsbereites lebendes Ziel kann die Übermittlung mit seiner MR abwehren; unfreiwilliges Auslesen bleibt Gedankenlesen. Gegenstände lassen sich durch einfache Fragen zu ihren aufgenommenen Erinnerungen befragen. Anzahl der Fragen = mindestens eine, sonst abgerundete QP/2; mögliche Ereignisalter = QP Monate und Komplexität der Fragen höchstens QP. QP 1–3 liefern kurze Eindrücke, QP 4–6 Antworten mit unmittelbarem Zusammenhang, QP 7–9 mehrere zusammenhängende Einzelheiten und QP 10+ ausführliche Antworten samt wahrgenommener emotionaler Färbung. Botschaften können mit Erhöhter Reichweite auch nahe und ferne bekannte Orte erreichen. Ein anhaltender wechselseitiger Bund benötigt einen Geistbund; für weitere Beteiligte gilt Mehrere Ziele.",
    "modifikatoren": [
      "Vollständiges Teilen (+2 Kategorien): Übermittelt alle verfügbaren Sinneseindrücke gleichzeitig, ob als Botschaft, über eine Verbindung oder beim Erschließen von Erinnerungen.",
      "Geistbund (+1 bis +4 Kategorien): Schafft einen anhaltenden wechselseitigen mentalen Link und ermöglicht gemeinsames Zaubern; Stärke der Verbindung = QP. Der Grundaufschlag beträgt +1. AsP teilen oder vollständige telepathische Kommunikation erhöhen ihn jeweils um +1; perfekte Kampfkoordination erhöht ihn um +2. Die Aufschläge werden kombiniert, der Link aber nur einmal berechnet.",
      "Lebewesenbefragung (+1 Kategorie): Erschließt den geistigen Kontakt auch zu Pflanzen und einfachen Tieren, entsprechend ihren begrenzten Wahrnehmungs- und Ausdrucksmöglichkeiten.",
      "Subtil (+2 Kategorien, gemeinsamer Modifikator der Geistmagie): Kann auf jeden Zauber der Geistmagie und auf Geistigen Kontakt angewendet werden. Das Ziel erkennt die magische Ursache der Wirkung nicht. Bei Zwang hält es die erzwungene Handlung oder Unterlassung für eine eigene Entscheidung; bei Geistigem Kontakt kann die Übermittlung als Traum oder natürliches Zeichen erscheinen. Bei Einfluss ist diese Unauffälligkeit bereits Teil der Grundwirkung und wird nicht zusätzlich berechnet."
    ]
  },
  "wahrnehmung": {
    "basis": "KL, IN, IN",
    "erschwernis": "0",
    "kosten": "15",
    "zauberdauer": "1 KR",
    "reichweite": "Selbst",
    "wirkungsdauer": "5 Min",
    "wirkung": "Schärft einen beim Wirken gewählten Sinn. Für Proben, die auf diesem Sinn beruhen, erhält der Zaubernde während der Wirkungsdauer einen Bonus von QP. Das gilt für gewöhnliche Beobachtung ebenso wie für fachkundige Untersuchungen, etwa Spurensuche, das Erkennen einer Rüstungslücke oder die Untersuchung eines Stoffs. Der Zauber verbessert die Wahrnehmung, liefert aber keine automatischen Antworten und ersetzt weder Fachwissen noch nötige Hilfsmittel. Weitere Sinne benötigen Mehrfachausprägung. Magische Auren und Zauberstrukturen werden mit Analyse untersucht.",
    "modifikatoren": [
      "Fernwahrnehmung (+1 oder +3 Kategorien): Verlagert den gewählten Sinn an einen sichtbaren oder persönlich bekannten Ort oder zu einem freiwilligen Boten (+1). Ein völlig unbekannter und nicht sichtbarer Ort kostet insgesamt +3; +1 wird dafür nicht zusätzlich bezahlt. Der QP-Bonus gilt auch dort für passende Wahrnehmungsproben. Die Entfernung wird separat mit Reichweite erhöhen von Selbst aus bezahlt. Die Wahrnehmung liefert nur Eindrücke, die der gewählte Sinn am Zielort erfassen könnte.",
      "Objektsuche (+2 Kategorien): Spürt ein persönlich bekanntes Objekt an einem bekannten Ort auf und vermittelt dessen genaue Lage dort durch den gewählten Sinn. Fernwahrnehmung ist enthalten und wird nicht zusätzlich bezahlt. Der Ort muss innerhalb der Reichweite liegen, die von Selbst aus separat erhöht wird; auch Nahe und Ferne bekannte Orte sind zulässig. Für das Erkennen von Einzelheiten gilt der QP-Bonus. Andere unbekannte Gegenstände und magische Eigenschaften des gesuchten Objekts werden nicht automatisch erkannt.",
      "Entziffern (+2 Kategorien): Erschließt verborgene oder verschlüsselte Informationen einer vorliegenden Schrift oder Botschaft, etwa eine unbekannte Sprache oder Schrift, eine Geheimschrift, eine Chiffre oder unsichtbar gemachte Zeichen. Fehlende oder zerstörte Textteile werden nicht ergänzt. Der Zauber vermittelt kein dauerhaftes Sprachwissen."
    ]
  },
  "analyse": {
    "basis": "KL, IN, IN",
    "erschwernis": "0",
    "kosten": "10",
    "zauberdauer": "1 KR",
    "reichweite": "Berührung",
    "wirkungsdauer": "1 Min",
    "wirkung": "Untersucht die magische Natur eines gewählten Wesens, Gegenstands oder Orts innerhalb der Reichweite. Bei einer gelungenen Probe erfährt der Zaubernde, ob dort Magie oder eine übernatürliche Aura vorhanden ist. Zusätzlich liefern die QP höchstens ebenso viele konkrete magische Befunde zur vorab gestellten Frage, etwa Art und Stärke einer Verzauberung, Aufbau und Funktionsweise ihrer Matrix, Quelle, verbleibende Dauer, Bindungen, vorhandene magische Schwächen oder ungenutzte magische Funktionen. Jeder Befund zählt einmal; wenn das Ziel weniger passende Merkmale besitzt, werden keine zusätzlichen erfunden. Lebens- und Geisterauren können auf diesem Weg ebenfalls erkannt werden. Normale körperliche Werte, Materialeigenschaften und mundane Begabungen gehören nicht zur Analyse. Elementwahl-Aufschläge gelten bei elementaren Untersuchungen. Magische Verschleierung wird wie eine vergleichende Probe abgewickelt: Ihre QP werden von den QP der Analyse abgezogen, mindestens bis 0. Für die verschleierten Informationen zählt nur dieser Qualitätsgewinn; er bestimmt die Anzahl der erkennbaren Befunde. Bei 0 werden weder die verborgene Magie noch ihre verschleierten Merkmale erkannt. Die Verschleierung selbst wird dadurch nicht aufgehoben. Auch die magische Tradition eines Wesens kann als Befund erkannt werden, soweit seine Aura entsprechende Merkmale trägt. Eine bloße Zugehörigkeit zu einer Gemeinschaft ohne magische Merkmale wird nicht enthüllt.",
    "modifikatoren": [
      "Vergangenheitssicht (+4 Kategorien): Erschließt vergangene Ereignisse am gewählten Untersuchungsort durch magische Eindrücke. QP 1–3 liefern Fragmente, QP 4–6 erkennbare Einzelheiten, QP 7–9 zusammenhängende Szenen und QP 10+ feine Unterschiede. Fernwahrnehmung wird nicht zusätzlich benötigt; der Ort muss innerhalb der gegebenenfalls erhöhten Reichweite liegen. Die Erkenntnis ist auf Informationen begrenzt, die am Ort wahrnehmbar waren, nicht auf unausgesprochene Gedanken."
    ]
  },
  "illusion": {
    "basis": "IN, CH, GE",
    "erschwernis": "0",
    "kosten": "20",
    "zauberdauer": "1 KR",
    "reichweite": "Sicht",
    "wirkungsdauer": "5 Min",
    "wirkung": "Erzeugt oder verändert einen zusammenhängenden Eindruck eines gewählten Sinns: Sicht, Klang, Geruch, Geschmack oder Tastempfinden. Eine scheinbare Wand, ein Lichtzeichen oder ein kurzer Ruf sind mögliche Gestaltungen. Alle Personen, die den Sinneseindruck wahrnehmen können und sich innerhalb der Reichweite befinden, nehmen ihn wahr. Die Illusion erzeugt weder Materie noch echte Kräfte, Licht, Wärme oder Geräusche und kann daher nichts physisch blockieren oder bewegen.",
    "modifikatoren": [
      "Sinnzerstörung (+1 Kategorie): Unterdrückt beim Ziel alle Eindrücke des gewählten Sinns, statt einen bestimmten Eindruck zu erzeugen. Das Ziel nimmt für diesen Sinn nichts wahr; andere Sinne bleiben unbeeinflusst. Weitere Ziele oder eine Zone erfordern die passenden Ziel- oder Bereichsmodifikatoren.",
      "Bewegte Illusion (+1 Kategorie): Lässt den Eindruck sich während der Wirkungsdauer nach einem beim Wirken festgelegten Ablauf bewegen oder verändern oder die Bewegungen eines gewählten Ziels nachahmen.",
      "Interaktive Illusion (+3 Kategorien): Lässt den Eindruck auf einfache, vorher festgelegte Berührungen oder Handlungen reagieren, etwa ein Geräusch beim Öffnen einer scheinbaren Tür. Die Reaktion bleibt eine Sinnestäuschung: Sie übt keine Kraft aus, verhindert keine Bewegung und trifft keine eigenen Entscheidungen."
    ]
  },
  "maskierung": {
    "basis": "IN, CH, GE",
    "erschwernis": "0",
    "kosten": "20",
    "zauberdauer": "1 KR",
    "reichweite": "Berührung",
    "wirkungsdauer": "1 Std",
    "wirkung": "Verändert für einen Sinn die Erscheinung des Ziels, etwa Aussehen, Stimme, Geruch. Die Verkleidung hat keine Substanz.",
    "modifikatoren": [
      "Verbergen (+1 Kategorie): Unterdrückt die eigene Signatur für einen Sinn vollständig. Also z.B. Unsichtbarkeit oder Unhörbarkeit.",
      "Unauffälligkeit (-1 Kategorie): Macht die Erscheinung des Ziels für beiläufige Beobachter uninteressant, ohne sie unsichtbar zu machen. Gezielte Aufmerksamkeit, auffällige Handlungen oder ein direkter Angriff brechen den Zauber.",
      "Auraverschleierung (+2 Kategorien): Verbirgt die magische Aura und Signatur des Ziels. Bei Analyse werden die QP der Verschleierung von den Analyse-QP abgezogen."
    ]
  },
  "zeichensetzung": {
    "basis": "IN, CH, GE",
    "erschwernis": "0",
    "kosten": "10",
    "zauberdauer": "1 Min",
    "reichweite": "Nah",
    "wirkungsdauer": "1 Std",
    "wirkung": "Als Grundwirkung wird ein Träger gewählt: Schrift, Ruf oder Klang. Mehrfachausprägung kann weitere Träger für dieselbe Botschaft hinzufügen. Die Schrift erscheint auf einer berührten Oberfläche und umfasst höchstens 5xQP Wörter. Sie übersetzt nicht und vermittelt nur den gespeicherten Wortlaut. Ein Ruf oder Klang ist eine kurze Botschaft oder ein Geräusch mit einer Dauer von höchstens 5xQP Sekunden. Jede Person innerhalb der Reichweite kann ihn während der Wirkungsdauer einmal vollständig hören; für später Eintreffende wird er erneut abgespielt. Schrift bleibt während der Wirkungsdauer lesbar. Rufe und Klänge sind gegen Umgebungsgeräusche verstärkt. Unter schwierigen Hörbedingungen gelten die üblichen Modifikatoren auf Sinnesschärfe. Der Träger ist magisch und hinterlässt weder dauerhaftes Schriftmaterial noch eine echte Schallquelle. Bereits verstandene Informationen werden nach Ende der Wirkung nicht vergessen.",
    "modifikatoren": [
      "Bedingung (+1 Kategorie): Legt beim Wirken einen äußerlich feststellbaren Auslöser fest, der bestimmt, wann oder für wen Schrift, Ruf oder Klang wahrnehmbar wird. Möglich sind etwa ein bestimmtes Licht, ein gesprochenes Kennwort oder das Eintreffen einer beim Wirken benannten Person. Die Bedingung erkennt keine Gedanken und identifiziert keine unbekannten Personen.",
      "Selbstzerstörung (+1 Kategorie): Legt fest, bei welchem Ereignis der Träger erlischt, etwa nach dem vollständigen Lesen oder Hören durch eine berechtigte Person oder wenn eine nicht berechtigte Person den Zugriff versucht."
    ]
  },
  "heilung": {
    "basis": "IN, CH, KO",
    "erschwernis": "0",
    "kosten": "10",
    "zauberdauer": "5 Min",
    "reichweite": "Berührung",
    "wirkungsdauer": "Sofort",
    "wirkung": "Behandelt genau ein ausgewähltes Leiden. Bei körperlichen Verletzungen werden QP LE geheilt. Ein bekanntes Gift oder eine Krankheit wird vollständig behandelt, wenn QP deren Stärke erreicht; bei geringerer QP wird deren Stufe um QP gesenkt. Akute mentale Belastungen wie Furcht und Stress werden behandelt, indem ihre Probenerschwernis um QP sinkt, höchstens bis 0.",
    "modifikatoren": [
      "Regeneration (-1 Kategorie): Statt sofort tritt die Heilwirkung bei der nächsten Nachtruhe ein. Bei Verletzungen werden dann QP LE geheilt; bei anderen Leiden wird die gewählte Behandlung erst dann wirksam.",
      "Symptomlinderung (-1 Kategorie): Lindert nur die Beschwerden des gewählten Leidens, heilt aber nicht die Ursache und stellt keine verlorenen LE oder Strukturen wieder her."
    ]
  },
  "potenzierung": {
    "basis": "IN, CH, KO",
    "erschwernis": "0",
    "kosten": "20",
    "zauberdauer": "1 KR",
    "reichweite": "Berührung",
    "wirkungsdauer": "5 Min",
    "wirkung": "Erhöht für die Wirkungsdauer eine gewählte körperliche oder geistige Eigenschaft oder einen bereits definierten numerischen Leistungswert um QP Punkte, ohne eine neue Gestalt zu erzeugen. Bei Eigenschaften gilt der Bonus für Proben, in die die Eigenschaft eingeht; dauerhaft eingetragene Werte, abgeleitete Ressourcen und andere Eigenschaften ändern sich nicht. Der Zaubernde legt vor dem Wirken genau einen Wert fest; nicht numerisch definierte Leistungswerte sind nicht betroffen."
  },
  "metamorphose": {
    "basis": "IN, CH, KO",
    "erschwernis": "0",
    "kosten": "30",
    "zauberdauer": "1 KR",
    "reichweite": "Berührung",
    "wirkungsdauer": "1 Std",
    "wirkung": "Verleiht dem Ziel einen einzelnen körperlichen Aspekt einer besonders studierten Tier- oder Pflanzenart, etwa Katzenaugen, Wolfskrallen, Fischkiemen oder Borkenhaut. Nur das dafür nötige Körpermerkmal und seine natürliche Funktion verändern sich; die übrige Gestalt und die geistigen Eigenschaften bleiben erhalten. Weitere Aspekte können mit Mehrfachausprägung hinzugefügt werden. Eine vollständige Tier- oder Pflanzengestalt erfordert Vollständige Verwandlung. Studierte Arten: Für je begonnene 5 Punkte im dauerhaft erlernten Talentwert Gestaltwandel kann eine Tier- oder Pflanzenart gewählt werden: eine bei Talentwert 1–5, zwei bei 6–10, drei bei 11–15 und so weiter. Vorübergehende Talentveränderungen ändern diese erlernten Arten nicht. Jede gewählte Art muss durch eingehende Beobachtung und Studium besonders vertraut sein; bloßes Sehen oder allgemeines Wissen genügt nicht. Zulässig sind ausschließlich nichtmagische Tiere in ihrer natürlichen Größe zwischen einer Maus und einem Elefanten, einschließlich dieser Grenzen, sowie nichtmagische Pflanzen in einer zuvor studierten natürlichen Größe. Nur diese Arten stehen für Aspekte und vollständige Verwandlungen zur Verfügung.",
    "modifikatoren": [
      "Vollständige Verwandlung (+2 Kategorien): Verwandelt das Ziel vollständig in eine gewählte, besonders studierte Tier- oder Pflanzenart, einschließlich ihrer studierten natürlichen Größe und körperlichen Fähigkeiten. Zusätzliche Aspekte und Größenänderung werden dafür nicht separat berechnet. Die geistigen Eigenschaften des Ziels bleiben jeweils höchstens bis QP/2 erhalten. Pflanzenformen sind ortsgebunden und können ohne andere Wirkungen weder gehen noch sprechen. QP erzeugt keine zusätzlichen oder übernatürlichen Fähigkeiten. Die ursprüngliche Gestalt kehrt am Ende der Wirkungsdauer zurück."
    ]
  },
  "fortbewegung": {
    "basis": "IN, GE, GE",
    "erschwernis": "0",
    "kosten": "10",
    "zauberdauer": "1 KR",
    "reichweite": "Selbst",
    "wirkungsdauer": "5 Min",
    "wirkung": "Ermöglicht dem Ziel die Fortbewegung durch ein gewähltes Medium (Luft, Wasser, Eis, Humus, Feuer oder Erz), etwa Flug, Schwimmen, Gleiten auf einer Oberfläche oder Durchdringen fester Materie. Dazu gehören die für den Aufenthalt im gewählten Medium nötigen Begleiteffekte: Das Ziel kann dort atmen und erhält gegen dessen unmittelbare Belastungen einen Bonus von QP auf Widerstandsproben sowie QP Schutzpunkte gegen Schaden. So ermöglicht dieselbe Grundwirkung Bewegung im Wasser samt Wasseratmung oder das Durchqueren von Glut samt Hitzeschutz. Diese Begleiteffekte benötigen keinen zusätzlichen Zauber und keine körperliche Verwandlung. Sie gelten nur für das gewählte Medium und schützen nicht vor unabhängigen Angriffen oder anderen Gefahren. Das Ziel bewegt sich mit höchstens QP Metern pro Kampfrunde und kann anhalten und die Richtung wechseln. Sein eigenes Gewicht sowie getragene Ausrüstung bis QP × 10 kg werden mitbewegt. Schwierige Manöver wie Kunstflug erfordern eine passende Athletikprobe mit einem Bonus von QP; gewöhnliche Lenkung benötigt keinen Modifikator. Weitere Medien benötigen Mehrfachausprägung; Elementwahl-Aufschläge gelten weiterhin. Der Zauber ersetzt weder Nahrung noch Wasser. Allgemeiner Schutz ohne Fortbewegung gehört zu Widerstand; tatsächliche Tiermerkmale wie Kiemen gehören zu Gestaltwandel."
  },
  "telekinese": {
    "basis": "IN, GE, GE",
    "erschwernis": "0",
    "kosten": "15",
    "zauberdauer": "1 KR",
    "reichweite": "Nah",
    "wirkungsdauer": "1 Min",
    "wirkung": "Bewegt ein Ziel mit magischer Kraft, etwa durch Heben, Ziehen oder Stoßen. Das bewegte Gewicht beträgt höchstens QP × 10 kg, die Geschwindigkeit höchstens QP Meter pro Kampfrunde. Während der Wirkungsdauer kann die gewählte Bewegung gelenkt werden. Die Kraft kann auch das Gewicht des Ziels aufheben, ohne es selbst zu bewegen. Einzelne Gegenstände lassen sich präzise bedienen, etwa ein Hebel oder ein Schloss; der Zauber ersetzt weder erforderliches Fachwissen noch das Überwinden einer Verriegelung. Für einen schwierigen mechanischen Eingriff ist eine passende Talentprobe mit Bonus QP erforderlich. Unfreiwillig bewegte Lebewesen erschweren die Zauberprobe um ihre MR und müssen innerhalb der Gewichtsgrenze liegen. Zusätzliche Ziele benötigen Mehrere Ziele. Magisches Versiegeln gehört zu Fixierung, Stoffumwandlung zu Transmutation.",
    "modifikatoren": [
      "Kraftvoll (+1 Kategorie): Erlaubt einen Schadensangriff oder das gewaltsame Durchbrechen eines Hindernisses. Schaden = 1W6 + QP/2 (aufgerundet), abzüglich passender Rüstung. Weitere Schadensangriffe erfordern jeweils eine neue Probe und die vollen Zauberkosten; die Wirkungsdauer gewährt keine Wiederholungen. Ausnahme ist die Kombination mit Autonome Bewegung. Ohne diesen Modifikator verursacht die magische Bewegung selbst keinen Schaden.",
      "Autonome Bewegung (+2 Kategorien): Lässt einen Gegenstand einen beim Wirken festgelegten Ablauf während der Wirkungsdauer ohne weitere Lenkung wiederholen, etwa Kehren, Rühren oder das Tragen einer Last zu einem bekannten Punkt. Allein verursacht der Gegenstand dabei keinen Schaden. Wird Autonome Bewegung mit Kraftvoll kombiniert (zusammen +3 Kategorien), kämpft der Gegenstand während der Wirkungsdauer selbstständig; abweichend von Kraftvoll ist dafür keine neue Probe je Angriff nötig. Er hat Basiswert QP und Talentwert QP (Schwelle 2 × QP), verursacht 1W6 + QP/2 (aufgerundet) Schaden und hat 5 × QP LE. Sinkt seine LE auf 0, endet die Wirkung."
    ]
  },
  "sphaerenoeffnung": {
    "basis": "IN, GE, GE",
    "erschwernis": "0",
    "kosten": "20",
    "zauberdauer": "1 KR",
    "reichweite": "Berührung",
    "wirkungsdauer": "1 Min",
    "wirkung": "Öffnet einen Übergang zwischen der stofflichen Welt und dem Limbus mit einem Durchmesser von QP Spann. Im Limbus kann der Zauber einen Ausgang in die stoffliche Welt öffnen. Die Öffnung führt ausschließlich in den Limbus beziehungsweise aus ihm zurück, niemals direkt in eine dämonische Ebene oder andere Sphäre. Dämonische Korruption droht durch die Öffnung allein nicht.",
    "modifikatoren": [
      "Sog (+2 Kategorien): Die Öffnung zieht während der Wirkungsdauer Wesen und lose Gegenstände innerhalb von 5 Schritt um den Übergang mit QP Schritt pro Kampfrunde auf ihn zu. Ein Wesen kann pro Kampfrunde mit einer Probe auf KO + KK + GE widerstehen; eine gelungene Probe mit Qualität über QP verhindert seine Bewegung in dieser Runde.",
      "Einbahnstraße (+1 Kategorie): Der Übergang lässt sich nur in einer beim Zaubern festgelegten Richtung passieren. Bei einer Öffnung mit Sog führt diese Richtung in den Limbus."
    ]
  },
  "elementare_manipulation": {
    "basis": "KL, KK, KO",
    "erschwernis": "0",
    "kosten": "10",
    "zauberdauer": "1 KR",
    "reichweite": "Sicht",
    "wirkungsdauer": "1 KR",
    "wirkung": "Erschafft, formt und lenkt eine einzelne Wirkung eines gewählten Elements, etwa zum Entzünden eines Lagerfeuers, als Feuerstrahl, Flammenwand, Wasserstrahl, Windstoß oder Konstruktion. Die gewünschte Form wird beim Wirken festgelegt. Ein entzündetes Lagerfeuer kann danach mit vorhandenem Brennstoff gewöhnlich weiterbrennen. Es wird höchstens QP Kubikmeter Material erzeugt. Sie verschwinden nach Ende der Wirkungsdauer und werden nicht innerhalb von Lebewesen erschaffen. Elementwahl-Aufschläge gelten weiterhin. Vorhandenes Material des gewählten Elements kann ebenso aus einem Volumen von höchstens QP Kubikmetern verdrängt werden. Sein Wiedereindringen kann für die Wirkungsdauer unterdrückt werden, etwa zum Freihalten eines kleinen Raums von Luft oder Wasser. Das Material wird weggelenkt, nicht vernichtet. Auch gewöhnliche Einwirkungen des gewählten Elements wie Wind oder Flammen können innerhalb dieses Volumens unterdrückt werden. Nach Ende der Wirkung gelten wieder die natürlichen Bedingungen. Ein gezielter Elementarangriff verursacht einmal 1W6 + QP/2 Schaden (aufgerundet), abzüglich passender Rüstung. Weitere gezielte Angriffe benötigen neue Proben und die vollen Zauberkosten. Eine ortsfeste schädliche Form wie eine Flammenwand verursacht diesen Schaden bei Berührung oder Durchqueren, höchstens einmal pro betroffenem Ziel und Kampfrunde. Ohne Kontakt entsteht kein Schaden. Die verlängerte Wirkungsdauer hält diese Gefahrenquelle aufrecht, erlaubt aber keine neuen unabhängigen Angriffe.",
    "modifikatoren": [
      "Bewegliche Konstruktion (+2 Kategorien): Ergänzt funktionsfähige bewegliche Teile, etwa eine Tür oder eine Zugbrücke. Ihre Bewegung wird beim Wirken festgelegt oder vom Zaubernden innerhalb der Reichweite gelenkt. Der Modifikator verleiht weder eigene Entscheidungen noch Schadensangriffe. Unbewegliche Treppen und andere gezielt geformte Bauteile gehören bereits zur Grundwirkung."
    ]
  },
  "transmutation": {
    "basis": "KL, KK, KO",
    "erschwernis": "0",
    "kosten": "10",
    "zauberdauer": "1 KR",
    "reichweite": "Berührung",
    "wirkungsdauer": "Sofort",
    "wirkung": "Verändert den Zustand vorhandener unbelebter Materie, etwa durch Erwärmen, Abkühlen, Schmelzen, Erstarren oder Zerfall. Die bearbeitete Menge beträgt höchstens QP kg. Der Zaubernde bestimmt vor der Probe die bekannte Ausgangsmaterie und den gewünschten Zustand; einzelne Teile eines Gegenstands können gezielt bearbeitet werden. Eine andere Stoffart erfordert Stoffwechsel. Die Bearbeitung ist sofort abgeschlossen; danach unterliegt das Material den gewöhnlichen Bedingungen, sodass geschmolzenes Metall beispielsweise wieder erhärten kann. Der Zauber erschafft keine zusätzliche Materie, Lebewesen oder magischen Eigenschaften. Modifikationen nach Ausgangsmaterial: Die folgende Tabelle nennt den vollständigen Aufschlag der gewählten Bearbeitung. Es wird genau ein Tabellenwert verwendet. Die Spalte Stoffwechsel enthält die Zustandsbearbeitung bereits; beide Spalten werden nicht addiert. Die Aufschläge sind Kategorien und werden wie üblich auf Erschwernis, AsP-Kosten und Zauberdauer verteilt, nicht unmittelbar als Zahlenwert auf die Probe addiert. Flüssigkeiten, Stoff und ähnlich weiche Materialien: Zustandsänderung +0, Stoffwechsel +2. Holz: Zustandsänderung +1, Stoffwechsel +3. Stein: Zustandsänderung +2, Stoffwechsel +4. Metall: Zustandsänderung +3, Stoffwechsel +5. Gehärtete Legierungen: Zustandsänderung +4, Stoffwechsel +6. Stoffwechsel: Verwandelt die gewählte Materie in einen vollständig anderen, dem Zaubernden bekannten unbelebten Stoff. Ausgangsmenge und QP-Grenze bleiben unverändert. Die Zielstoffart wird beim Wirken festgelegt. Bei unterschiedlichen Ausgangsmaterialien derselben Bearbeitung zählt der höchste zutreffende Tabellenaufschlag."
  },
  "elementarbeschwoerung": {
    "basis": "MU, CH, CH",
    "erschwernis": "0",
    "kosten": "20",
    "zauberdauer": "1 Std",
    "reichweite": "Nah",
    "wirkungsdauer": "1 Std",
    "wirkung": "Ruft einen niederen elementaren Diener für einen beim Wirken benannten Dienst herbei. Bei 1–3 QP erfüllt er eine einfache, ungefährliche Bitte; bei 4–6 QP einen klaren Auftrag mit mehreren Arbeitsschritten; bei 7–9 QP einen anspruchsvollen Dienst; ab 10 QP nimmt er auch einen riskanten Dienst an. Ohne Bindung entscheidet er selbst über die Ausführung und lehnt Dienste ab, die seinem Element oder seiner Natur widersprechen. QP erzwingen weder Selbstzerstörung noch dauerhafte Treue. Die magische Anwesenheit dauert gemäß Grundprofil. Für die Bannung gilt QP als Macht des gerufenen Wesens. Das gewählte Element unterliegt den Elementwahl-Regeln; mehrere Elemente benötigen Mehrfachausprägung und geeignete zusätzliche Ziele.",
    "modifikatoren": [
      "Höhere Wesen (+3 oder +6 Kategorien): +3 ruft einen Dschinn, +6 einen Elementarherrn. Es wird genau eine Stufe gewählt; +6 ist der vollständige Aufschlag und wird nicht zusätzlich mit +3 bezahlt. Die höhere Stufe erschließt die Fähigkeiten dieser Wesenart, nicht automatische Kontrolle."
    ]
  },
  "daemonenbeschwoerung": {
    "basis": "MU, CH, CH",
    "erschwernis": "0",
    "kosten": "20",
    "zauberdauer": "1 Std",
    "reichweite": "Berührung",
    "wirkungsdauer": "1 Std",
    "wirkung": "Ruft einen niederen Dämon in einen vorbereiteten Ritualkreis am berührten Ort. Er ist zunächst nicht kontrolliert und muss durch Verhandlung oder Bindung zur Kooperation bewegt werden. QP bestimmt seine Macht für die Bannung; bei passenden Verhandlungsproben mit dem gerufenen Wesen erhält der Beschwörer einen Bonus von QP/2 (aufgerundet). Die Art des Dämons und seine Fähigkeiten folgen der gewählten Domäne und Beschwörungsstufe, nicht allein den QP. Gewisse Dämonen benötigen ein Gefäß, in das sie einfahren können, beispielsweise Leichen für Dämonen der Domäne Thargunitoth oder Werkzeuge für gewisse Dämonen der Domäne Agrimoth. Diese müssen bei der Beschwörung bereitgestellt werden. Untote: Untote entstehen ausschließlich durch diesen Zauber. Der Beschwörer ruft einen Dämon der Domäne Thargunitoth, der in eine bereitgestellte Leiche fährt und sie belebt. Der belebte Körper gilt als Untoter: Bindung und Permanenz wirken auf ihn wie auf einen Dämon, und Wesenbann beendet die Belebung. Je Untotem wird eine Leiche benötigt; weitere Untote benötigen Mehrere Ziele.",
    "modifikatoren": [
      "Gehörnter Dämon (+3 Kategorien je Horn): Ruft einen Dämon der gewählten Hornzahl. Die niedrigeren Hornstufen werden nicht zusätzlich bezahlt.",
      "Permanenz (+4 Kategorien): Bindet den beschworenen Dämon oder die belebten Untoten permanent an den Beschwörer, bis die Bindung durch Bannung aufgehoben wird. Die Wirkung bindet 2 AsP permanent und ersetzt die allgemeine Verlängerung der Wirkungsdauer auf Permanent. Untote bleiben dauerhaft belebt; auch ein Dämon verschwindet nicht durch Zeitablauf."
    ]
  },
  "geisterbeschwoerung": {
    "basis": "MU, CH, CH",
    "erschwernis": "0",
    "kosten": "5",
    "zauberdauer": "1 Std",
    "reichweite": "Nah",
    "wirkungsdauer": "1 Std",
    "wirkung": "Ruft einen Geist oder Kobold, nicht Dämonen oder Elementare. Beim Wirken wird eine geeignete Wesenart gewählt; ein unbekannter Geist wird dadurch nicht identifiziert. QP bestimmt die Macht des gerufenen Wesens für die Bannung. Bei passenden Verhandlungsproben erhält der Beschwörer einen Bonus von QP/2 (aufgerundet); der Geist muss einer Bitte nicht zustimmen. Das allgemeine Korruptionsrisiko der Dämonenbeschwörung gilt hier nicht.",
    "modifikatoren": [
      "Spezifischer Geist (+1 Kategorie): Ruft einen bestimmten, bekannten Geist",
      "Unsichtbar (+1 Kategorie): Geist bleibt für andere unsichtbar"
    ]
  },
  "wesenbann": {
    "basis": "KL, IN, CH",
    "erschwernis": "0",
    "kosten": "25",
    "zauberdauer": "1 KR",
    "reichweite": "Nah",
    "wirkungsdauer": "Sofort",
    "wirkung": "Verbannt ein ausgewähltes beschworenes oder unkörperliches Wesen, wenn QP mindestens dessen Macht erreicht. Dämonen und Elementare werden an ihren Herkunftsort zurückgesandt; ein Geist wird aus seiner gegenwärtigen Anwesenheit vertrieben. Bei einem Untoten endet die magische Belebung; der körperliche Überrest bleibt zurück. Eine permanente Beschwörungsbindung verhindert die Verbannung nicht. Weitere Wesen benötigen Mehrere Ziele. Der Zauber wirkt einmalig und errichtet keine anhaltende Sperre: Eine neue Beschwörung oder spätere Rückkehr wird nicht verhindert. Unabhängige Verzauberungen am Ort werden nicht aufgehoben; dafür gilt Zauberbann.",
    "modifikatoren": [
      "Vernichtung (+4 Kategorien): Zerstört das gebannte unkörperliche Wesen vollständig, statt es nur zu vertreiben oder zurückzusenden. Materielle Körper und Überreste werden nicht zerstört."
    ]
  },
  "kraftuebertragung": {
    "basis": "KL, IN, CH",
    "erschwernis": "0",
    "kosten": "10",
    "zauberdauer": "1 KR",
    "reichweite": "Berührung",
    "wirkungsdauer": "Sofort",
    "wirkung": "Überträgt bis zu QP AsP von einem berührten, freiwilligen Geber auf einen berührten Empfänger. Der Zaubernde kann Geber oder Empfänger sein. Der Geber verliert genau die übertragene Menge; die Zauberkosten kommen hinzu. Es wird keine neue Astralenergie erschaffen. Der Empfänger benötigt einen eigenen AE-Vorrat, und dessen Höchstwert wird nicht überschritten. Die übertragene Energie bleibt erhalten, bis sie verbraucht wird. Mehrere Geber oder Empfänger benötigen Mehrere Ziele.",
    "modifikatoren": [
      "Entzug (+2 Kategorien): Entzieht einem unfreiwilligen Geber Astralenergie. Seine MR erschwert die Probe. Die übertragbare Menge bleibt auf QP und die vorhandenen AsP begrenzt.",
      "Lebenskraft (+3 Kategorien): Wandelt freiwillig abgegebene LE in AsP um, höchstens QP LE zu ebenso vielen AsP."
    ]
  },
  "erinnerungsformung": {
    "basis": "MU, IN, CH",
    "erschwernis": "0",
    "kosten": "10",
    "zauberdauer": "1 KR",
    "reichweite": "Berührung",
    "wirkungsdauer": "1 Std",
    "wirkung": "Verändert oder löscht die Erinnerung an ein bestimmtes Ereignis oder prägt einen gerade wahrgenommenen Eindruck besonders genau ein. Bei 1–3 QP wird ein einzelnes Detail verändert, gelöscht oder bewahrt, bei 4–6 QP eine kurze Szene, bei 7–9 QP ein zusammenhängendes Erlebnis und ab 10 QP dessen feine Einzelheiten. Die konkrete Erinnerung und die gewählte Behandlung werden vor der Probe festgelegt. Unfreiwillige Ziele erschweren die Probe um ihre MR. Eine veränderte Erinnerung ist für das Ziel subjektiv glaubhaft, kann aber durch widersprechende Beweise angezweifelt werden. Nach Ende einer befristeten Wirkung kehrt die ursprüngliche Erinnerung zurück. Besonders eingeprägte Eindrücke werden danach wieder gewöhnlich erinnert und können vergessen werden. Wirkungsdauer erhöhen kann die Wirkung von 1 Stunde auf Permanent verlängern (+5 Kategorien). Dafür werden keine permanenten AsP benötigt. Die Veränderung, Löschung oder genaue Einprägung bleibt dann ohne Zeitlimit bestehen, kann aber mit Zauberbann aufgehoben werden. Das Lernen neuer Informationen und das Bilden neuer Erinnerungen bleiben möglich."
  },
  "spurenverwischung": {
    "basis": "IN, CH, GE",
    "erschwernis": "0",
    "kosten": "10",
    "zauberdauer": "1 Min",
    "reichweite": "Berührung",
    "wirkungsdauer": "1 Std",
    "wirkung": "Verwischt die körperlichen Spuren eines berührten Ziels in einem gewählten Trägermedium. Vorhandene Spuren werden magisch verwischt; während der Wirkungsdauer entstehende Spuren des Ziels ebenfalls. Die bearbeiteten Spuren kehren danach nicht zurück. Eine gelungene Spurensuche mit Sinnesschärfe oder Jagen und einer Qualität über der QP stellt höchstens fest, dass Spuren magisch verwischt wurden; sie rekonstruiert weder deren Verlauf noch den Verursacher.",
    "modifikatoren": [
      "Astrale Verwischung (+2 Kategorien): Verbirgt oder verwischt die astralen Merkmale und magischen Signaturen der verwischten Spuren."
    ]
  },
  "lebensformung": {
    "basis": "IN, CH, KO",
    "erschwernis": "0",
    "kosten": "10",
    "zauberdauer": "1 KR",
    "reichweite": "Berührung",
    "wirkungsdauer": "1 Std",
    "wirkung": "Gestaltet die körperliche Struktur eines Lebewesens neu. Die Grundwirkung verändert ein vor der Probe festgelegtes äußerliches Merkmal, etwa Gesichtszüge, Haare, Haut oder den Wuchs einer Pflanze. Bei 1–3 QP sind kleine Änderungen möglich, bei 4–6 QP deutliche Änderungen eines Merkmals, bei 7–9 QP eine präzise neue Gestaltung und ab 10 QP besonders feine Einzelheiten. Weitere Merkmale benötigen Mehrfachausprägung. Die Veränderung ist tatsächlich körperlich, nicht bloß eine Verkleidung. Neue Eigenschaften, Heilung und Krankheiten sind nicht Teil dieser Gestaltung. Unfreiwillige Ziele erschweren die Probe um ihre MR. Die folgenden Modifikatoren erweitern dieselbe Strukturänderung auf die Größe, die Körpersubstanz oder die Verbindung mehrerer Körper. Nach Ende der Wirkungsdauer kehrt die ursprüngliche Gestalt zurück. Wirkungsdauer erhöhen kann Lebensformung von 1 Stunde auf Permanent verlängern (+5 Kategorien); zusätzlich zu den normalen Kosten wird dann 1 AsP permanent gebunden. Zauberbann kann die Verwandlung aufheben; Permanent verleiht keine Unzerstörbarkeit.",
    "modifikatoren": [
      "Größenänderung (+2 Kategorien): Vergrößert oder verkleinert das Ziel auf höchstens das Doppelte beziehungsweise mindestens die Hälfte seiner ursprünglichen Körperhöhe oder Pflanzenhöhe. Weitere Eigenschaften steigen dadurch nicht automatisch.",
      "Elementargestalt (+3 Kategorien): Ersetzt die Körpersubstanz durch ein beim Wirken gewähltes Element: Feuer, Luft, Eis, Wasser, Erz oder Humus. Die konkrete Form wird festgelegt, etwa Flammen, Luft oder Nebel, Eis, Wasser, Stein oder pflanzliches Gewebe. Bei 1–3 QP wird ein kleines Körperteil verändert, bei 4–6 QP eine Gliedmaße, bei 7–9 QP mehrere Gliedmaßen und ab 10 QP der ganze Körper. Elementwahl-Aufschläge gelten zusätzlich. Feste Stein- und Eisformen sind unbeweglich; Wasser kann fließen, Luft und Nebel können durch offene Spalten gelangen und werden von Wind beeinflusst. Flüssige und gasförmige Körperteile können keine festen Gegenstände greifen; luftdichte Hindernisse bleiben undurchdringlich. Die Gestalt verleiht keine selbstständigen Elementarangriffe oder beschworenen Diener. Vollständig verwandelte Körper benötigen keine gewöhnliche Atmung; geistige Eigenschaften bleiben erhalten. Getragene Ausrüstung verwandelt sich nicht mit. Die Form ist nicht unzerstörbar; Schäden bleiben bei der Rückverwandlung erhalten.",
      "Chimäre (+4 Kategorien): Verbindet Merkmale zweier bereitgestellter, lebender Körper zu einer gemeinsamen Gestalt. Tiermerkmale müssen aus den mit Gestaltwandel besonders studierten Arten stammen. Bei QP unter 10 entstehen nur äußerliche Merkmale; ab QP 10 kann eine natürliche Fähigkeit des zweiten Körpers übernommen werden. Weitere Fähigkeiten benötigen Mehrfachausprägung. Der Zauber erzeugt weder Loyalität noch zusätzliche Intelligenz; die beteiligten Körper werden nach Ende der Wirkung wieder getrennt."
    ]
  },
  "widerstand": {
    "basis": "IN, CH, KO",
    "erschwernis": "0",
    "kosten": "15",
    "zauberdauer": "1 KR",
    "reichweite": "Berührung",
    "wirkungsdauer": "1 Std",
    "wirkung": "Schützt vor einer gewählten gewöhnlichen Umweltbelastung wie Hitze, Kälte oder Witterung oder vor einem gewählten Element. Alle entsprechenden Widerstandsproben erhalten einen Bonus von QP. Elementarschaden wird um QP Schutzpunkte reduziert. Der Schutz gewährt weder Atemluft, Nahrung oder Wasser noch materielle Barrieren. Elementwahl-Aufschläge gelten."
  },
  "koerperliche_einschraenkung": {
    "basis": "IN, CH, KO",
    "erschwernis": "0",
    "kosten": "15",
    "zauberdauer": "1 KR",
    "reichweite": "Nah",
    "wirkungsdauer": "1 Min",
    "wirkung": "Beeinträchtigt eine beim Wirken gewählte körperliche oder geistige Funktion, etwa Atmung, Sehvermögen, Gehör, die Bewegung eines Körperteils, Urteilsvermögen oder Persönlichkeit. Bei unfreiwilligen Zielen kommt deren MR als Erschwernis hinzu. Bei 1–3 QP entsteht eine leichte Störung, etwa Kurzatmigkeit, verschwommenes Sehen, Muskelsteifheit oder ein merklicher Verlust an Selbstsicherheit; bei 4–6 QP ist die Funktion deutlich eingeschränkt; bei 7–9 QP bleibt sie nur noch stark vermindert nutzbar. Solange die Funktion nutzbar bleibt, sind davon abhängige Proben um QP erschwert. Ab 10 QP fällt die gewählte Funktion vollständig aus, etwa als Blindheit, Taubheit, Lähmung des gewählten Körperteils oder Verlust der Fähigkeit, eigenständig zu urteilen. Handlungen, die diese Funktion zwingend benötigen, sind dann nicht möglich. Andere Funktionen bleiben unbeeinflusst. Weitere Funktionen können mit Mehrfachausprägung einbezogen werden. Die Einschränkung ist eine tatsächliche körperliche Funktionsstörung, keine Sinnestäuschung und kein geistiger Zwang. Die Wirkung verursacht weder bleibende Verletzungen noch zusätzlichen automatischen Schaden. Auch eine Atemblockade verursacht durch den Zauber allein keinen Erstickungsschaden. Nach Ende der Wirkungsdauer kehrt die betroffene Funktion zurück.",
    "modifikatoren": [
      "Krankheit (+2 Kategorien): Ersetzt die einzelne Funktionsstörung durch die Symptome einer dem Zaubernden bekannten gewöhnlichen Krankheit oder einen fortschreitenden körperlichen oder geistigen Verfall bis Stufe QP. Der Verlauf beginnt nach Abschluss des Zaubers und entwickelt sich während der Wirkungsdauer. Heilung kann ein gewöhnliches Leiden vorzeitig behandeln."
    ]
  },
  "teleportation": {
    "basis": "IN, GE, GE",
    "erschwernis": "0",
    "kosten": "25",
    "zauberdauer": "1 KR",
    "reichweite": "Sicht",
    "wirkungsdauer": "Sofort",
    "wirkung": "Versetzt das Ziel einmal an einen sichtbaren, persönlich bekannten oder zuvor markierten Ort. Die Reichweite bestimmt die Entfernung des Zielorts. Das Grundprofil erreicht jeden sichtbaren Ort; nahe bekannte Orte kosten +1 Kategorie, ferne bekannte Orte +2 Kategorien. Ein Zielort in der unmittelbaren Umgebung erlaubt Reichweite verringern auf Nah (-1 Kategorie). Das Ziel nimmt getragene Ausrüstung bis QP × 10 kg mit. Bei 1–3 QP kann die Ankunft bis zu 10 Schritt, bei 4–6 QP bis zu 3 Schritt und bei 7–9 QP bis zu 1 Schritt vom festgelegten Punkt abweichen; ab 10 QP wird dieser genau erreicht. Die Spielleitung legt die Abweichung fest. Die Ankunft muss innerhalb der Reichweite an einem freien, tragfähigen Platz liegen; fehlt dort ein geeigneter Platz, scheitert die Versetzung. Der Zauber ermöglicht weder weitere Sprünge noch eine automatische Rückkehr und überschreitet keine Sphärengrenzen. Für zusätzlich versetzte Personen oder einzelne Gegenstände gilt Mehrere Ziele.",
    "modifikatoren": [
      "Bewegtes Ziel (+2 Kategorien): Erlaubt die Ankunft bei einem sich bewegenden, beim Wirken eindeutig bestimmten Ziel innerhalb der erhöhten Zielreichweite. Es gilt dessen Position beim Abschluss des Zaubers; die QP-Abweichung und die Anforderungen an einen geeigneten Ankunftsplatz bleiben bestehen."
    ]
  },
  "fixierung": {
    "basis": "IN, GE, GE",
    "erschwernis": "0",
    "kosten": "20",
    "zauberdauer": "1 KR",
    "reichweite": "Nah",
    "wirkungsdauer": "1 Std",
    "wirkung": "Hält einen Gegenstand in seiner aktuellen Lage fest oder versiegelt eine vorhandene Verbindung, etwa ein Schloss, eine Tür oder aneinanderliegende Oberflächen. Wer die Fixierung durch Kraft oder einen mechanischen Eingriff lösen will, benötigt eine gelungene passende Probe mit einer Qualität über QP."
  },
  "sphaerenreise": {
    "basis": "IN, GE, GE",
    "erschwernis": "0",
    "kosten": "20",
    "zauberdauer": "1 KR",
    "reichweite": "Selbst",
    "wirkungsdauer": "1 Std",
    "wirkung": "Löst das Bewusstsein des Zaubernden vorübergehend vom Körper und lässt es den nahen Limbus wahrnehmen und bereisen. Der Körper bleibt reglos zurück und muss geschützt werden. Der Geist bewegt sich mit höchstens QP Schritt pro Kampfrunde; QP ist zugleich der Bonus auf passende Orientierungsproben. Die Grundreichweite Selbst bezeichnet den eigenen Körper als Ausgangspunkt; für einen gezielt gewählten entfernten Wahrnehmungs- oder Kontaktort wird die Reichweite separat erhöht. Der Geist kann keine körperlichen Gegenstände bewegen, keine materiellen Angriffe ausführen und keinen fremden Körper übernehmen. Bei Ende der Wirkungsdauer kehrt er zum eigenen Körper zurück, sofern dieser noch lebt.",
    "modifikatoren": [
      "Sphärenkontakt (+2 Kategorien): Ermöglicht einen Wahrnehmungs- und Gesprächskontakt zum Limbus, Feenreich oder zu einem bestimmten bekannten Verstorbenen im Totenreich. Die Kontaktart wird beim Wirken gewählt; es wird kein Wesen herbeigerufen. QP 1–3 vermitteln einzelne Eindrücke, QP 4–6 einen klaren Austausch, QP 7–9 zusammenhängende Einzelheiten und QP 10+ feine Nuancen. Niemand muss antworten. Der Körper bleibt bei dieser Anwendung wach; andere Sphären und körperliche Übergänge werden nicht erschlossen.",
      "Sichtbare Projektion (+2 Kategorien): Lässt am gewählten Ort ein bewegtes, sichtbares Abbild des Zaubernden erscheinen, das wahrnehmen und sprechen kann. Der Ort muss persönlich bekannt sein und innerhalb der gegebenenfalls erhöhten Reichweite liegen. Das Abbild ist körperlos, trägt keine Gegenstände und richtet keinen Schaden an.",
      "Seelentausch (+4 Kategorien): Tauscht während der Wirkungsdauer das Bewusstsein des Zaubernden mit dem eines bekannten lebenden Ziels innerhalb der gegebenenfalls erhöhten Reichweite. Dessen MR erschwert die Probe, wenn es nicht zustimmt. Geistige Eigenschaften und erlernte Fertigkeiten bleiben beim jeweiligen Bewusstsein; körperliche Eigenschaften folgen dem besetzten Körper. Magische oder geweihte Fähigkeiten werden nicht hinzugewonnen. Nach Ende der Wirkung kehren beide zurück, sofern beide Körper leben. Der Tod eines Körpers macht den Tausch nicht permanent; die Folgen bestimmt die Spielleitung."
    ]
  },
  "formgebung": {
    "basis": "KL, KK, KO",
    "erschwernis": "0",
    "kosten": "10",
    "zauberdauer": "1 KR",
    "reichweite": "Berührung",
    "wirkungsdauer": "Sofort",
    "wirkung": "Bearbeitet die Form eines vorhandenen unbelebten Gegenstands, etwa durch Nähen, Fügen, Verformen oder Reparieren. Höchstens QP Kubikmeter Material werden bearbeitet; Stoffart und Materialmenge bleiben erhalten. Bei 1–3 QP sind einfache Formen und grobe Reparaturen möglich, bei 4–6 QP passgenaue Bauteile und gewöhnliche Werkstücke, bei 7–9 QP feine Mechanismen und detailreiche Oberflächen, ab 10 QP besonders filigrane Formen und präzise abgestimmte Einzelteile. Der Zaubernde muss den gewünschten Aufbau kennen; QP ersetzt kein fehlendes Fachwissen. Zielgenaue Bearbeitung einzelner Teile und Wiederherstellung bekannter ursprünglicher Merkmale sind Teil der Grundwirkung. Fehlendes Material muss bereitgestellt werden. Die Bearbeitung ist sofort abgeschlossen und bleibt bestehen.",
    "modifikatoren": [
      "Materialfusion (+1 Kategorie): Verbindet unterschiedliche Materialien dauerhaft und nahtlos an einer gewählten Kontaktfläche. Verändert weder die Stoffarten noch ihre sonstigen Eigenschaften."
    ]
  },
  "reinigung": {
    "basis": "KL, KK, KO",
    "erschwernis": "0",
    "kosten": "5",
    "zauberdauer": "1 KR",
    "reichweite": "Berührung",
    "wirkungsdauer": "Sofort",
    "wirkung": "Entfernt eine gewählte Art gewöhnlicher Verunreinigung von einem unbelebten Gegenstand, etwa Schmutz, Öl oder Gift- und Seuchenreste. Die gereinigte Fläche beträgt höchstens QP × 10 Quadratmeter; Verunreinigungen mit einer festgelegten Stärke werden bis Stufe QP vollständig entfernt. Bei höherer Stärke sinkt diese um QP. Gewöhnlicher Schmutz ohne Stufenwert wird innerhalb der Flächengrenze vollständig entfernt. Eingedrungene Verunreinigungen können ebenfalls behandelt werden, sofern ihre Art bekannt ist; zielgenaues Reinigen ist Teil der Grundwirkung. Weitere Verunreinigungsarten benötigen Mehrfachausprägung, weitere Gegenstände Mehrere Ziele. Der Gegenstand selbst wird weder repariert noch umgewandelt. Entfernte Verunreinigungen kehren nach dem Wirken nicht zurück.",
    "modifikatoren": [
      "Magische Kontamination (+2 Kategorien): Entfernt auch magische Verunreinigungen bis Stärke QP."
    ]
  },
  "tierherbeirufung": {
    "basis": "MU, CH, CH",
    "erschwernis": "0",
    "kosten": "15",
    "zauberdauer": "1 KR",
    "reichweite": "Sicht",
    "wirkungsdauer": "1 Std",
    "wirkung": "Ruft ein erreichbares natürliches Tier einer beim Wirken gewählten bekannten Art zum Zaubernden. Die Reichweite bestimmt, wo sich das Tier beim Wirken befinden darf; es kommt auf gewöhnlichem Weg und erscheint nicht sofort. Bei 1–3 QP nähert es sich vorsichtig, bei 4–6 QP nimmt es freiwilligen Kontakt auf, bei 7–9 QP ist es zu einem einfachen ungefährlichen Dienst bereit und ab 10 QP zu einem anspruchsvollen, seiner Natur entsprechenden Dienst. Fähigkeiten und körperliche Werte folgen dem Tier. Der Zauber erschafft kein fehlendes Tier und ruft weder Dämonen noch Elementare. Weitere Tiere benötigen Mehrere Ziele. Gefährliche Befehle oder vollständige Kontrolle erfordern Zwang, nicht den gemeinsamen Bindungsmodifikator der Wesenbeschwörung. Bei Ende der Wirkung bleibt ein natürliches Tier vorhanden und entscheidet wieder selbst über sein Verhalten.",
    "modifikatoren": [
      "Magisches Tier (+3 Kategorien): Ruft statt eines natürlichen Tiers ein erreichbares magisches Tier einer bekannten Art herbei, etwa ein Einhorn oder einen Hippogriff. Es kommt wie bei der Grundwirkung auf gewöhnlichem Weg; die QP bestimmen ebenso seine Bereitschaft. Fähigkeiten und Werte folgen dem Tier. Ein fehlendes Tier wird nicht erschaffen. Weitere Tiere benötigen Mehrere Ziele."
    ]
  }
}
    selectable_items:
      field_id: "selected"
      add_label: "+ Zauber"
      empty_label: "-- Zauber auswählen --"
      remove_label: "Entfernen"
    include_in_ap_when: *magiebegabt
    groups:
      - id: metamagie
        label: "Metamagie"
        basis: [KL, IN, CH]
        items:
          - {id: magischer_schutz, label: "Magischer Schutz", value: 0}
          - {id: magieresistenz, label: "Magieresistenz", value: 0}
          - {id: bann, label: "Zauberbann", value: 0}
          - {id: wesenbann, label: "Wesenbann", value: 0}
          - {id: artefaktbindung, label: "Artefaktbindung", value: 0}
          - {id: kraftuebertragung, label: "Kraftübertragung", value: 0}

      - id: geistmagie
        label: "Geistmagie"
        basis: [MU, IN, CH]
        common_modifiers:
          - "Subtil (+2 Kategorien): Ursache bleibt unerkannt; Zwang wirkt wie ein eigener Entschluss. Gilt auch für Geistigen Kontakt; bei Einfluss enthalten."
          - "Bedingte Wirkung (+1 Kategorie): Auslöser wird beim Wirken festgelegt; nur bestimmte Ziele. Wirkungsdauer läuft sofort."
        items:
          - {id: einfluss, label: "Einfluss", value: 0}
          - {id: bewusstseinstruebung, label: "Bewusstseinstrübung", value: 0}
          - {id: zwang, label: "Zwang", value: 0}
          - {id: gedankenlesen, label: "Gedankenlesen", value: 0}
          - {id: erinnerungsformung, label: "Erinnerungsformung", value: 0}

      - id: erkenntnismagie
        label: "Erkenntnismagie"
        basis: [KL, IN, IN]
        items:
          - {id: wahrnehmung, label: "Wahrnehmung", value: 0}
          - {id: analyse, label: "Analyse", value: 0}
          - {id: geistiger_kontakt, label: "Geistiger Kontakt", value: 0}

      - id: illusionsmagie
        label: "Illusionsmagie"
        basis: [IN, CH, GE]
        items:
          - {id: illusion, label: "Illusion", value: 0}
          - {id: maskierung, label: "Verkleidung", value: 0}
          - {id: spurenverwischung, label: "Spurenverwischung", value: 0}
          - {id: zeichensetzung, label: "Zeichensetzung", value: 0}

      - id: lebensmagie
        label: "Lebensmagie"
        basis: [IN, CH, KO]
        items:
          - {id: heilung, label: "Heilung", value: 0}
          - {id: lebensformung, label: "Lebensformung", value: 0}
          - {id: widerstand, label: "Widerstand", value: 0}
          - {id: potenzierung, label: "Potenzierung", value: 0}
          - {id: metamorphose, label: "Gestaltwandel", value: 0}
          - {id: koerperliche_einschraenkung, label: "Körperliche Einschränkung", value: 0}

      - id: bewegungsmagie
        label: "Bewegungsmagie"
        basis: [IN, GE, GE]
        items:
          - {id: fortbewegung, label: "Fortbewegung", value: 0}
          - {id: teleportation, label: "Teleportation", value: 0}
          - {id: telekinese, label: "Telekinese", value: 0}
          - {id: fixierung, label: "Fixierung", value: 0}
          - {id: sphaerenoeffnung, label: "Limbusöffnung", value: 0}
          - {id: sphaerenreise, label: "Sphärenreise", value: 0}

      - id: stoffmagie
        label: "Stoffmagie"
        basis: [KL, KK, KO]
        items:
          - {id: elementare_manipulation, label: "Elementare Manipulation", value: 0}
          - {id: formgebung, label: "Formgebung", value: 0}
          - {id: reinigung, label: "Reinigung", value: 0}
          - {id: transmutation, label: "Transmutation", value: 0}

      - id: beschwoerung
        label: "Beschwörung"
        basis: [MU, CH, CH]
        common_modifiers:
          - "Bindung (+2 Kategorien): Das gerufene oder belebte Wesen führt während der Wirkungsdauer konkrete Befehle aus, soweit seine Fähigkeiten dies erlauben. Die Bindung gilt für Elementare, Dämonen, Untote und Geister; sie verleiht keine zusätzlichen Fähigkeiten."
        items:
          - {id: tierherbeirufung, label: "Tierherbeirufung", value: 0}
          - {id: elementarbeschwoerung, label: "Elementarbeschwörung", value: 0}
          - {id: daemonenbeschwoerung, label: "Dämonenbeschwörung", value: 0}
          - {id: geisterbeschwoerung, label: "Geisterbeschwörung", value: 0}

  - id: gottheit
    label: "Gottheit"
    empty_label: "Gottheit auswählen"
    items:
      - {id: praios, label: "Praios - Gott der Sonne, des Gesetzes und der Wahrheit", basis: [MU, KL, CH]}
      - {id: rondra, label: "Rondra - Göttin des Krieges und des Kampfes", basis: [MU, KK, CH]}
      - {id: efferd, label: "Efferd - Gott der Meere und Winde", basis: [MU, KO, CH]}
      - {id: travia, label: "Travia - Göttin des Herdes und der Gastfreundschaft", basis: [KL, IN, CH]}
      - {id: boron, label: "Boron - Gott des Todes und der Ruhe", basis: [MU, IN, CH]}
      - {id: hesinde, label: "Hesinde - Göttin des Wissens und der Magie", basis: [KL, IN, CH]}
      - {id: firun, label: "Firun - Gott der Jagd und Kälte", basis: [MU, KO, CH]}
      - {id: tsa, label: "Tsa - Göttin der Erneuerung und Heilung", basis: [KL, IN, CH]}
      - {id: phex, label: "Phex - Gott der Diebe und Händler", basis: [MU, IN, CH]}
      - {id: peraine, label: "Peraine - Göttin der Landwirtschaft und Fruchtbarkeit", basis: [KL, IN, CH]}
      - {id: ingerimm, label: "Ingerimm - Gott des Feuers und Handwerks", basis: [MU, KK, CH]}
      - {id: rahja, label: "Rahja - Göttin der Liebe und des Rausches", basis: [IN, GE, CH]}

  - id: liturgie_katalog
    label: "Liturgienkatalog"
    calc_id: "level_cost"
    cost_per_increment: 100
    exclude_from_ap: true
    show_if:
      field: "gottheit"
      operator: "has_value"
    groups:
      - id: grundsegnungen
        label: "Primärsegnungen"
        items:
          - {id: eidsegen, label: "Eidsegen (Praios)", level: 0}
          - {id: schutzsegen_grund, label: "Schutzsegen (Rondra)", level: 0}
          - {id: tranksegen, label: "Tranksegen (Efferd)", level: 0}
          - {id: speisesegen, label: "Speisesegen (Travia)", level: 0}
          - {id: grabsegen, label: "Grabsegen (Boron)", level: 0}
          - {id: weisheitssegen, label: "Weisheitssegen (Hesinde)", level: 0}
          - {id: maertyrersegen, label: "Märtyrersegen (Firun)", level: 0}
          - {id: geburtssegen, label: "Geburtssegen (Tsa)", level: 0}
          - {id: glueckssegen, label: "Glückssegen (Phex)", level: 0}
          - {id: heilungssegen, label: "Heilungssegen (Peraine)", level: 0}
          - {id: feuersegen, label: "Feuersegen (Ingerimm)", level: 0}
          - {id: harmoniesegen, label: "Harmoniesegen (Rahja)", level: 0}

      - id: liturgiekenntnis
        label: "Liturgiekenntnis"
        basis: [KL, IN, CH]
        show_if:
          field: "gottheit"
          operator: "has_value"
        items:
          - {id: liturgiekenntnis, label: "Liturgiekenntnis", level: 1}

      - id: praios_liturgien
        label: "Praios-Liturgien"
        basis: [MU, KL, CH]
        show_if:
          field: "gottheit"
          operator: "equals"
          value: "praios"
        items:
          - {id: goettliches_zeichen, label: "Göttliches Zeichen", level: 1}
          - {id: prophezeiung, label: "Prophezeiung", level: 1}
          - {id: blendstrahl, label: "Blendstrahl", level: 1}
          - {id: innere_ruhe, label: "Innere Ruhe", level: 1}
          - {id: objektsegen, label: "Objektsegen", level: 1}
          - {id: sprachverstaendigung, label: "Sprachverständigung", level: 2}
          - {id: initiation, label: "Initiation", level: 2}
          - {id: objektweihe, label: "Objektweihe", level: 2}
          - {id: heiliger_befehl, label: "Heiliger Befehl", level: 2}
          - {id: lehnseid, label: "Lehnseid", level: 2}
          - {id: magiesicht, label: "Magiesicht", level: 2}
          - {id: goldene_ruestung, label: "Goldene Rüstung", level: 2}
          - {id: zauber_fluchbruch, label: "Zauber- und Fluchbruch", level: 3}
          - {id: exorzismus, label: "Exorzismus", level: 3}
          - {id: furcht_loesen_bannen, label: "Furcht lösen und bannen", level: 3}
          - {id: seelenpruefung, label: "Seelenprüfung", level: 3}
          - {id: vision, label: "Vision", level: 3}
          - {id: argelions_mantel, label: "Argelions Mantel", level: 3}
          - {id: licht_des_herrn, label: "Licht des Herrn", level: 3}
          - {id: praios_mahnung, label: "Praios’ Mahnung", level: 3}
          - {id: ordnender_blick, label: "Ordnender Blick", level: 3}
          - {id: unverstellter_blick, label: "Unverstellter Blick", level: 3}
          - {id: magiebann, label: "Magiebann", level: 4}
          - {id: dunkelheit_vertreiben, label: "Dunkelheit vertreiben", level: 4}
          - {id: seelenheilung, label: "Seelenheilung", level: 4}
          - {id: wille_zur_wahrheit, label: "Wille zur Wahrheit", level: 4}
          - {id: liturgieeinweisung, label: "Liturgieeinweisung", level: 4}
          - {id: ordination, label: "Ordination", level: 4}
          - {id: anathema, label: "Anathema", level: 5}
          - {id: konsekration, label: "Konsekration", level: 5}
          - {id: zerschmetternder_bannstrahl, label: "Zerschmetternder Bannstrahl", level: 5}
          - {id: argelions_bannende_hand, label: "Argelions bannende Hand", level: 5}
          - {id: garafans_gleissende_schwingen, label: "Garafans Gleißende Schwingen", level: 5}
          - {id: arcanum_interdictum, label: "Arcanum Interdictum", level: 6}

      - id: rondra_liturgien
        label: "Rondra-Liturgien"
        basis: [MU, KK, CH]
        show_if:
          field: "gottheit"
          operator: "equals"
          value: "rondra"
        items:
          - {id: goettliches_zeichen, label: "Göttliches Zeichen", level: 1}
          - {id: prophezeiung, label: "Prophezeiung", level: 1}
          - {id: objektsegen, label: "Objektsegen", level: 1}
          - {id: sprachverstaendigung, label: "Sprachverständigung", level: 2}
          - {id: initiation, label: "Initiation", level: 2}
          - {id: objektweihe, label: "Objektweihe", level: 2}
          - {id: heiliger_befehl, label: "Heiliger Befehl", level: 2}
          - {id: wetter_und_gewaesser, label: "Wetter und Gewässer", level: 2}
          - {id: zauber_fluchbruch, label: "Zauber- und Fluchbruch", level: 3}
          - {id: exorzismus, label: "Exorzismus", level: 3}
          - {id: seelenpruefung, label: "Seelenprüfung", level: 3}
          - {id: vision, label: "Vision", level: 3}
          - {id: tiergestalt, label: "Tiergestalt", level: 3}
          - {id: liturgieeinweisung, label: "Liturgieeinweisung", level: 4}
          - {id: ordination, label: "Ordination", level: 4}
          - {id: anathema, label: "Anathema", level: 5}
          - {id: konsekration, label: "Konsekration", level: 5}
          - {id: rondras_wundersame_ruestung, label: "Rondras wundersame Rüstung", level: 5}
          - {id: segnung_der_schlacht, label: "Segnung der Schlacht", level: 5}
          - {id: kriegsruf_der_kirche, label: "Kriegsruf der Kirche", level: 6}

      - id: efferd_liturgien
        label: "Efferd-Liturgien"
        basis: [MU, KO, CH]
        show_if:
          field: "gottheit"
          operator: "equals"
          value: "efferd"
        items:
          - {id: goettliches_zeichen, label: "Göttliches Zeichen", level: 1}
          - {id: prophezeiung, label: "Prophezeiung", level: 1}
          - {id: objektsegen, label: "Objektsegen", level: 1}
          - {id: sprachverstaendigung, label: "Sprachverständigung", level: 2}
          - {id: tierempathie, label: "Tierempathie", level: 2}
          - {id: initiation, label: "Initiation", level: 2}
          - {id: objektweihe, label: "Objektweihe", level: 2}
          - {id: heiliger_befehl, label: "Heiliger Befehl", level: 2}
          - {id: wetter_und_gewaesser, label: "Wetter und Gewässer", level: 2}
          - {id: gesegneter_fang, label: "Gesegneter Fang", level: 2}
          - {id: ruf_der_gefaehrten, label: "Ruf der Gefährten", level: 2}
          - {id: zauber_fluchbruch, label: "Zauber- und Fluchbruch", level: 3}
          - {id: exorzismus, label: "Exorzismus", level: 3}
          - {id: seelenpruefung, label: "Seelenprüfung", level: 3}
          - {id: vision, label: "Vision", level: 3}
          - {id: tiergestalt, label: "Tiergestalt", level: 3}
          - {id: bootssegen, label: "Bootssegen", level: 3}
          - {id: mannschaftssegen, label: "Mannschaftssegen", level: 3}
          - {id: liturgieeinweisung, label: "Liturgieeinweisung", level: 4}
          - {id: ordination, label: "Ordination", level: 4}
          - {id: anathema, label: "Anathema", level: 5}
          - {id: konsekration, label: "Konsekration", level: 5}

      - id: travia_liturgien
        label: "Travia-Liturgien"
        basis: [KL, IN, CH]
        show_if:
          field: "gottheit"
          operator: "equals"
          value: "travia"
        items:
          - {id: goettliches_zeichen, label: "Göttliches Zeichen", level: 1}
          - {id: prophezeiung, label: "Prophezeiung", level: 1}
          - {id: mahlzeit_segnen, label: "Mahlzeit segnen", level: 1}
          - {id: objektsegen, label: "Objektsegen", level: 1}
          - {id: sprachverstaendigung, label: "Sprachverständigung", level: 2}
          - {id: initiation, label: "Initiation", level: 2}
          - {id: objektweihe, label: "Objektweihe", level: 2}
          - {id: heiliger_befehl, label: "Heiliger Befehl", level: 2}
          - {id: nahrung_erschaffen, label: "Nahrung erschaffen", level: 2}
          - {id: heimstein_verorten, label: "Heimstein verorten", level: 2}
          - {id: treue_des_tiergefaehrten, label: "Treue des Tiergefährten", level: 2}
          - {id: feuerhaut, label: "Feuerhaut", level: 2}
          - {id: zauber_fluchbruch, label: "Zauber- und Fluchbruch", level: 3}
          - {id: exorzismus, label: "Exorzismus", level: 3}
          - {id: seelenpruefung, label: "Seelenprüfung", level: 3}
          - {id: vision, label: "Vision", level: 3}
          - {id: tiergestalt, label: "Tiergestalt", level: 3}
          - {id: freundliche_aufnahme, label: "Freundliche Aufnahme", level: 3}
          - {id: segnung_des_heimes, label: "Segnung des Heimes", level: 3}
          - {id: schwellenbann, label: "Schwellenbann", level: 3}
          - {id: speisen_wasser_reinigen, label: "Speisen und Wasser reinigen", level: 3}
          - {id: segen_der_heiligen_noiona, label: "Segen der Heiligen Noiona", level: 3}
          - {id: liturgieeinweisung, label: "Liturgieeinweisung", level: 4}
          - {id: ordination, label: "Ordination", level: 4}
          - {id: anathema, label: "Anathema", level: 5}
          - {id: konsekration, label: "Konsekration", level: 5}
          - {id: gebet_der_sicheren_zuflucht, label: "Gebet der sicheren Zuflucht", level: 5}
          - {id: grosse_weihe_des_heimsteins, label: "Große Weihe des Heimsteins", level: 6}
          - {id: travias_verborgene_halle, label: "Travias verborgene Halle", level: 6}

      - id: boron_liturgien
        label: "Boron-Liturgien"
        basis: [MU, IN, CH]
        show_if:
          field: "gottheit"
          operator: "equals"
          value: "boron"
        items:
          - {id: goettliches_zeichen, label: "Göttliches Zeichen", level: 1}
          - {id: prophezeiung, label: "Prophezeiung", level: 1}
          - {id: gesegneter_schlaf, label: "Gesegneter Schlaf", level: 1}
          - {id: ruf_zur_ruhe, label: "Ruf zur Ruhe", level: 1}
          - {id: objektsegen, label: "Objektsegen", level: 1}
          - {id: sprachverstaendigung, label: "Sprachverständigung", level: 2}
          - {id: traumwirken, label: "Traumwirken", level: 2}
          - {id: initiation, label: "Initiation", level: 2}
          - {id: objektweihe, label: "Objektweihe", level: 2}
          - {id: heiliger_befehl, label: "Heiliger Befehl", level: 2}
          - {id: kraeuterwissen, label: "Kräuterwissen", level: 2}
          - {id: geisterblick, label: "Geisterblick", level: 2}
          - {id: tiefschlaf, label: "Tiefschlaf", level: 2}
          - {id: grabweihung, label: "Grabweihung", level: 2}
          - {id: zauber_fluchbruch, label: "Zauber- und Fluchbruch", level: 3}
          - {id: exorzismus, label: "Exorzismus", level: 3}
          - {id: furcht_loesen_bannen, label: "Furcht lösen und bannen", level: 3}
          - {id: seelenpruefung, label: "Seelenprüfung", level: 3}
          - {id: vision, label: "Vision", level: 3}
          - {id: tiergestalt, label: "Tiergestalt", level: 3}
          - {id: hauch_borons, label: "Hauch Borons", level: 3}
          - {id: siegel_borons, label: "Siegel Borons", level: 3}
          - {id: segen_der_heiligen_noiona, label: "Segen der Heiligen Noiona", level: 3}
          - {id: liturgieeinweisung, label: "Liturgieeinweisung", level: 4}
          - {id: ordination, label: "Ordination", level: 4}
          - {id: nemekaths_zwiesprache, label: "Nemekaths Zwiesprache", level: 4}
          - {id: anathema, label: "Anathema", level: 5}
          - {id: konsekration, label: "Konsekration", level: 5}

      - id: hesinde_liturgien
        label: "Hesinde-Liturgien"
        basis: [KL, IN, CH]
        show_if:
          field: "gottheit"
          operator: "equals"
          value: "hesinde"
        items:
          - {id: goettliches_zeichen, label: "Göttliches Zeichen", level: 1}
          - {id: prophezeiung, label: "Prophezeiung", level: 1}
          - {id: sprechende_symbole, label: "Sprechende Symbole", level: 1}
          - {id: objektsegen, label: "Objektsegen", level: 1}
          - {id: sprachverstaendigung, label: "Sprachverständigung", level: 2}
          - {id: initiation, label: "Initiation", level: 2}
          - {id: objektweihe, label: "Objektweihe", level: 2}
          - {id: heiliger_befehl, label: "Heiliger Befehl", level: 2}
          - {id: magiesicht, label: "Magiesicht", level: 2}
          - {id: gift_erkennen, label: "Gift erkennen", level: 2}
          - {id: zauber_fluchbruch, label: "Zauber- und Fluchbruch", level: 3}
          - {id: exorzismus, label: "Exorzismus", level: 3}
          - {id: seelenpruefung, label: "Seelenprüfung", level: 3}
          - {id: vision, label: "Vision", level: 3}
          - {id: tiergestalt, label: "Tiergestalt", level: 3}
          - {id: argelions_mantel, label: "Argelions Mantel", level: 3}
          - {id: ordnender_blick, label: "Ordnender Blick", level: 3}
          - {id: hesindes_fingerzeig, label: "Hesindes Fingerzeig", level: 3}
          - {id: aura_der_form, label: "Aura der Form", level: 3}
          - {id: unverstellter_blick, label: "Unverstellter Blick", level: 3}
          - {id: graues_siegel, label: "Graues Siegel", level: 3}
          - {id: zauberspiegel, label: "Zauberspiegel", level: 4}
          - {id: seelenheilung, label: "Seelenheilung", level: 4}
          - {id: liturgieeinweisung, label: "Liturgieeinweisung", level: 4}
          - {id: ordination, label: "Ordination", level: 4}
          - {id: alchimistische_erkenntnis, label: "Alchimistische Erkenntnis", level: 4}
          - {id: anathema, label: "Anathema", level: 5}
          - {id: konsekration, label: "Konsekration", level: 5}
          - {id: argelions_bannende_hand, label: "Argelions bannende Hand", level: 5}
          - {id: schoepferische_eingebung, label: "Schöpferische Eingebung", level: 5}

      - id: firun_liturgien
        label: "Firun-Liturgien"
        basis: [MU, KO, CH]
        show_if:
          field: "gottheit"
          operator: "equals"
          value: "firun"
        items:
          - {id: goettliches_zeichen, label: "Göttliches Zeichen", level: 1}
          - {id: prophezeiung, label: "Prophezeiung", level: 1}
          - {id: objektsegen, label: "Objektsegen", level: 1}
          - {id: sprachverstaendigung, label: "Sprachverständigung", level: 2}
          - {id: initiation, label: "Initiation", level: 2}
          - {id: objektweihe, label: "Objektweihe", level: 2}
          - {id: heiliger_befehl, label: "Heiliger Befehl", level: 2}
          - {id: wetter_und_gewaesser, label: "Wetter und Gewässer", level: 2}
          - {id: zauber_fluchbruch, label: "Zauber- und Fluchbruch", level: 3}
          - {id: exorzismus, label: "Exorzismus", level: 3}
          - {id: furcht_loesen_bannen, label: "Furcht lösen und bannen", level: 3}
          - {id: seelenpruefung, label: "Seelenprüfung", level: 3}
          - {id: vision, label: "Vision", level: 3}
          - {id: tiergestalt, label: "Tiergestalt", level: 3}
          - {id: liturgieeinweisung, label: "Liturgieeinweisung", level: 4}
          - {id: ordination, label: "Ordination", level: 4}
          - {id: anathema, label: "Anathema", level: 5}
          - {id: konsekration, label: "Konsekration", level: 5}

      - id: tsa_liturgien
        label: "Tsa-Liturgien"
        basis: [KL, IN, CH]
        show_if:
          field: "gottheit"
          operator: "equals"
          value: "tsa"
        items:
          - {id: goettliches_zeichen, label: "Göttliches Zeichen", level: 1}
          - {id: prophezeiung, label: "Prophezeiung", level: 1}
          - {id: objektsegen, label: "Objektsegen", level: 1}
          - {id: gegenstaende_reparieren, label: "Gegenstände reparieren", level: 1}
          - {id: kaelbchensegen, label: "Kälbchensegen", level: 1}
          - {id: wundersame_bluetenpracht, label: "Wundersame Blütenpracht", level: 1}
          - {id: sprachverstaendigung, label: "Sprachverständigung", level: 2}
          - {id: tierempathie, label: "Tierempathie", level: 2}
          - {id: heilwunder, label: "Heilwunder", level: 2}
          - {id: initiation, label: "Initiation", level: 2}
          - {id: objektweihe, label: "Objektweihe", level: 2}
          - {id: heiliger_befehl, label: "Heiliger Befehl", level: 2}
          - {id: segensreicher_neuanfang, label: "Segensreicher Neuanfang", level: 2}
          - {id: zauber_fluchbruch, label: "Zauber- und Fluchbruch", level: 3}
          - {id: exorzismus, label: "Exorzismus", level: 3}
          - {id: seelenpruefung, label: "Seelenprüfung", level: 3}
          - {id: vision, label: "Vision", level: 3}
          - {id: tiergestalt, label: "Tiergestalt", level: 3}
          - {id: eidechsenhaut, label: "Eidechsenhaut", level: 3}
          - {id: verbergen, label: "Verbergen", level: 3}
          - {id: liturgieeinweisung, label: "Liturgieeinweisung", level: 4}
          - {id: ordination, label: "Ordination", level: 4}
          - {id: befreiung, label: "Befreiung", level: 4}
          - {id: anathema, label: "Anathema", level: 5}
          - {id: konsekration, label: "Konsekration", level: 5}
          - {id: tsas_wunderbare_erneuerung, label: "Tsas Wunderbare Erneuerung", level: 5}
          - {id: tsas_ewige_jugend, label: "Tsas ewige Jugend", level: 6}

      - id: phex_liturgien
        label: "Phex-Liturgien"
        basis: [MU, IN, CH]
        show_if:
          field: "gottheit"
          operator: "equals"
          value: "phex"
        items:
          - {id: goettliches_zeichen, label: "Göttliches Zeichen", level: 1}
          - {id: prophezeiung, label: "Prophezeiung", level: 1}
          - {id: objektsegen, label: "Objektsegen", level: 1}
          - {id: sprachverstaendigung, label: "Sprachverständigung", level: 2}
          - {id: initiation, label: "Initiation", level: 2}
          - {id: objektweihe, label: "Objektweihe", level: 2}
          - {id: heiliger_befehl, label: "Heiliger Befehl", level: 2}
          - {id: magiesicht, label: "Magiesicht", level: 2}
          - {id: auge_des_haendlers, label: "Auge des Händlers", level: 2}
          - {id: auge_des_mondes, label: "Auge des Mondes", level: 2}
          - {id: blick_fuer_das_handwerk, label: "Blick für das Handwerk", level: 2}
          - {id: zauber_fluchbruch, label: "Zauber- und Fluchbruch", level: 3}
          - {id: exorzismus, label: "Exorzismus", level: 3}
          - {id: seelenpruefung, label: "Seelenprüfung", level: 3}
          - {id: vision, label: "Vision", level: 3}
          - {id: tiergestalt, label: "Tiergestalt", level: 3}
          - {id: verbergen, label: "Verbergen", level: 3}
          - {id: unverstellter_blick, label: "Unverstellter Blick", level: 3}
          - {id: graues_siegel, label: "Graues Siegel", level: 3}
          - {id: phexens_augenszwinkern, label: "Phexens Augenzwinkern", level: 3}
          - {id: phexens_elsterflug, label: "Phexens Elsterflug", level: 3}
          - {id: liturgieeinweisung, label: "Liturgieeinweisung", level: 4}
          - {id: ordination, label: "Ordination", level: 4}
          - {id: nebelgestalt, label: "Nebelgestalt", level: 4}
          - {id: phexens_sternenwurf, label: "Phexens Sternenwurf", level: 4}
          - {id: anathema, label: "Anathema", level: 5}
          - {id: konsekration, label: "Konsekration", level: 5}
          - {id: phexens_meisterschluessel, label: "Phexens Meisterschlüssel", level: 5}
          - {id: phexens_schatten, label: "Phexens Schatten", level: 5}
          - {id: schattenlarve, label: "Schattenlarve", level: 6}

      - id: peraine_liturgien
        label: "Peraine-Liturgien"
        basis: [KL, IN, CH]
        show_if:
          field: "gottheit"
          operator: "equals"
          value: "peraine"
        items:
          - {id: goettliches_zeichen, label: "Göttliches Zeichen", level: 1}
          - {id: prophezeiung, label: "Prophezeiung", level: 1}
          - {id: kaelbchensegen, label: "Kälbchensegen", level: 1}
          - {id: mahlzeit_segnen, label: "Mahlzeit segnen", level: 1}
          - {id: objektsegen, label: "Objektsegen", level: 1}
          - {id: sprachverstaendigung, label: "Sprachverständigung", level: 2}
          - {id: heilwunder, label: "Heilwunder", level: 2}
          - {id: initiation, label: "Initiation", level: 2}
          - {id: objektweihe, label: "Objektweihe", level: 2}
          - {id: heiliger_befehl, label: "Heiliger Befehl", level: 2}
          - {id: pflanzengespuer, label: "Pflanzengespür", level: 2}
          - {id: kleiner_giftbann, label: "Kleiner Giftbann", level: 2}
          - {id: zauber_fluchbruch, label: "Zauber- und Fluchbruch", level: 3}
          - {id: exorzismus, label: "Exorzismus", level: 3}
          - {id: seelenpruefung, label: "Seelenprüfung", level: 3}
          - {id: vision, label: "Vision", level: 3}
          - {id: tiergestalt, label: "Tiergestalt", level: 3}
          - {id: saat_schuetzen, label: "Saat schützen", level: 3}
          - {id: speisen_wasser_reinigen, label: "Speisen und Wasser reinigen", level: 3}
          - {id: segen_der_heiligen_noiona, label: "Segen der Heiligen Noiona", level: 3}
          - {id: liturgieeinweisung, label: "Liturgieeinweisung", level: 4}
          - {id: ordination, label: "Ordination", level: 4}
          - {id: anathema, label: "Anathema", level: 5}
          - {id: konsekration, label: "Konsekration", level: 5}
          - {id: fruehlingslobpreisung, label: "Frühlingslobpreisung", level: 5}

      - id: ingerimm_liturgien
        label: "Ingerimm-Liturgien"
        basis: [MU, KK, CH]
        show_if:
          field: "gottheit"
          operator: "equals"
          value: "ingerimm"
        items:
          - {id: goettliches_zeichen, label: "Göttliches Zeichen", level: 1}
          - {id: prophezeiung, label: "Prophezeiung", level: 1}
          - {id: gegenstaende_reparieren, label: "Gegenstände reparieren", level: 1}
          - {id: heilige_schmiedeglut, label: "Heilige Schmiedeglut", level: 1}
          - {id: objektsegen, label: "Objektsegen", level: 1}
          - {id: sprachverstaendigung, label: "Sprachverständigung", level: 2}
          - {id: handwerk_segnen, label: "Handwerk segnen", level: 2}
          - {id: initiation, label: "Initiation", level: 2}
          - {id: objektweihe, label: "Objektweihe", level: 2}
          - {id: heiliger_befehl, label: "Heiliger Befehl", level: 2}
          - {id: blick_fuer_das_handwerk, label: "Blick für das Handwerk", level: 2}
          - {id: feuerhaut, label: "Feuerhaut", level: 2}
          - {id: felsenschutz, label: "Felsenschutz", level: 2}
          - {id: metall_erhitzen, label: "Metall erhitzen", level: 2}
          - {id: segensreicher_neuanfang, label: "Segensreicher Neuanfang", level: 2}
          - {id: zauber_fluchbruch, label: "Zauber- und Fluchbruch", level: 3}
          - {id: exorzismus, label: "Exorzismus", level: 3}
          - {id: seelenpruefung, label: "Seelenprüfung", level: 3}
          - {id: vision, label: "Vision", level: 3}
          - {id: waliburias_wehr, label: "Waliburias Wehr", level: 3}
          - {id: liturgieeinweisung, label: "Liturgieeinweisung", level: 4}
          - {id: ordination, label: "Ordination", level: 4}
          - {id: feuer_lenken, label: "Feuer lenken", level: 4}
          - {id: unterirdische_gefahr_erspueren, label: "Unterirdische Gefahr erspüren", level: 4}
          - {id: anathema, label: "Anathema", level: 5}
          - {id: konsekration, label: "Konsekration", level: 5}
          - {id: lavastroeme_lenken, label: "Lavaströme lenken", level: 5}
          - {id: schutz_vor_ingerimms_zorn, label: "Schutz vor Ingerimms Zorn", level: 5}
          - {id: schoepferische_eingebung, label: "Schöpferische Eingebung", level: 5}
          - {id: eherne_kraft_lodernder_zorn, label: "Eherne Kraft – lodernder Zorn", level: 6}

      - id: rahja_liturgien
        label: "Rahja-Liturgien"
        basis: [IN, GE, CH]
        show_if:
          field: "gottheit"
          operator: "equals"
          value: "rahja"
        items:
          - {id: goettliches_zeichen, label: "Göttliches Zeichen", level: 1}
          - {id: prophezeiung, label: "Prophezeiung", level: 1}
          - {id: gesegneter_schlaf, label: "Gesegneter Schlaf", level: 1}
          - {id: objektsegen, label: "Objektsegen", level: 1}
          - {id: rausch_loesen, label: "Rausch lösen", level: 1}
          - {id: sprachverstaendigung, label: "Sprachverständigung", level: 2}
          - {id: traumwirken, label: "Traumwirken", level: 2}
          - {id: initiation, label: "Initiation", level: 2}
          - {id: objektweihe, label: "Objektweihe", level: 2}
          - {id: heiliger_befehl, label: "Heiliger Befehl", level: 2}
          - {id: rauschsegen, label: "Rauschsegen", level: 2}
          - {id: heiliges_liebesspiel, label: "Heiliges Liebesspiel", level: 2}
          - {id: zauber_fluchbruch, label: "Zauber- und Fluchbruch", level: 3}
          - {id: exorzismus, label: "Exorzismus", level: 3}
          - {id: seelenpruefung, label: "Seelenprüfung", level: 3}
          - {id: vision, label: "Vision", level: 3}
          - {id: tiergestalt, label: "Tiergestalt", level: 3}
          - {id: fest_der_freude, label: "Fest der Freude", level: 3}
          - {id: segen_der_heiligen_noiona, label: "Segen der Heiligen Noiona", level: 3}
          - {id: liturgieeinweisung, label: "Liturgieeinweisung", level: 4}
          - {id: ordination, label: "Ordination", level: 4}
          - {id: befreiung, label: "Befreiung", level: 4}
          - {id: anathema, label: "Anathema", level: 5}
          - {id: konsekration, label: "Konsekration", level: 5}
          - {id: khablas_makelloser_leib, label: "Khablas makelloser Leib", level: 5}
          - {id: rahjas_sinnlichkeit, label: "Rahjas Sinnlichkeit", level: 6}

  - id: grundsegnungen
    label: "Primärsegnungen"
    calc_id: "value_only"
    exclude_from_ap: true
    items:
      - {id: eidsegen, label: "Eidsegen (Praios)", level: 0}
      - {id: schutzsegen_grund, label: "Schutzsegen (Rondra)", level: 0}
      - {id: tranksegen, label: "Tranksegen (Efferd)", level: 0}
      - {id: speisesegen, label: "Speisesegen (Travia)", level: 0}
      - {id: grabsegen, label: "Grabsegen (Boron)", level: 0}
      - {id: weisheitssegen, label: "Weisheitssegen (Hesinde)", level: 0}
      - {id: maertyrersegen, label: "Märtyrersegen (Firun)", level: 0}
      - {id: geburtssegen, label: "Geburtssegen (Tsa)", level: 0}
      - {id: glueckssegen, label: "Glückssegen (Phex)", level: 0}
      - {id: heilungssegen, label: "Heilungssegen (Peraine)", level: 0}
      - {id: feuersegen, label: "Feuersegen (Ingerimm)", level: 0}
      - {id: harmoniesegen, label: "Harmoniesegen (Rahja)", level: 0}

  - id: liturgiekenntnis
    label: "Liturgiekenntnis"
    calc_id: "base_plus_value"
    cost_per_increment: 5
    # Steigerungsgrenze: Wert höchstens Basiswert (außer durch Heldenpunkte oder Artefakte)
    max_value_from_basis: true
    max_value_hint: "Über dem Basiswert, nur mit Heldenpunkten oder Artefakten"
    include_in_ap_when:
      logic: "and"
      rules:
        - {field: "Kopfzeile-character-profession", operator: "equals", value: "Geweihter"}
        - {field: "gottheit", operator: "has_value"}
    basis_by_state:
      field: "gottheit"
      mapping:
        praios: [MU, KL, CH]
        rondra: [MU, KK, CH]
        efferd: [MU, KO, CH]
        travia: [KL, IN, CH]
        boron: [MU, IN, CH]
        hesinde: [KL, IN, CH]
        firun: [MU, KO, CH]
        tsa: [KL, IN, CH]
        phex: [MU, IN, CH]
        peraine: [KL, IN, CH]
        ingerimm: [MU, KK, CH]
        rahja: [IN, GE, CH]
    items:
      - id: liturgiekenntnis
        label: "Liturgiekenntnis"
        value: 0
        fields:
          # Weihegrad 0-6: wird im Spiel verliehen, kostet keine AP und wird nicht berechnet
          - { id: weihegrad, type: "text", value: "" }

  - id: erlernte_liturgien
    label: "Erlernte Liturgien"
    calc_id: "level_cost"
    cost_per_increment: 100
    include_in_ap_when:
      logic: "and"
      rules:
        - {field: "Kopfzeile-character-profession", operator: "equals", value: "Geweihter"}
        - {field: "gottheit", operator: "has_value"}
    repeatable_rows:
      enabled: true
      min_rows: 1
      default_rows: 6
      empty_label: "Liturgie auswählen"
      template_item_id: "liturgie_01"
      add_label: "+ Liturgie"
      remove_label: "Entfernen"
    items:
      - id: liturgie_01
        label: ""
        value: 0
        fields:
          - id: name
            type: "select"
            value: ""
            allow_empty: true
            empty_label: "-- Liturgie auswählen --"
            options_from:
              section_id: "liturgie_katalog"
              group_id_by_state_key: "gottheit"
              base_group_id: "grundsegnungen"
              show_level: true
              group_id_map:
                praios: "praios_liturgien"
                rondra: "rondra_liturgien"
                efferd: "efferd_liturgien"
                travia: "travia_liturgien"
                boron: "boron_liturgien"
                hesinde: "hesinde_liturgien"
                firun: "firun_liturgien"
                tsa: "tsa_liturgien"
                phex: "phex_liturgien"
                peraine: "peraine_liturgien"
                ingerimm: "ingerimm_liturgien"
                rahja: "rahja_liturgien"
              exclude_selected_from_section: "erlernte_liturgien"
              exclude_selected_field_id: "name"
            on_change_set_value_from_source: "level"
            on_change_set_label_from_source: false
            rerender_on_change: true`;
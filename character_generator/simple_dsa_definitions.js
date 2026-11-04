var defText = `
globals:
  ap_total: 4000
  character_sheet:
    ap_summary:
      label: "Abenteuerpunkte"
      fields:
        - { id: start, label: "Gesamt AP", type: "number", value: 4000 }
        - { id: tier, label: "Machtniveau", type: "header_field", field: "ap_tier" }
        - { id: spent, label: "Ausgegeben", type: "output", output: "ap.spent" }
        - { id: remaining, label: "Verbleibend", type: "output", output: "ap.remaining" }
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
        state_path: "identity.name"
        fields:                    # zusätzliche Felder in dieser Zeile
          - id: race
            label: "Rasse"
            state_path: "identity.race"
            type: "select"
            value: ""
            empty_label: "-- Rasse auswählen --"
            options: ["Mensch", "Elf", "Halbelf", "Zwerg"]
          - id: profession
            label: "Profession"
            state_path: "identity.profession"
            type: "select"
            value: ""
            empty_label: "-- Profession auswählen --"
            options: ["Abenteurer", "Barde", "Dieb/Streuner", "Geweihter", "Jäger/Waldläufer", "Krieger", "Magier", "Magiedilettant", "Söldner"]
          - { id: culture, label: "Kultur", type: "text", value: "", state_path: "identity.culture" }
          - { id: age, label: "Alter", type: "text", value: "", state_path: "identity.age" }
          - { id: home, label: "Heimat", type: "text", value: "", state_path: "identity.home" }
          - { id: concept, label: "Konzept / Herkunft", type: "text", value: "", state_path: "identity.concept" }
          - { id: appearance, label: "Erscheinung", type: "text", value: "", multiline: true, state_path: "identity.appearance", section: "erlernte_liturgien" }
          - { id: ap_tier, label: "Machtniveau", type: "text", value: "", state_path: "ap.tier" }
          - { id: combat_tactics, label: "Kampftaktik", type: "text", value: "", state_path: "combat.tactics", section: "Waffen" }
          - { id: combat_money, label: "Geld / Wert", type: "text", value: "", state_path: "combat.money", section: "Waffen" }
          - { id: combat_injuries, label: "Verletzungen", type: "text", value: "", state_path: "combat.injuries", section: "Rüstung" }
          - { id: combat_fatigue, label: "Erschöpfung", type: "text", value: "", state_path: "combat.fatigue", section: "Rüstung" }
          - { id: combat_initiative, label: "Initiative", type: "number", value: "", state_path: "combat.initiative", section: "Rüstung" }
          - { id: combat_condition, label: "Besonderes", type: "text", value: "", state_path: "combat.condition", section: "Rüstung" }
          - { id: magic_tradition, label: "Magische Tradition / besondere Modifikatoren", type: "text", value: "", multiline: true, state_path: "magic.tradition", section: "Zauber" }
          - { id: background, label: "Hintergrund / Ziele", type: "text", value: "", multiline: true, state_path: "notes.background", section: "erlernte_liturgien" }
          - { id: contacts, label: "Verbündete / Kontakte / Geheimnisse", type: "text", value: "", multiline: true, state_path: "notes.contacts", section: "erlernte_liturgien" }
          - { id: knowledge, label: "Besondere Kenntnisse", type: "text", value: "", multiline: true, state_path: "notes.knowledge", section: "Talente" }
          - { id: traits, label: "Vorteile / Nachteile", type: "text", value: "", multiline: true, state_path: "notes.traits", section: "Talente" }
  - id: Eigenschaften
    label: "Eigenschaften"
    a4_renderer: item_table
    a4_calculation:
      type: "value"
      roles: { value: "value" }
    a4_row_fields:
      label: { type: "text", value_from: "label" }
      value: { type: "number", state_path: "attribute.{item}", role: "value", attribute_from: "id" }
    calc_id: "value_only"
    cost_per_increment: 20
    items:
      - { id: MU, label: "Mut", value: 0 }
      - { id: KL, label: "Klugheit", value: 0 }
      - { id: IN, label: "Intuition", value: 0 }
      - { id: CH, label: "Charisma", value: 0 }
      - { id: GE, label: "Geschicklichkeit", value: 0 }
      - { id: KK, label: "Körperkraft", value: 0 }
      - { id: KO, label: "Konstitution", value: 0 }
  
  - id: Ressourcen
    label: "Ressourcen"
    a4_renderer: item_table
    a4_calculation:
      type: "formula"
      formula_id: "weighted_base_value"
      roles: { base: "base", value: "value", total: "total" }
    a4_row_fields:
      label: { type: "text", value_from: "label" }
      base: { type: "computed", role: "base" }
      basis_formel: { type: "basis_formula" }
      value: { type: "number", state_path: "resource.{item}", role: "value" }
      total: { type: "computed", role: "total" }
      gesamt_formel: { type: "calculation_formula" }
      fields.current: { type: "number", state_path: "current.{item}", field_id: "current" }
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
        show_if:
          logic: "or"
          rules:
            - { field: "Kopfzeile-character-race", operator: "equals", value: "Elf" }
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
        basis: [IN, CH, CH]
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
    a4_renderer: group_table
    a4_calculation:
      type: "basis_plus_value"
      roles: { base: "base", value: "value", total: "total" }
    a4_group_fields:
      label: { type: "text", value_from: "label" }
      base: { type: "computed", role: "base" }
      value: { type: "number", state_path: "talent.{item}", role: "value" }
      total: { type: "computed", role: "total" }
    calc_id: "base_plus_value"
    cost_per_increment: 5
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
          - { id: akrobatik, label: "Akrobatik", value: 0 }
          - { id: reiten, label: "Reiten", value: 0 }
          - { id: schwimmen, label: "Schwimmen", value: 0 }
      - id: gesellschaft
        label: "Gesellschaftliche Talente"
        basis: [IN, CH, CH]
        items:
          - { id: etikette, label: "Etikette", value: 0 }
          - { id: gassenwissen, label: "Gassenwissen", value: 0 }
          - { id: lehren, label: "Lehren", value: 0 }
          - { id: menschenkenntnis, label: "Menschenkenntnis", value: 0 }
          - { id: schaetzen, label: "Schätzen", value: 0 }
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
          - { id: prophezeihen, label: "Prophezeihen", value: 0 }
          - { id: heilkunde, label: "Heilkunde", value: 0 }
      - id: natur
        label: "Naturtalente"
        basis: [IN, GE, KO]
        items:
          - { id: jagen, label: "Jagen", value: 0 }
          - { id: fesseln, label: "Fesseln", value: 0 }
          - { id: sinnesschaerfe, label: "Sinnesschärfe", value: 0 }
          - { id: wildnisleben, label: "Wildnisleben", value: 0 }
      - id: gauner
        label: "Gaunertalente"
        basis: [MU, IN, GE]
        items:
          - { id: heimlichkeit, label: "Heimlichkeit", value: 0 }
          - { id: imitieren, label: "Imitieren", value: 0 }
          - { id: gluecksspiel, label: "Glücksspiel", value: 0 }
          - { id: diebstahl, label: "Diebstahl", value: 0 }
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
    a4_renderer: repeatable_table
    a4_calculation:
      type: "basis_plus_value"
      roles: { select: "label", value: "value", base: "base", total: "total" }
    a4_row_fields:
      label: { type: "select", state_path: "language.{row}.name", option_source: "Sprachenkatalog", field_id: "label" }
      base: { type: "computed", role: "base" }
      value: { type: "text", state_path: "language.{row}.value", role: "value" }
      total: { type: "computed", role: "total" }
    sheet_hint: "Basis: (KL + IN + CH) ÷ 2, aufgerundet. Sprachstufe M = Muttersprache."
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
    a4_renderer: repeatable_table
    a4_save_value: 0
    a4_calculation:
      type: "weapon"
      roles: { select: "kampftalent", value: "f1", precision: "f2", parry: "f3", hide: "verbergen", attack: "angriffswert", damage: "schaden_wurf", protection: "paradewert" }
    a4_row_fields:
      label: { type: "text", state_path: "weapon.{row}.name" }
      kampftalent: { type: "select", state_path: "weapon.{row}.talent", option_source: "section_group", source_section: "Talente", group_id: "kampf", field_id: "kampftalent" }
      f1: { type: "number", state_path: "weapon.{row}.damage", field_id: "f1" }
      f2: { type: "number", state_path: "weapon.{row}.precision", field_id: "f2" }
      f3: { type: "number", state_path: "weapon.{row}.parry", field_id: "f3" }
      verbergen: { type: "number", state_path: "weapon.{row}.hide", field_id: "verbergen" }
      angriffswert: { type: "computed", role: "weapon-attack" }
      schaden_wurf: { type: "computed", role: "weapon-damage" }
      paradewert: { type: "computed", role: "weapon-protection" }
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
          - { id: kampftalent, type: "select", value: "", options_from: { section_id: "Talente", group_id: "kampf" } }
          - { id: f1, type: "number", value: "" }
          - { id: f2, type: "number", value: "" }
          - { id: f3, type: "number", value: "" }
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
    a4_renderer: item_table
    a4_save_value: 0
    a4_save_fields:
      armor: { source: "selected_option", field: "armor" }
      malus: { source: "selected_option", field: "malus" }
      kampf: { source: "selected_option", field: "kampf" }
    a4_calculation:
      type: "armor"
      roles: { select: "armor_type", armor: "armor", penalty: "kampf", current: "armor_current" }
    a4_row_fields:
      armor_type: { type: "select", state_path: "armor.type", field_id: "armor_type", option_source: "Rüstungskatalog", role: "select" }
      armor: { type: "computed", role: "armor" }
      kampf: { type: "computed", role: "penalty" }
      armor_current: { type: "number", state_path: "armor.current", field_id: "armor", role: "current" }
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
    a4_renderer: repeatable_table
    a4_save_value: 0
    a4_row_fields:
      label: { type: "text", state_path: "gear.{row}.name" }
      fields.quantity: { type: "number", state_path: "gear.{row}.quantity", field_id: "quantity" }
      fields.note: { type: "text", state_path: "gear.{row}.note", field_id: "note" }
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
    a4_renderer: repeatable_table
    a4_calculation:
      type: "selected_group_basis_plus_value"
      roles: { select: "label", formula: "group", value: "value", base: "base", total: "total" }
    a4_row_fields:
      label: { type: "select", state_path: "spell.{row}.id", option_source: "grouped_items", save_field: "selected" }
      group: { type: "computed", role: "formula" }
      value: { type: "number", state_path: "spell.{row}.value", role: "value" }
      base: { type: "computed", role: "base" }
      total: { type: "computed", role: "total" }
    sheet_hint: "Wert = Steigerung; Gesamt = Basis + Wert."
    calc_id: "base_plus_value"
    cost_per_increment: 5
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
      - "Elementwahl: eigenes Element +0, angrenzend +1, missgünstig +2, gegenüber +3 Kategorien."
    item_details: {
  "magischer_schutz": {
    "basis": "KL, IN, CH",
    "erschwernis": "0",
    "kosten": "10",
    "zauberdauer": "1 KR",
    "reichweite": "Selbst",
    "wirkungsdauer": "1 Min",
    "wirkung": "Verleiht dem Ziel für die Wirkungsdauer magischen Rüstungsschutz in Höhe von QP/2 (aufgerundet). Er reduziert physischen Schaden gewöhnlicher und verzauberter Waffen sowie direkten magischen Schaden, höchstens bis 0 Schaden. Er schützt nicht vor Beherrschung, Täuschungen oder anderen schadenslosen Zaubereffekten. Mehrere Anwendungen dieses Zaubers stapeln sich nicht, nur der höchste Schutz gilt.",
    "modifikatoren": [
      "Unsichtbar (+1 Kategorie): Schutz nicht sichtbar."
    ]
  },
  "magieresistenz": {
    "basis": "KL, IN, CH",
    "erschwernis": "0",
    "kosten": "10",
    "zauberdauer": "1 KR",
    "reichweite": "Selbst",
    "wirkungsdauer": "1 Min",
    "wirkung": "Erhöht die Magieresistenz des Ziels für die Wirkungsdauer um QP/2 (aufgerundet). Der erhöhte MR-Wert gilt sowohl für die Abwehr von Zaubern als auch für Proben, bei denen MR ausdrücklich als Bonus verwendet wird, etwa beim Durchschauen von Illusionen. Er gewährt keinen Rüstungsschutz. Mehrere Anwendungen dieses Zaubers stapeln sich nicht, nur die höchste zusätzliche MR gilt.",
    "modifikatoren": [
      "Reflektierend (+2 Kategorien): Wirft einen einzelnen direkt gegen das geschützte Ziel gerichteten Zauber zurück, wenn dessen Probe ohne die zusätzliche MR gelungen wäre, durch sie aber scheitert. Für den ursprünglichen Wirker wird derselbe Wurf gegen dieselbe Zauberschwelle verwendet, nun mit seiner eigenen MR statt der MR des geschützten Ziels. Flächenwirkungen und verzauberte Waffen werden nicht reflektiert. Ein bereits reflektierter Zauber kann nicht erneut reflektiert werden."
    ]
  },
  "bann": {
    "basis": "KL, IN, CH",
    "erschwernis": "0",
    "kosten": "20",
    "zauberdauer": "1 KR",
    "reichweite": "Nah",
    "wirkungsdauer": "Sofort",
    "wirkung": "Beendet eine vor der Probe bestimmte aktive magische Wirkung, wenn QP mindestens deren ursprüngliche Qualität erreicht. Auch permanente Verzauberungen und magische Beschwörungsbindungen können aufgehoben werden. Dafür müssen aber zu den Zauberkosten ebenso viele permanente AsP verwendet werden, wie in den permanenten Zauber geflossen sind. Der materielle Träger einer Verzauberung bleibt erhalten. Bereits abgeschlossene Sofortwirkungen werden nicht rückgängig gemacht.",
    "modifikatoren": []
  },
  "artefaktbindung": {
    "basis": "KL, IN, CH",
    "erschwernis": "0",
    "kosten": "30 + gespeicherter Zauber",
    "zauberdauer": "1 KR",
    "reichweite": "Berührung",
    "wirkungsdauer": "1 Monat",
    "wirkung": "Speichert einen bekannten Zaubereffekt in einem Gegenstand, einschließlich eines Zaubertranks. Der gespeicherte Zauber wird mit seinen gewählten Modifikationen gewirkt; seine erzielte Qualität wird gedeckelt durch die QP der Artefaktbindung. Die AsP des gespeicherten Zaubers kommen zu den Bindungskosten hinzu und werden nicht durch Modifikationen der Artefaktbindung verändert. Das Grundprofil speichert eine einmal auslösbare Wirkung. Ohne besonderen Auslöser aktiviert der Benutzer sie durch eine bewusste Berührung des Gegenstands, bei einem Trank durch dessen Einnahme. Beim Speichern werden Wirkung und Zielauswahl festgelegt; Reichweite und Wirkungsdauer des gespeicherten Zaubers gelten beim Auslösen vom Gegenstand aus. Es wird keine neue Zauberprobe abgelegt und keine weitere AsP-Zahlung fällig. Nach dem Auslösen ist die Ladung verbraucht. Die ungenutzte Bindung besteht bis zum Ende der Wirkungsdauer. Weitere verschiedene Zaubereffekte benötigen Mehrfachausprägung und jeweils eigene Zauberproben und AsP. Die Wirkungsdauer kann auf Permanent erhöht werden. Dies kostet zusätzlich zu den normalen Kosten 1 AsP permanent pr angfangene 10 AsP des gebundenen Zaubers. Dies geht nur für Zauber, die eine permanente Wirkung haben. Permanente Flammenlanzen oder Wesensbann funktionieren nicht.",
    "modifikatoren": [
      "Ladungen (+1 Kategorie je zusätzlicher Ladung): Speichert weitere einzeln auslösbare Anwendungen derselben Wirkung. Der gebundene Zauber wird bei der Erstellung nur einmal gesprochen. Seine QP gelten dann für jede der Ladungen.",
      "Bedingung (+1 Kategorie): Legt einen äußerlich feststellbaren Auslöser fest, etwa Berührung durch eine bekannte Person, ein Kommandowort oder das Öffnen eines Behälters. Beim Eintreten wird eine passende Ladung ausgelöst, höchstens einmal pro Ereignis. Die Bedingung liest keine Gedanken und erkennt keine unbekannten Identitäten.",
      "Intelligentes Artefakt (+5 Kategorien): Aktiviert sich selbstständig."
    ]
  },
  "einfluss": {
    "basis": "MU, IN, CH",
    "erschwernis": "0",
    "kosten": "10",
    "zauberdauer": "1 KR",
    "reichweite": "Nah",
    "wirkungsdauer": "1 Min",
    "wirkung": "Verändert ein gewähltes Gefühl, etwa Angst, Wut, Liebe, Hass oder Schmerz. Das Ziel erlebt das Gefühl als eigene Regung und erkennt keine magische Ursache. Die QP bestimmen die Intensität: QP 1–3 erzeugen einen spürbaren Impuls, QP 4–6 ein stark handlungsleitendes Gefühl, QP 7–9 eine überwältigende Regung und QP 10+ eine das momentane Erleben beherrschende Emotion. Unmittelbar beeinträchtigte Zielaktionen sind um QP/2 erschwert. Das Gefühl kann zu dazu passendem Verhalten bewegen, erzwingt aber weder eine bestimmte Handlung noch eine Unterlassung und überwindet nicht Selbsterhaltung oder grundlegende Überzeugungen. Solcher Zwang gehört zum gleichnamigen Grundzauber. Bei unfreiwilliger Beeinflussung kommt die MR des Opfers als Erschwernis hinzu; bei mehreren Zielen die höchste MR + 1 pro weiterer Person.",
    "modifikatoren": []
  },
  "bewusstseinstruebung": {
    "basis": "MU, IN, CH",
    "erschwernis": "0",
    "kosten": "10",
    "zauberdauer": "1 KR",
    "reichweite": "Nah",
    "wirkungsdauer": "1 Min",
    "wirkung": "Trübt Konzentration und Zielklarheit. Bei QP 1–3 entsteht leichte Unruhe, bei QP 4–6 deutliche Ablenkung, bei QP 7–9 starke Verwirrung; ab QP 10 schläft das Ziel ein. Solange es wach ist, sind alle Proben des Ziels um QP/2 erschwert. Tiefe des Schlafs und Schwierigkeit des Aufweckens entsprechen der QP; starke Einflüsse oder Schmerz können es wecken. Bei unfreiwilliger Beeinflussung gelten die MR-Regeln von Einfluss.",
    "modifikatoren": []
  },
  "zwang": {
    "basis": "MU, IN, CH",
    "erschwernis": "0",
    "kosten": "10",
    "zauberdauer": "1 KR",
    "reichweite": "Nah",
    "wirkungsdauer": "1 Min",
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
    "wirkung": "Liest aktuelle Gedanken und erschließt mit steigender QP zunehmend tiefere Erinnerungen: QP 1–3 erfasst bewusste Gedanken und unmittelbare Absichten, QP 4–6 zusätzlich unmittelbar zusammenhängende Eindrücke und jüngere Erinnerungen, QP 7–9 zusammenhängende Erlebnisse aus der jüngeren Vergangenheit, QP 10+ auch ältere oder weniger präsente Erinnerungen, zunächst als Szenen oder Fragmente. Höhere QP erhöhen die Detailtiefe. Gefühle und aktuelle Gedanken gehören bereits zur Grundwirkung. Der Zauber liefert keine objektive Wahrheit; Irrtümer und falsche Überzeugungen bleiben erhalten. Unfreiwilliges Lesen muss die MR des Ziels überwinden; freiwilliger Austausch gehört zu Geistiger Kontakt.",
    "modifikatoren": []
  },
  "geistiger_kontakt": {
    "basis": "KL, IN, IN",
    "erschwernis": "0",
    "kosten": "10",
    "zauberdauer": "1 KR",
    "reichweite": "Nah",
    "wirkungsdauer": "1 Min",
    "wirkung": "Übermittelt zwischen dem Zaubernden und einem lebenden Ziel freiwillig gewählte Sinneseindrücke, Gefühle oder kurze Botschaften. Der Kontakt ist in beide Richtungen offen; die Beteiligten können während der Wirkungsdauer abwechselnd senden und empfangen. Die QP bestimmen die Übermittlung: QP 1–3 vermittelt einen groben Eindruck oder eine kurze, einfache Botschaft, QP 4–6 eine klare Botschaft samt wesentlichem Zusammenhang, QP 7–9 zusätzliche Details und emotionale Färbungen, QP 10+ feine Unterschiede, Nebenumstände und Nuancen. Der Zauber ergänzt oder korrigiert keine Informationen. Ein nicht empfangsbereites lebendes Ziel kann die Übermittlung mit seiner MR abwehren; unfreiwilliges Auslesen bleibt Gedankenlesen. Gegenstände lassen sich durch einfache Fragen zu ihren aufgenommenen Erinnerungen befragen. Anzahl der Fragen = mindestens eine, sonst abgerundete QP/2; mögliche Ereignisalter = QP Monate und Komplexität der Fragen höchstens QP. QP 1–3 liefern kurze Eindrücke, QP 4–6 Antworten mit unmittelbarem Zusammenhang, QP 7–9 mehrere zusammenhängende Einzelheiten und QP 10+ ausführliche Antworten samt wahrgenommener emotionaler Färbung. Botschaften können mit Erhöhter Reichweite auch nahe und ferne bekannte Orte erreichen. Ein anhaltender wechselseitiger Bund benötigt einen Geistbund; für weitere Beteiligte gilt Mehrere Ziele.",
    "modifikatoren": [
      "Vollständiges Teilen (+2 Kategorien): Übermittelt alle Sinne gleichzeitig.",
      "Geistbund (+1 bis +4 Kategorien): Ermöglicht einen wechselseitigen Bund mit gemeinsamem Zaubern; höhere Stufen teilen zusätzlich AsP oder koordinieren den Kampf.",
      "Lebewesenbefragung (+1 Kategorie): Befragt auch Pflanzen und einfache Tiere entsprechend ihrem Verständnis."
    ]
  },
  "wahrnehmung": {
    "basis": "KL, IN, IN",
    "erschwernis": "0",
    "kosten": "10",
    "zauberdauer": "1 KR",
    "reichweite": "Selbst",
    "wirkungsdauer": "1 Min",
    "wirkung": "Schärft einen beim Wirken gewählten Sinn. Für Proben, die auf diesem Sinn beruhen, erhält der Zaubernde während der Wirkungsdauer einen Bonus von QP. Das gilt für gewöhnliche Beobachtung ebenso wie für fachkundige Untersuchungen, etwa Spurensuche, das Erkennen einer Rüstungslücke oder die Untersuchung eines Stoffs. Der Zauber verbessert die Wahrnehmung, liefert aber keine automatischen Antworten und ersetzt weder Fachwissen noch nötige Hilfsmittel. Weitere Sinne benötigen Mehrfachausprägung. Magische Auren und Zauberstrukturen werden mit Analyse untersucht.",
    "modifikatoren": [
      "Fernwahrnehmung (+1 oder +3 Kategorien): Verlegt einen Sinn an einen sichtbaren oder bekannten Ort; Reichweite wird separat erhöht.",
      "Objektsuche (+2 Kategorien): Findet ein bekanntes Objekt an einem bekannten Ort; Reichweite wird separat erhöht.",
      "Entziffern (+2 Kategorien): Erschließt verborgene oder verschlüsselte Informationen."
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
      "Vergangenheitssicht (+4 Kategorien): Betrachtet ein berührtes Untersuchungsfeld in seiner Vergangenheit."
    ]
  },
  "illusion": {
    "basis": "IN, CH, GE",
    "erschwernis": "0",
    "kosten": "10",
    "zauberdauer": "1 KR",
    "reichweite": "Nah",
    "wirkungsdauer": "1 Min",
    "wirkung": "Erzeugt oder verändert einen zusammenhängenden Eindruck eines gewählten Sinns: Sicht, Klang, Geruch, Geschmack oder Tastempfinden. Eine scheinbare Wand, ein Lichtzeichen oder ein kurzer Ruf sind mögliche Gestaltungen. Alle Personen, die den Sinneseindruck wahrnehmen können und sich innerhalb der Reichweite befinden, nehmen ihn wahr. Die Illusion erzeugt weder Materie noch echte Kräfte, Licht, Wärme oder Geräusche und kann daher nichts physisch blockieren oder bewegen.",
    "modifikatoren": [
      "Sinnzerstörung (+1 Kategorie): Nimmt dem Ziel einen gewählten Sinn.",
      "Bewegte Illusion (+1 Kategorie): Lässt die Illusion sich bewegen.",
      "Interaktive Illusion (+3 Kategorien): Lässt die Illusion auf Berührung und Interaktion reagieren."
    ]
  },
  "maskierung": {
    "basis": "IN, CH, GE",
    "erschwernis": "0",
    "kosten": "10",
    "zauberdauer": "1 KR",
    "reichweite": "Berührung",
    "wirkungsdauer": "1 Min",
    "wirkung": "Verändert für einen Sinn die Erscheinung des Ziels, etwa Aussehen, Stimme, Geruch. Die Verkleidung hat keine Substanz.",
    "modifikatoren": [
      "Verbergen (+1 Kategorie): Verbirgt die Erscheinung des Ziels.",
      "Unauffälligkeit (-1 Kategorie): Lässt die Erscheinung gewöhnlicher wirken.",
      "Auraverschleierung (+2 Kategorien): Verschleiert die Aura des Ziels."
    ]
  },
  "zeichensetzung": {
    "basis": "IN, CH, GE",
    "erschwernis": "0",
    "kosten": "10",
    "zauberdauer": "1 KR",
    "reichweite": "Nah",
    "wirkungsdauer": "1 Min",
    "wirkung": "Als Grundwirkung wird ein Träger gewählt: Schrift, Ruf oder Klang. Mehrfachausprägung kann weitere Träger für dieselbe Botschaft hinzufügen. Die Schrift erscheint auf einer berührten Oberfläche und umfasst höchstens 5xQP Wörter. Sie übersetzt nicht und vermittelt nur den gespeicherten Wortlaut. Ein Ruf oder Klang ist eine kurze Botschaft oder ein Geräusch mit einer Dauer von höchstens 5xQP Sekunden. Jede Person innerhalb der Reichweite kann ihn während der Wirkungsdauer einmal vollständig hören; für später Eintreffende wird er erneut abgespielt. Schrift bleibt während der Wirkungsdauer lesbar. Rufe und Klänge sind gegen Umgebungsgeräusche verstärkt. Unter schwierigen Hörbedingungen gelten die üblichen Modifikatoren auf Sinnesschärfe. Der Träger ist magisch und hinterlässt weder dauerhaftes Schriftmaterial noch eine echte Schallquelle. Bereits verstandene Informationen werden nach Ende der Wirkung nicht vergessen.",
    "modifikatoren": [
      "Bedingung (+1 Kategorie): Macht das Zeichen nur unter einer festgelegten Bedingung wahrnehmbar.",
      "Selbstzerstörung (+1 Kategorie, Voraussetzung: Bedingung): Lässt das Zeichen nach Nutzung oder unbefugtem Zugriff erlöschen."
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
      "Regeneration (-1 Kategorie): Heilt eine gewöhnliche Verletzung oder Krankheit durch natürliche Regeneration.",
      "Symptomlinderung (-1 Kategorie): Lindert die Beschwerden, ohne die Ursache zu heilen."
    ]
  },
  "potenzierung": {
    "basis": "IN, CH, KO",
    "erschwernis": "0",
    "kosten": "10",
    "zauberdauer": "1 KR",
    "reichweite": "Selbst",
    "wirkungsdauer": "1 Min",
    "wirkung": "Erhöht für die Wirkungsdauer eine gewählte körperliche oder geistige Eigenschaft oder einen bereits definierten numerischen Leistungswert um QP Punkte, ohne eine neue Gestalt zu erzeugen. Bei Eigenschaften gilt der Bonus für Proben, in die die Eigenschaft eingeht; dauerhaft eingetragene Werte, abgeleitete Ressourcen und andere Eigenschaften ändern sich nicht. Der Zaubernde legt vor dem Wirken genau einen Wert fest; nicht numerisch definierte Leistungswerte sind nicht betroffen.",
    "modifikatoren": []
  },
  "metamorphose": {
    "basis": "IN, CH, KO",
    "erschwernis": "0",
    "kosten": "20",
    "zauberdauer": "1 KR",
    "reichweite": "Berührung",
    "wirkungsdauer": "1 Min",
    "wirkung": "Verleiht dem Ziel einen einzelnen körperlichen Aspekt einer besonders studierten Tier- oder Pflanzenart, etwa Katzenaugen, Wolfskrallen, Fischkiemen oder Borkenhaut. Nur das dafür nötige Körpermerkmal und seine natürliche Funktion verändern sich; die übrige Gestalt und die geistigen Eigenschaften bleiben erhalten. Weitere Aspekte können mit Mehrfachausprägung hinzugefügt werden. Eine vollständige Tier- oder Pflanzengestalt erfordert Vollständige Verwandlung. **Studierte Arten:** Für je begonnene 5 Punkte im dauerhaft erlernten Talentwert Gestaltwandel kann eine Tier- oder Pflanzenart gewählt werden: eine bei Talentwert 1–5, zwei bei 6–10, drei bei 11–15 und so weiter. Vorübergehende Talentveränderungen ändern diese erlernten Arten nicht. Jede gewählte Art muss durch eingehende Beobachtung und Studium besonders vertraut sein; bloßes Sehen oder allgemeines Wissen genügt nicht. Zulässig sind ausschließlich nichtmagische Tiere in ihrer natürlichen Größe zwischen einer Maus und einem Elefanten, einschließlich dieser Grenzen, sowie nichtmagische Pflanzen in einer zuvor studierten natürlichen Größe. Nur diese Arten stehen für Aspekte und vollständige Verwandlungen zur Verfügung.",
    "modifikatoren": [
      "Vollständige Verwandlung (+2 Kategorien): Verwandelt das Ziel vollständig in eine bekannte Tiergestalt."
    ]
  },
  "fortbewegung": {
    "basis": "IN, GE, GE",
    "erschwernis": "0",
    "kosten": "10",
    "zauberdauer": "1 KR",
    "reichweite": "Selbst",
    "wirkungsdauer": "5 Min",
    "wirkung": "Ermöglicht dem Ziel die Fortbewegung durch ein gewähltes Medium (Luft, Wasser, Eis, Humus, Feuer oder Erz), etwa Flug, Schwimmen, Gleiten auf einer Oberfläche oder Durchdringen fester Materie. Dazu gehören die für den Aufenthalt im gewählten Medium nötigen Begleiteffekte: Das Ziel kann dort atmen und erhält gegen dessen unmittelbare Belastungen einen Bonus von QP auf Widerstandsproben sowie QP Schutzpunkte gegen Schaden. So ermöglicht dieselbe Grundwirkung Bewegung im Wasser samt Wasseratmung oder das Durchqueren von Glut samt Hitzeschutz. Diese Begleiteffekte benötigen keinen zusätzlichen Zauber und keine körperliche Verwandlung. Sie gelten nur für das gewählte Medium und schützen nicht vor unabhängigen Angriffen oder anderen Gefahren. Das Ziel bewegt sich mit höchstens QP Metern pro Kampfrunde und kann anhalten und die Richtung wechseln. Sein eigenes Gewicht sowie getragene Ausrüstung bis QP × 10 kg werden mitbewegt. Schwierige Manöver wie Kunstflug erfordern eine passende Körperbeherrschungsprobe mit einem Bonus von QP; gewöhnliche Lenkung benötigt keinen Modifikator. Weitere Medien benötigen Mehrfachausprägung; Elementwahl-Aufschläge gelten weiterhin. Der Zauber ersetzt weder Nahrung noch Wasser. Allgemeiner Schutz ohne Fortbewegung gehört zu Widerstand; tatsächliche Tiermerkmale wie Kiemen gehören zu Gestaltwandel.",
    "modifikatoren": []
  },
  "telekinese": {
    "basis": "IN, GE, GE",
    "erschwernis": "0",
    "kosten": "5",
    "zauberdauer": "1 KR",
    "reichweite": "Nah",
    "wirkungsdauer": "1 KR",
    "wirkung": "Bewegt ein Ziel mit magischer Kraft, etwa durch Heben, Ziehen oder Stoßen. Das bewegte Gewicht beträgt höchstens QP × 10 kg, die Geschwindigkeit höchstens QP Meter pro Kampfrunde. Während der Wirkungsdauer kann die gewählte Bewegung gelenkt werden. Die Kraft kann auch das Gewicht des Ziels aufheben, ohne es selbst zu bewegen. Einzelne Gegenstände lassen sich präzise bedienen, etwa ein Hebel oder ein Schloss; der Zauber ersetzt weder erforderliches Fachwissen noch das Überwinden einer Verriegelung. Für einen schwierigen mechanischen Eingriff ist eine passende Talentprobe mit Bonus QP erforderlich. Unfreiwillig bewegte Lebewesen erschweren die Zauberprobe um ihre MR und müssen innerhalb der Gewichtsgrenze liegen. Zusätzliche Ziele benötigen Mehrere Ziele. Magisches Versiegeln gehört zu Fixierung, Stoffumwandlung zu Transmutation.",
    "modifikatoren": [
      "Kraftvoll (+1 Kategorie): Schaden 1W6 + QP/2 oder Hindernis durchbrechen.",
      "Autonome Bewegung (+2 Kategorien): Lässt das Ziel sich während der Wirkungsdauer selbstständig bewegen."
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
      "Sog (+2 Kategorien): Zieht nahe Wesen/lose Objekte in den Limbus; kein automatischer Zusatzschaden.",
      "Einbahnstraße (+1 Kategorie): Nur gewählte Richtung; mit Sog in den Limbus."
    ]
  },
  "elementare_manipulation": {
    "basis": "KL, KK, KO",
    "erschwernis": "0",
    "kosten": "5",
    "zauberdauer": "1 KR",
    "reichweite": "Nah",
    "wirkungsdauer": "1 KR",
    "wirkung": "Erschafft, formt und lenkt eine einzelne Wirkung eines gewählten Elements, etwa zum Entzünden eines Lagerfeuers, als Feuerstrahl, Flammenwand, Wasserstrahl, Windstoß oder Konstruktion. Die gewünschte Form wird beim Wirken festgelegt. Ein entzündetes Lagerfeuer kann danach mit vorhandenem Brennstoff gewöhnlich weiterbrennen. Es wird höchstens QP Kubikmeter Material erzeugt. Sie verschwinden nach Ende der Wirkungsdauer und werden nicht innerhalb von Lebewesen erschaffen. Elementwahl-Aufschläge gelten weiterhin. Vorhandenes Material des gewählten Elements kann ebenso aus einem Volumen von höchstens QP Kubikmetern verdrängt werden. Sein Wiedereindringen kann für die Wirkungsdauer unterdrückt werden, etwa zum Freihalten eines kleinen Raums von Luft oder Wasser. Das Material wird weggelenkt, nicht vernichtet. Auch gewöhnliche Einwirkungen des gewählten Elements wie Wind oder Flammen können innerhalb dieses Volumens unterdrückt werden. Nach Ende der Wirkung gelten wieder die natürlichen Bedingungen. Ein gezielter Elementarangriff verursacht einmal 1W6 + QP/2 Schaden (aufgerundet), abzüglich passender Rüstung. Weitere gezielte Angriffe benötigen neue Proben und die vollen Zauberkosten. Eine ortsfeste schädliche Form wie eine Flammenwand verursacht diesen Schaden bei Berührung oder Durchqueren, höchstens einmal pro betroffenem Ziel und Kampfrunde. Ohne Kontakt entsteht kein Schaden. Die verlängerte Wirkungsdauer hält diese Gefahrenquelle aufrecht, erlaubt aber keine neuen unabhängigen Angriffe.",
    "modifikatoren": [
      "Bewegliche Konstruktion (+2 Kategorien): Erschafft eine funktionsfähige bewegliche Konstruktion aus dem gewählten Element."
    ]
  },
  "transmutation": {
    "basis": "KL, KK, KO",
    "erschwernis": "0",
    "kosten": "10",
    "zauberdauer": "1 KR",
    "reichweite": "Berührung",
    "wirkungsdauer": "Sofort",
    "wirkung": "Verändert den Zustand vorhandener unbelebter Materie, etwa durch Erwärmen, Abkühlen, Schmelzen, Erstarren oder Zerfall. Die bearbeitete Menge beträgt höchstens QP kg. Der Zaubernde bestimmt vor der Probe die bekannte Ausgangsmaterie und den gewünschten Zustand; einzelne Teile eines Gegenstands können gezielt bearbeitet werden. Eine andere Stoffart erfordert Stoffwechsel. Die Bearbeitung ist sofort abgeschlossen; danach unterliegt das Material den gewöhnlichen Bedingungen, sodass geschmolzenes Metall beispielsweise wieder erhärten kann. Der Zauber erschafft keine zusätzliche Materie, Lebewesen oder magischen Eigenschaften. **Modifikationen nach Ausgangsmaterial:** Die folgende Tabelle nennt den vollständigen Aufschlag der gewählten Bearbeitung. Es wird genau ein Tabellenwert verwendet. Die Spalte Stoffwechsel enthält die Zustandsbearbeitung bereits; beide Spalten werden nicht addiert. Die Aufschläge sind Kategorien und werden wie üblich auf Erschwernis, AsP-Kosten und Zauberdauer verteilt, nicht unmittelbar als Zahlenwert auf die Probe addiert. | Ausgangsmaterial | Zustandsänderung | Stoffwechsel | | --- | ---: | ---: | | Flüssigkeiten, Stoff und ähnlich weiche Materialien | +0 | +2 | | Holz | +1 | +3 | | Stein | +2 | +4 | | Metall | +3 | +5 | | Gehärtete Legierungen | +4 | +6 | **Stoffwechsel:** Verwandelt die gewählte Materie in einen vollständig anderen, dem Zaubernden bekannten unbelebten Stoff. Ausgangsmenge und QP-Grenze bleiben unverändert. Die Zielstoffart wird beim Wirken festgelegt. Bei unterschiedlichen Ausgangsmaterialien derselben Bearbeitung zählt der höchste zutreffende Tabellenaufschlag.",
    "modifikatoren": []
  },
  "elementarbeschwoerung": {
    "basis": "MU, CH, CH",
    "erschwernis": "0",
    "kosten": "40",
    "zauberdauer": "1 KR",
    "reichweite": "Nah",
    "wirkungsdauer": "1 Std",
    "wirkung": "Ruft einen niederen elementaren Diener für einen beim Wirken benannten Dienst herbei. Bei 1–3 QP erfüllt er eine einfache, ungefährliche Bitte; bei 4–6 QP einen klaren Auftrag mit mehreren Arbeitsschritten; bei 7–9 QP einen anspruchsvollen Dienst; ab 10 QP nimmt er auch einen riskanten Dienst an. Ohne Bindung entscheidet er selbst über die Ausführung und lehnt Dienste ab, die seinem Element oder seiner Natur widersprechen. QP erzwingen weder Selbstzerstörung noch dauerhafte Treue. Die magische Anwesenheit dauert gemäß Grundprofil. Für die Bannung gilt QP als Macht des gerufenen Wesens. Das gewählte Element unterliegt den Elementwahl-Regeln; mehrere Elemente benötigen Mehrfachausprägung und geeignete zusätzliche Ziele.",
    "modifikatoren": [
      "Höhere Wesen (+3 oder +6 Kategorien): Ruft ein Dschinn oder einen Elementarherrn anstelle eines niederen Elementargeists."
    ]
  },
  "daemonenbeschwoerung": {
    "basis": "MU, CH, CH",
    "erschwernis": "0",
    "kosten": "40",
    "zauberdauer": "1 KR",
    "reichweite": "Berührung",
    "wirkungsdauer": "1 Std",
    "wirkung": "Ruft einen niederen Dämon in einen vorbereiteten Ritualkreis am berührten Ort. Er ist zunächst nicht kontrolliert und muss durch Verhandlung, Bindung oder Pakt zur Kooperation bewegt werden. QP bestimmt seine Macht für die Bannung; bei passenden Verhandlungsproben mit dem gerufenen Wesen erhält der Beschwörer einen Bonus von QP/2 (aufgerundet). Die Art des Dämons und seine Fähigkeiten folgen der gewählten Domäne und Beschwörungsstufe, nicht allein den QP. Gewisse Dämonen benötigen ein Gefäß, in das sie einfahren können, beispielsweise Leichen für Dämonen der Domäne Thargunitoth oder Werkzeuge für gewisse Dämonen der Domäne Agrimoth. Diese müssen bei der Beschwörung bereitgestellt werden.",
    "modifikatoren": [
      "Gehörnter Dämon (+3 Kategorien je Horn): Ruft einen mächtigeren Dämon mit entsprechend vielen Hörnern.",
      "Permanenz (+4 Kategorien): Dauerbindung/-belebung bis Bannung; 2 AsP permanent. Bindung und permanente Dauer enthalten."
    ]
  },
  "geisterbeschwoerung": {
    "basis": "MU, CH, CH",
    "erschwernis": "0",
    "kosten": "25",
    "zauberdauer": "1 KR",
    "reichweite": "Nah",
    "wirkungsdauer": "1 Std",
    "wirkung": "Ruft einen Geist oder Kobold, nicht Dämonen oder Elementare. Beim Wirken kann eine geeignete Wesenart oder ein bestimmter, dem Beschwörer bekannter Geist gewählt werden; ein unbekannter Geist wird dadurch nicht identifiziert. QP bestimmt die Macht des gerufenen Wesens für die Bannung. Bei passenden Verhandlungsproben erhält der Beschwörer einen Bonus von QP/2 (aufgerundet); der Geist muss einer Bitte nicht zustimmen. Das allgemeine Korruptionsrisiko der Dämonenbeschwörung gilt hier nicht.",
    "modifikatoren": [
      "Spezifischer Geist (+1 Kategorie): Ruft einen bestimmten, dem Zaubernden bekannten Geist.",
      "Unsichtbar (+1 Kategorie): Hält den Geist für andere unsichtbar."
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
      "Vernichtung (+4 Kategorien): Zerstört das gebannte unkörperliche Wesen vollständig, statt es nur zu vertreiben oder zurückzusenden. Materielle Körper und Überreste bleiben erhalten."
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
      "Entzug (+2 Kategorien): Entzieht einem unfreiwilligen Geber Astralenergie; dessen MR erschwert die Probe.",
      "Lebenskraft (+3 Kategorien): Wandelt freiwillig abgegebene LE bis zur Höhe der QP in AsP um."
    ]
  },
  "erinnerungsformung": {
    "basis": "MU, IN, CH",
    "erschwernis": "0",
    "kosten": "10",
    "zauberdauer": "1 KR",
    "reichweite": "Berührung",
    "wirkungsdauer": "1 Std",
    "wirkung": "Verändert oder löscht die Erinnerung an ein bestimmtes Ereignis oder prägt einen gerade wahrgenommenen Eindruck besonders genau ein. Bei 1–3 QP wird ein einzelnes Detail verändert, gelöscht oder bewahrt, bei 4–6 QP eine kurze Szene, bei 7–9 QP ein zusammenhängendes Erlebnis und ab 10 QP dessen feine Einzelheiten. Die konkrete Erinnerung und die gewählte Behandlung werden vor der Probe festgelegt. Unfreiwillige Ziele erschweren die Probe um ihre MR. Eine veränderte Erinnerung ist für das Ziel subjektiv glaubhaft, kann aber durch widersprechende Beweise angezweifelt werden. Nach Ende einer befristeten Wirkung kehrt die ursprüngliche Erinnerung zurück, Besonders eingeprägte Eindrücke werden danach wieder gewöhnlich erinnert und können vergessen werden. Wirkungsdauer erhöhen kann die Wirkung von 1 Stunde auf Permanent verlängern (+5 Kategorien). Dafür werden keine permanenten AsP benötigt. Die Veränderung, Löschung oder genaue Einprägung bleibt dann ohne Zeitlimit bestehen, kann aber mit Zauberbann aufgehoben werden. Das Lernen neuer Informationen und das Bilden neuer Erinnerungen bleiben möglich.",
    "modifikatoren": []
  },
  "spurenverwischung": {
    "basis": "IN, CH, GE",
    "erschwernis": "0",
    "kosten": "10",
    "zauberdauer": "1 KR",
    "reichweite": "Berührung",
    "wirkungsdauer": "1 Min",
    "wirkung": "Verwischen die körperlichen Spuren eines berührten Ziels in einem gewählten Trägermedium. Vorhandene Spuren werden magisch verwischt; während der Wirkungsdauer entstehende Spuren des Ziels ebenfalls. Die bearbeiteten Spuren kehren danach nicht zurück. Eine erfolgreiche Spurensuche über der QP stellt höchstens fest, dass Spuren magisch verwischt wurden; sie rekonstruiert weder deren Verlauf noch den Verursacher.",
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
      "Größenänderung (+2 Kategorien): Vergrößert oder verkleinert die Körper- oder Pflanzenhöhe höchstens auf das Doppelte beziehungsweise die Hälfte.",
      "Elementargestalt (+3 Kategorien): Ersetzt Körpersubstanz durch ein gewähltes Element; Elementwahl-Aufschläge gelten zusätzlich.",
      "Chimäre (+4 Kategorien): Verbindet Merkmale zweier bereitgestellter lebender Körper zu einer gemeinsamen Gestalt."
    ]
  },
  "widerstand": {
    "basis": "IN, CH, KO",
    "erschwernis": "0",
    "kosten": "15",
    "zauberdauer": "1 KR",
    "reichweite": "Berührung",
    "wirkungsdauer": "1 Std",
    "wirkung": "Schützt vor einer gewählten gewöhnlichen Umweltbelastung wie Hitze, Kälte oder Witterung oder vor einem gewählten Element. Alle entsprechenden Widerstandsproben einen Bonus von QP. Elementarschaden wird um QP Schutzpunkte reduziert. Der Schutz gewährt weder Atemluft, Nahrung oder Wasser noch materielle Barrieren. Elementwahl-Aufschläge gelten.",
    "modifikatoren": []
  },
  "koerperliche_einschraenkung": {
    "basis": "IN, CH, KO",
    "erschwernis": "0",
    "kosten": "10",
    "zauberdauer": "1 KR",
    "reichweite": "Berührung",
    "wirkungsdauer": "1 Min",
    "wirkung": "Beeinträchtigt eine beim Wirken gewählte körperliche oder geistige Funktion, etwa Atmung, Sehvermögen, Gehör, die Bewegung eines Körperteils, Urteilsvermögen oder Persönlichkeit. Bei unfreiwilligen Zielen kommt deren MR als Erschwernis hinzu. Bei 1–3 QP entsteht eine leichte Störung, etwa Kurzatmigkeit, verschwommenes Sehen, Muskelsteifheit oder ein merklicher Verlust an Selbstsicherheit; bei 4–6 QP ist die Funktion deutlich eingeschränkt; bei 7–9 QP bleibt sie nur noch stark vermindert nutzbar. Solange die Funktion nutzbar bleibt, sind davon abhängige Proben um QP erschwert. Ab 10 QP fällt die gewählte Funktion vollständig aus, etwa als Blindheit, Taubheit, Lähmung des gewählten Körperteils oder Verlust der Fähigkeit, eigenständig zu urteilen. Handlungen, die diese Funktion zwingend benötigen, sind dann nicht möglich. Andere Funktionen bleiben unbeeinflusst. Weitere Funktionen können mit Mehrfachausprägung einbezogen werden. Die Einschränkung ist eine tatsächliche körperliche Funktionsstörung, keine Sinnestäuschung und kein geistiger Zwang. Die Wirkung verursacht weder bleibende Verletzungen noch zusätzlichen automatischen Schaden. Auch eine Atemblockade verursacht durch den Zauber allein keinen Erstickungsschaden. Nach Ende der Wirkungsdauer kehrt die betroffene Funktion zurück.",
    "modifikatoren": [
      "Krankheit (+2 Kategorien): Ersetzt die Funktionsstörung durch die Symptome einer bekannten gewöhnlichen Krankheit oder fortschreitenden Verfalls bis Stufe QP."
    ]
  },
  "teleportation": {
    "basis": "IN, GE, GE",
    "erschwernis": "0",
    "kosten": "10",
    "zauberdauer": "1 KR",
    "reichweite": "Selbst",
    "wirkungsdauer": "Sofort",
    "wirkung": "Versetzt das Ziel einmal an einen sichtbaren, persönlich bekannten oder zuvor markierten Ort. Die Reichweite bestimmt die Entfernung des Zielorts und wird von Selbst aus erhöht: +2 Kategorien für Nah, +3 für Sicht, +4 für nahe bekannte Orte und +5 für ferne bekannte Orte. Das Ziel nimmt getragene Ausrüstung bis QP × 10 kg mit. Bei 1–3 QP kann die Ankunft bis zu 10 Schritt, bei 4–6 QP bis zu 3 Schritt und bei 7–9 QP bis zu 1 Schritt vom festgelegten Punkt abweichen; ab 10 QP wird dieser genau erreicht. Die Spielleitung legt die Abweichung fest. Die Ankunft muss innerhalb der Reichweite an einem freien, tragfähigen Platz liegen; fehlt dort ein geeigneter Platz, scheitert die Versetzung. Der Zauber ermöglicht weder weitere Sprünge noch eine automatische Rückkehr und überschreitet keine Sphärengrenzen. Für zusätzlich versetzte Personen oder einzelne Gegenstände gilt Mehrere Ziele.",
    "modifikatoren": [
      "Bewegtes Ziel (+2 Kategorien): Erlaubt die Ankunft bei einem beim Wirken eindeutig bestimmten bewegten Ziel innerhalb der erhöhten Reichweite."
    ]
  },
  "fixierung": {
    "basis": "IN, GE, GE",
    "erschwernis": "0",
    "kosten": "10",
    "zauberdauer": "1 KR",
    "reichweite": "Nah",
    "wirkungsdauer": "1 Min",
    "wirkung": "Hält einen Gegenstand in seiner aktuellen Lage fest oder versiegelt eine vorhandene Verbindung, etwa ein Schloss, eine Tür oder aneinanderliegende Oberflächen. Wer die Fixierung durch Kraft oder einen mechanischen Eingriff lösen will, benötigt eine gelungene passende Probe mit einer Qualität über QP.",
    "modifikatoren": []
  },
  "sphaerenreise": {
    "basis": "IN, GE, GE",
    "erschwernis": "0",
    "kosten": "10",
    "zauberdauer": "1 KR",
    "reichweite": "Selbst",
    "wirkungsdauer": "1 Min",
    "wirkung": "Löst das Bewusstsein des Zaubernden vorübergehend vom Körper und lässt es den nahen Limbus wahrnehmen und bereisen. Der Körper bleibt reglos zurück und muss geschützt werden. Der Geist bewegt sich mit höchstens QP Schritt pro Kampfrunde; QP ist zugleich der Bonus auf passende Orientierungsproben. Die Grundreichweite Selbst bezeichnet den eigenen Körper als Ausgangspunkt; für einen gezielt gewählten entfernten Wahrnehmungs- oder Kontaktort wird die Reichweite separat erhöht. Der Geist kann keine körperlichen Gegenstände bewegen, keine materiellen Angriffe ausführen und keinen fremden Körper übernehmen. Bei Ende der Wirkungsdauer kehrt er zum eigenen Körper zurück, sofern dieser noch lebt.",
    "modifikatoren": [
      "Sphärenkontakt (+2 Kategorien): Ermöglicht einen Wahrnehmungs- und Gesprächskontakt zu einer gewählten Sphäre oder einem bekannten Verstorbenen.",
      "Sichtbare Projektion (+2 Kategorien): Erzeugt am gewählten Ort ein körperloses, sichtbares Abbild, das wahrnehmen und sprechen kann.",
      "Seelentausch (+4 Kategorien): Tauscht das Bewusstsein während der Wirkungsdauer mit einem bekannten lebenden Ziel; dessen MR erschwert die Probe, wenn es nicht zustimmt."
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
      "Materialfusion (+1 Kategorie): Verbindet unterschiedliche Materialien dauerhaft und nahtlos an einer gewählten Kontaktfläche."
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
      "Magische Kontamination (+2 Kategorien): Entfernt oder trennt magische Verunreinigungen."
    ]
  },
  "tierherbeirufung": {
    "basis": "MU, CH, CH",
    "erschwernis": "0",
    "kosten": "10",
    "zauberdauer": "1 KR",
    "reichweite": "Nah",
    "wirkungsdauer": "1 Std",
    "wirkung": "Ruft ein erreichbares natürliches Tier einer beim Wirken gewählten bekannten Art zum Zaubernden. Die Reichweite bestimmt, wo sich das Tier beim Wirken befinden darf; es kommt auf gewöhnlichem Weg und erscheint nicht sofort. Bei 1–3 QP nähert es sich vorsichtig, bei 4–6 QP nimmt es freiwilligen Kontakt auf, bei 7–9 QP ist es zu einem einfachen ungefährlichen Dienst bereit und ab 10 QP zu einem anspruchsvollen, seiner Natur entsprechenden Dienst. Fähigkeiten und körperliche Werte folgen dem Tier. Der Zauber erschafft kein fehlendes Tier und ruft weder Dämonen noch Elementare. Weitere Tiere benötigen Mehrere Ziele. Gefährliche Befehle oder vollständige Kontrolle erfordern Zwang, nicht den gemeinsamen Bindungsmodifikator der Wesenbeschwörung. Bei Ende der Wirkung bleibt ein natürliches Tier vorhanden und entscheidet wieder selbst über sein Verhalten.",
    "modifikatoren": [
      "Magisches Tier (+3 Kategorien): Ruft statt eines natürlichen Tiers ein magisches Tier herbei."
    ]
  }
}
    selectable_items:
      field_id: "selected"
      add_label: "-- Zauber hinzufügen --"
      remove_label: "Entfernen"
    include_in_ap_when:
      logic: "or"
      rules:
        - { field: "Kopfzeile-character-race", operator: "equals", value: "Elf" }
        - { field: "Kopfzeile-character-profession", operator: "in", values: ["Magier", "Magiedilettant"] }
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
          - "Subtil (+2 Kategorien): Ursache bleibt unerkannt; Zwang wirkt wie ein eigener Entschluss. Bei Einfluss enthalten."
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
    a4_renderer: dropdown
    a4_state_path: "rites.deity"
    a4_option_label: "split_first_dash"
    empty_label: "Gottheit auswählen"
    items:
      - {id: praios, label: "Praios - Gott der Sonne, Zeit und Gerechtigkeit", basis: [MU, KL, CH]}
      - {id: rondra, label: "Rondra - Göttin des Kampfes und des Sturms", basis: [MU, KK, CH]}
      - {id: efferd, label: "Efferd - Gott des Meeres und der Reisen", basis: [MU, KO, CH]}
      - {id: travia, label: "Travia - Göttin des Herdes und der Gastfreundschaft", basis: [KL, IN, CH]}
      - {id: boron, label: "Boron - Gott des Todes und des Schweigens", basis: [MU, IN, CH]}
      - {id: hesinde, label: "Hesinde - Göttin der Weisheit und Magie", basis: [KL, IN, CH]}
      - {id: firun, label: "Firun - Gott der Jagd und des Winters", basis: [MU, KO, CH]}
      - {id: tsa, label: "Tsa - Göttin der Erneuerung und Wiedergeburt", basis: [KL, IN, CH]}
      - {id: phex, label: "Phex - Gott des Handels und der Diebe", basis: [MU, IN, CH]}
      - {id: peraine, label: "Peraine - Göttin der Landwirtschaft und Heilung", basis: [KL, IN, CH]}
      - {id: ingerimm, label: "Ingerimm - Gott des Feuers und der Handwerkskunst", basis: [MU, KK, CH]}
      - {id: rahja, label: "Rahja - Göttin der Liebe und des Rausches", basis: [IN, GE, CH]}

  - id: liturgie_katalog
    label: "Liturgienkatalog"
    calc_id: "level_cost"
    cost_per_increment: 50
    exclude_from_ap: true
    show_if:
      field: "gottheit"
      operator: "not_empty"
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
          operator: "not_empty"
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
          - {id: handwerk_segnen, label: "Handwerk segnen", level: 2}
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
          - {id: handwerk_segnen, label: "Handwerk segnen", level: 2}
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
          - {id: handwerk_segnen, label: "Handwerk segnen", level: 2}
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
          - {id: konsekreation, label: "Konsekration", level: 5}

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
          - {id: handwerk_segnen, label: "Handwerk segnen", level: 2}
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
          - {id: konsekreation, label: "Konsekration", level: 5}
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
          - {id: handwerk_segnen, label: "Handwerk segnen", level: 2}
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
          - {id: konsekreation, label: "Konsekration", level: 5}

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
          - {id: handwerk_segnen, label: "Handwerk segnen", level: 2}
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
          - {id: konsekreation, label: "Konsekration", level: 5}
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
          - {id: handwerk_segnen, label: "Handwerk segnen", level: 2}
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
          - {id: konsekreation, label: "Konsekration", level: 5}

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
          - {id: handwerk_segnen, label: "Handwerk segnen", level: 2}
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
          - {id: konsekreation, label: "Konsekration", level: 5}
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
          - {id: handwerk_segnen, label: "Handwerk segnen", level: 2}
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
          - {id: konsekreation, label: "Konsekration", level: 5}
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
          - {id: handwerk_segnen, label: "Handwerk segnen", level: 2}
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
          - {id: konsekreation, label: "Konsekration", level: 5}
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
          - {id: konsekreation, label: "Konsekration", level: 5}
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
          - {id: handwerk_segnen, label: "Handwerk segnen", level: 2}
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
          - {id: konsekreation, label: "Konsekration", level: 5}
          - {id: khablas_makelloser_leib, label: "Khablas makelloser Leib", level: 5}
          - {id: rahjas_sinnlichkeit, label: "Rahjas Sinnlichkeit", level: 6}

  - id: grundsegnungen
    label: "Primärsegnungen"
    a4_renderer: item_table
    a4_row_fields:
      label: { type: "text", value_from: "label" }
      level: { type: "text", value_from: "level" }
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
    a4_renderer: item_table
    a4_calculation:
      type: "state_basis_plus_value"
      state_field: "gottheit"
      basis_by_state: true
      roles: { base: "base", formula: "basis_formel", value: "value", total: "total" }
    a4_row_fields:
      label: { type: "text", value_from: "label" }
      base: { type: "computed", role: "base" }
      basis_formel: { type: "basis_formula", role: "formula" }
      value: { type: "number", state_path: "rites.knowledge", role: "value" }
      total: { type: "computed", role: "total" }
    calc_id: "base_plus_value"
    cost_per_increment: 5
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
      - {id: liturgiekenntnis, label: "Liturgiekenntnis", value: 0}

  - id: erlernte_liturgien
    label: "Erlernte Liturgien"
    a4_renderer: repeatable_table
    a4_calculation:
      type: "selected_level_cost"
      roles: { select: "name", level: "total" }
    a4_row_fields:
      name: { type: "select", state_path: "liturgy.{row}.id", option_source: "dependent_select", field_id: "name" }
      total: { type: "number", state_path: "liturgy.{row}.level", role: "level" }
    sheet_hint: "Liturgien der gewählten Gottheit eintragen."
    calc_id: "level_cost"
    cost_per_increment: 50
    include_in_ap_when:
      logic: "and"
      rules:
        - {field: "Kopfzeile-character-profession", operator: "equals", value: "Geweihter"}
        - {field: "gottheit", operator: "has_value"}
    repeatable_rows:
      enabled: true
      min_rows: 1
      default_rows: 6
      empty_label: "Zauber auswählen"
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
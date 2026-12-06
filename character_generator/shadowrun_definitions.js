var defText = `
# Shadowrun (vereinfachter Karma-Bogen)
# Machbarkeitstest: Das System kommt nur über Konfiguration hinzu.
# Annahmen: Attribute und Fertigkeiten kosten je Stufe "neue Stufe x 5" Karma (Dreieckszahl x 5),
# Vorteile kosten ihren Karmawert, Nachteile bringen ihren Karmawert ein.
globals:
  ap_label: "Karma"
  ap_total: 800
  formulas:
    value_only: { type: "value" }

    # Würfelpool einer Fertigkeit: verknüpftes Attribut + Stufe + Wundmodifikator
    sr_skill_pool:
      type: "selected_section_item_value_plus_terms"
      params:
        selected_field_id: "attr"
        source_section_id: "SrAttribute"
        terms:
          - { source: "own_value" }
          - &wund_koerper { source: "section_item_field", section_id: "SrZustand", item_id: "state", field_id: "koerper_schaden", coeff: -0.3333333333333333, round: "ceil" }
          - &wund_geist { source: "section_item_field", section_id: "SrZustand", item_id: "state", field_id: "geist_schaden", coeff: -0.3333333333333333, round: "ceil" }

    # Waffen: gewählte Kampffertigkeit + Geschicklichkeit + Wundmodifikator
    sr_weapon_pool:
      type: "selected_section_item_value_plus_terms"
      params:
        selected_field_id: "fertigkeit"
        source_section_id: "SrFertigkeiten"
        terms:
          - { source: "section_item_value", section_id: "SrAttribute", item_id: "GES" }
          - *wund_koerper
          - *wund_geist

    # Zustandsmonitore: 8 + Attribut / 2, aufgerundet
    sr_monitor_koerper:
      type: "sum_terms"
      params:
        round: "ceil"
        terms:
          - { source: "constant", value: 8 }
          - { source: "section_item_value", section_id: "SrAttribute", item_id: "KON", coeff: 0.5 }
    sr_monitor_geist:
      type: "sum_terms"
      params:
        round: "ceil"
        terms:
          - { source: "constant", value: 8 }
          - { source: "section_item_value", section_id: "SrAttribute", item_id: "WIL", coeff: 0.5 }

    # -1 je volle drei Kästchen Schaden, je Monitor getrennt
    sr_wundmodifikator:
      type: "sum_terms"
      params:
        terms: [*wund_koerper, *wund_geist]

    sr_initiative:
      type: "sum_terms"
      params:
        terms:
          - { source: "section_item_value", section_id: "SrAttribute", item_id: "REA" }
          - { source: "section_item_value", section_id: "SrAttribute", item_id: "INT" }
          - { source: "section_item_field", section_id: "SrWerte", item_id: "werte", field_id: "ini_bonus" }
    sr_verteidigungswert:
      type: "sum_terms"
      params:
        terms:
          - { source: "section_item_value", section_id: "SrAttribute", item_id: "KON" }
          - { source: "section_item_field", section_id: "SrPanzerung", item_id: "panzerung", field_id: "wert" }
          - { source: "section_item_field", section_id: "SrPanzerung", item_id: "zusatz", field_id: "wert" }
    sr_verteidigungsprobe:
      type: "sum_terms"
      params:
        terms:
          - { source: "section_item_value", section_id: "SrAttribute", item_id: "REA" }
          - { source: "section_item_value", section_id: "SrAttribute", item_id: "INT" }
          - *wund_koerper
          - *wund_geist
    sr_schadenswiderstand:
      type: "sum_terms"
      params:
        terms:
          - { source: "section_item_value", section_id: "SrAttribute", item_id: "KON" }
    sr_selbstbeherrschung:
      type: "sum_terms"
      params:
        terms:
          - { source: "section_item_value", section_id: "SrAttribute", item_id: "WIL" }
          - { source: "section_item_value", section_id: "SrAttribute", item_id: "CHA" }
    sr_menschenkenntnis:
      type: "sum_terms"
      params:
        terms:
          - { source: "section_item_value", section_id: "SrAttribute", item_id: "INT" }
          - { source: "section_item_value", section_id: "SrAttribute", item_id: "CHA" }
    sr_erinnerung:
      type: "sum_terms"
      params:
        terms:
          - { source: "section_item_value", section_id: "SrAttribute", item_id: "LOG" }
          - { source: "section_item_value", section_id: "SrAttribute", item_id: "INT" }

sections:
  - id: SrKopf
    label: "Runner"
    type: "header"
    items:
      - id: character
        label: ""
        fields:
          - { id: echter_name, type: "text", value: "" }
          - id: metatyp
            type: "select"
            value: ""
            empty_label: "-- Metatyp --"
            options: ["Mensch", "Elf", "Zwerg", "Ork", "Troll"]
          - id: typ
            type: "select"
            value: "Mundan"
            allow_empty: false
            options: ["Mundan", "Zauberer", "Adept", "Technomancer"]
          - { id: konzept, type: "text", value: "" }
          - { id: alter, type: "text", value: "" }
          - { id: spieler, type: "text", value: "" }

  - id: SrAttribute
    label: "Attribute"
    provides_attributes: true
    calc_id: "value_only"
    cost_per_increment: 5
    items:
      - { id: KON, label: "Konstitution", value: 1 }
      - { id: GES, label: "Geschicklichkeit", value: 1 }
      - { id: REA, label: "Reaktion", value: 1 }
      - { id: STR, label: "Stärke", value: 1 }
      - { id: WIL, label: "Willenskraft", value: 1 }
      - { id: LOG, label: "Logik", value: 1 }
      - { id: INT, label: "Intuition", value: 1 }
      - { id: CHA, label: "Charisma", value: 1 }
      - { id: EDG, label: "Edge", value: 1 }
      - id: MAG
        label: "Magie"
        value: 0
        show_if: { field: "SrKopf-character-typ", operator: "in", values: ["Zauberer", "Adept"] }
      - id: RES
        label: "Resonanz"
        value: 0
        show_if: { field: "SrKopf-character-typ", operator: "equals", value: "Technomancer" }

  - id: SrZustand
    label: "Zustand"
    calc_id: "value_only"
    exclude_from_ap: true
    items:
      - id: state
        label: ""
        fields:
          - { id: koerper_schaden, type: "number", value: 0 }
          - { id: geist_schaden, type: "number", value: 0 }
          - { id: essenz, type: "number", value: 6 }
          - { id: edge_aktuell, type: "number", value: 0 }

  - id: SrWerte
    label: "Abgeleitete Werte"
    calc_id: "value_only"
    exclude_from_ap: true
    items:
      - id: werte
        label: ""
        fields:
          - { id: ini_bonus, type: "number", value: 0 }
          - { id: ini_wuerfel, type: "number", value: 1 }

  - id: SrFertigkeiten
    label: "Fertigkeiten"
    calc_id: "value_only"
    cost_per_increment: 5
    items:
      - id: astral
        label: "Astral"
        value: 0
        show_if: &zauberer { field: "SrKopf-character-typ", operator: "equals", value: "Zauberer" }
        fields:
          - &attr { id: attr, type: "select", value: "INT", allow_empty: false, options: ["KON", "GES", "REA", "STR", "WIL", "LOG", "INT", "CHA", "MAG", "RES"] }
          - &spez { id: spez, type: "text", value: "" }
      - { id: athletik, label: "Athletik", value: 0, fields: [{ <<: *attr, value: "GES" }, *spez] }
      - { id: beschwoeren, label: "Beschwören", value: 0, show_if: *zauberer, fields: [{ <<: *attr, value: "MAG" }, *spez] }
      - { id: biotech, label: "Biotech", value: 0, fields: [{ <<: *attr, value: "LOG" }, *spez] }
      - { id: cracken, label: "Cracken", value: 0, fields: [{ <<: *attr, value: "LOG" }, *spez] }
      - { id: einfluss, label: "Einfluss", value: 0, fields: [{ <<: *attr, value: "CHA" }, *spez] }
      - { id: elektronik, label: "Elektronik", value: 0, fields: [{ <<: *attr, value: "LOG" }, *spez] }
      - { id: exotische_waffen, label: "Exotische Waffen", value: 0, fields: [{ <<: *attr, value: "GES" }, *spez] }
      - { id: feuerwaffen, label: "Feuerwaffen", value: 0, fields: [{ <<: *attr, value: "GES" }, *spez] }
      - { id: heimlichkeit, label: "Heimlichkeit", value: 0, fields: [{ <<: *attr, value: "GES" }, *spez] }
      - { id: hexerei, label: "Hexerei", value: 0, show_if: *zauberer, fields: [{ <<: *attr, value: "MAG" }, *spez] }
      - { id: mechanik, label: "Mechanik", value: 0, fields: [{ <<: *attr, value: "LOG" }, *spez] }
      - { id: nahkampf, label: "Nahkampf", value: 0, fields: [{ <<: *attr, value: "GES" }, *spez] }
      - { id: natur, label: "Natur", value: 0, fields: [{ <<: *attr, value: "INT" }, *spez] }
      - { id: steuern, label: "Steuern", value: 0, fields: [{ <<: *attr, value: "REA" }, *spez] }
      - id: tasken
        label: "Tasken"
        value: 0
        show_if: { field: "SrKopf-character-typ", operator: "equals", value: "Technomancer" }
        fields: [{ <<: *attr, value: "RES" }, *spez]
      - { id: taeuschen, label: "Täuschen", value: 0, fields: [{ <<: *attr, value: "CHA" }, *spez] }
      - { id: verzaubern, label: "Verzaubern", value: 0, show_if: *zauberer, fields: [{ <<: *attr, value: "MAG" }, *spez] }
      - { id: wahrnehmung, label: "Wahrnehmung", value: 0, fields: [{ <<: *attr, value: "INT" }, *spez] }

  - id: SrWissen
    label: "Wissen und Sprachen"
    calc_id: "value_only"
    exclude_from_ap: true
    repeatable_rows: { enabled: true, min_rows: 4, template_item_id: "wissen_01", add_label: "+ Eintrag", remove_label: "Entfernen" }
    items:
      - id: wissen_01
        label: ""
        fields:
          - { id: art, type: "select", value: "", empty_label: "-", options: ["Wissen", "Sprache"] }
          - { id: stufe, type: "text", value: "" }

  - id: SrVorteile
    label: "Vorteile"
    calc_id: "level_cost"
    cost_per_increment: 1
    repeatable_rows: { enabled: true, min_rows: 3, template_item_id: "vorteil_01", add_label: "+ Vorteil", remove_label: "Entfernen" }
    items:
      - { id: vorteil_01, label: "", value: 0, fields: [{ id: notiz, type: "text", value: "" }] }

  - id: SrNachteile
    label: "Nachteile"
    calc_id: "level_cost"
    cost_per_increment: -1
    repeatable_rows: { enabled: true, min_rows: 3, template_item_id: "nachteil_01", add_label: "+ Nachteil", remove_label: "Entfernen" }
    items:
      - { id: nachteil_01, label: "", value: 0, fields: [{ id: notiz, type: "text", value: "" }] }

  - id: SrWaffen
    label: "Waffen"
    calc_id: "value_only"
    exclude_from_ap: true
    repeatable_rows: { enabled: true, min_rows: 3, template_item_id: "waffe_01", add_label: "+ Waffe", remove_label: "Entfernen" }
    items:
      - id: waffe_01
        label: ""
        fields:
          - id: fertigkeit
            type: "select"
            value: ""
            empty_label: "-"
            rerender_on_change: true
            options:
              - { id: nahkampf, label: "Nahkampf" }
              - { id: feuerwaffen, label: "Feuerwaffen" }
              - { id: exotische_waffen, label: "Exotische Waffen" }
              - { id: athletik, label: "Athletik (Wurf)" }
          - { id: schaden, type: "text", value: "" }
          - { id: angriffswerte, type: "text", value: "" }
          - { id: modi, type: "text", value: "" }
          - { id: munition, type: "text", value: "" }

  - id: SrPanzerung
    label: "Panzerung"
    calc_id: "value_only"
    exclude_from_ap: true
    items:
      - { id: panzerung, label: "Panzerung", fields: [{ id: name, type: "text", value: "" }, { id: wert, type: "number", value: 0 }] }
      - { id: zusatz, label: "Helm / Schild", fields: [{ id: name, type: "text", value: "" }, { id: wert, type: "number", value: 0 }] }

  - id: SrZauber
    label: "Zauber"
    calc_id: "level_cost"
    cost_per_increment: 1
    include_in_ap_when: { field: "SrKopf-character-typ", operator: "equals", value: "Zauberer" }
    repeatable_rows: { enabled: true, min_rows: 6, template_item_id: "zauber_01", add_label: "+ Zauber", remove_label: "Entfernen" }
    items:
      - id: zauber_01
        label: ""
        value: 0
        fields:
          - { id: kategorie, type: "select", value: "", empty_label: "-", options: ["Kampf", "Wahrnehmung", "Heilung", "Illusion", "Manipulation"] }
          - { id: art, type: "select", value: "", empty_label: "-", options: ["Physisch", "Mana"] }
          - { id: reichweite, type: "text", value: "" }
          - { id: dauer, type: "text", value: "" }
          - { id: entzug, type: "text", value: "" }

  - id: SrAdeptenkraefte
    label: "Adeptenkräfte"
    calc_id: "value_only"
    exclude_from_ap: true
    repeatable_rows: { enabled: true, min_rows: 6, template_item_id: "kraft_01", add_label: "+ Kraft", remove_label: "Entfernen" }
    items:
      - { id: kraft_01, label: "", fields: [{ id: stufe, type: "number", value: 0 }, { id: kp, type: "text", value: "" }, { id: notiz, type: "text", value: "" }] }

  - id: SrKomplexeFormen
    label: "Komplexe Formen"
    calc_id: "level_cost"
    cost_per_increment: 1
    include_in_ap_when: { field: "SrKopf-character-typ", operator: "equals", value: "Technomancer" }
    repeatable_rows: { enabled: true, min_rows: 6, template_item_id: "form_01", add_label: "+ Form", remove_label: "Entfernen" }
    items:
      - { id: form_01, label: "", value: 0, fields: [{ id: dauer, type: "text", value: "" }, { id: schwund, type: "text", value: "" }] }

  - id: SrBodytech
    label: "Cyberware und Bioware"
    calc_id: "value_only"
    exclude_from_ap: true
    repeatable_rows: { enabled: true, min_rows: 4, template_item_id: "ware_01", add_label: "+ Implantat", remove_label: "Entfernen" }
    items:
      - { id: ware_01, label: "", fields: [{ id: stufe, type: "text", value: "" }, { id: essenz, type: "text", value: "" }, { id: notiz, type: "text", value: "" }] }

  - id: SrAusruestung
    label: "Ausrüstung"
    calc_id: "value_only"
    exclude_from_ap: true
    repeatable_rows: { enabled: true, min_rows: 6, template_item_id: "gegenstand_01", add_label: "+ Gegenstand", remove_label: "Entfernen" }
    items:
      - { id: gegenstand_01, label: "", fields: [{ id: stufe, type: "text", value: "" }, { id: notiz, type: "text", value: "" }] }

  - id: SrKontakte
    label: "Kontakte"
    calc_id: "value_only"
    exclude_from_ap: true
    repeatable_rows: { enabled: true, min_rows: 4, template_item_id: "kontakt_01", add_label: "+ Kontakt", remove_label: "Entfernen" }
    items:
      - { id: kontakt_01, label: "", fields: [{ id: rolle, type: "text", value: "" }, { id: einfluss, type: "number", value: 0 }, { id: loyalitaet, type: "number", value: 0 }] }

  - id: SrIdentitaet
    label: "SINs, Lizenzen und Lebensstil"
    calc_id: "value_only"
    exclude_from_ap: true
    repeatable_rows: { enabled: true, min_rows: 3, template_item_id: "sin_01", add_label: "+ Eintrag", remove_label: "Entfernen" }
    items:
      - { id: sin_01, label: "", fields: [{ id: stufe, type: "text", value: "" }, { id: notiz, type: "text", value: "" }] }

  - id: SrNotizen
    label: "Notizen"
    calc_id: "value_only"
    exclude_from_ap: true
    repeatable_rows: { enabled: true, min_rows: 4, template_item_id: "notiz_01", add_label: "+ Notiz", remove_label: "Entfernen" }
    items:
      - { id: notiz_01, label: "" }
`;

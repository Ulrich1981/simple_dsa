var layText = `
Seiten:
  - id: runner
    titel: "Shadowrun – Charakterbogen"
    grid:
      columns_percent: [25, 25, 25, 25]
      row_height: "auto"
      gap: "10px 10px"
    page_break_before: auto
    page_break_after: auto
    druck_header_footer: false

    bereiche:
      - ref: SrKopf
        titel_anzeigen: true
        grid_span: { col_start: 1, col_span: 4 }
        spalten: 1
        kompakt: true
        tabelle:
          columns:
            - { key: "label", type: "input.text", header: "Straßenname" }
            - { key: "echter_name", type: "input.text", header: "Echter Name" }
            - { key: "metatyp", type: "input.select", header: "Metatyp" }
            - { key: "typ", type: "input.select", header: "Typ" }
            - { key: "konzept", type: "input.text", header: "Konzept", col_width: "minmax(0, 2fr)" }
            - { key: "alter", type: "input.text", header: "Alter", input_width: "4ch" }
            - { key: "spieler", type: "input.text", header: "Spieler" }

      - ref: SrAttribute
        titel_anzeigen: true
        hinweis: "Kosten: neue Stufe × 5 Karma."
        grid_span: { col_start: 1, col_span: 1, row_span: 2 }
        spalten: 1
        kompakt: true
        tabelle:
          columns:
            - { key: "label", type: "label", header: "Attribut" }
            - { key: "id", type: "label", header: "Kürzel", col_width: "max-content" }
            - { key: "value", type: "input.number_text", header: "Stufe", input_width: "3ch" }

      - ref: SrZustand
        titel_anzeigen: true
        hinweis: "Monitor = 8 + KON/2 (körperlich) bzw. 8 + WIL/2 (geistig), aufgerundet. Schaden in Kästchen; je volle drei Kästchen eines Monitors −1 auf alle Proben."
        grid_span: { col_start: 2, col_span: 3 }
        spalten: 1
        kompakt: true
        tabelle:
          columns:
            - { key: "monitor_k", type: "computed", header: "Körper max.", formula_id: "sr_monitor_koerper" }
            - { key: "koerper_schaden", type: "input.number_text", header: "Schaden", input_width: "3ch" }
            - { key: "monitor_g", type: "computed", header: "Geist max.", formula_id: "sr_monitor_geist" }
            - { key: "geist_schaden", type: "input.number_text", header: "Schaden", input_width: "3ch" }
            - { key: "wundmod", type: "computed", header: "Wundmod.", formula_id: "sr_wundmodifikator" }
            - { key: "essenz", type: "input.number_text", header: "Essenz", input_width: "4ch" }
            - { key: "edge_aktuell", type: "input.number_text", header: "Edge aktuell", input_width: "3ch" }

      - ref: SrWerte
        titel_anzeigen: true
        hinweis: "Initiative = REA + INT + Bonus, dazu so viele W6 wie Initiativewürfel. Verteidigungswert = KON + Panzerung; Verteidigung = REA + INT; Widerstand = KON; Selbstbeherrschung = WIL + CHA; Menschenkenntnis = INT + CHA; Erinnerung = LOG + INT."
        grid_span: { col_start: 2, col_span: 3 }
        spalten: 1
        kompakt: true
        tabelle:
          columns:
            - { key: "initiative", type: "computed", header: "Initiative", formula_id: "sr_initiative" }
            - { key: "ini_wuerfel", type: "input.number_text", header: "Ini-W6", input_width: "3ch" }
            - { key: "ini_bonus", type: "input.number_text", header: "Ini-Bonus", input_width: "3ch" }
            - { key: "verteidigungswert", type: "computed", header: "Vert.-Wert", formula_id: "sr_verteidigungswert" }
            - { key: "verteidigung", type: "computed", header: "Verteidigung", formula_id: "sr_verteidigungsprobe" }
            - { key: "widerstand", type: "computed", header: "Widerstand", formula_id: "sr_schadenswiderstand" }
            - { key: "selbstbeherrschung", type: "computed", header: "Selbstbeh.", formula_id: "sr_selbstbeherrschung" }
            - { key: "menschenkenntnis", type: "computed", header: "Menschenk.", formula_id: "sr_menschenkenntnis" }
            - { key: "erinnerung", type: "computed", header: "Erinnerung", formula_id: "sr_erinnerung" }

      - ref: SrFertigkeiten
        titel_anzeigen: true
        hinweis: "Pool = Attribut + Stufe + Wundmodifikator. Kosten: neue Stufe × 5 Karma."
        grid_span: { col_start: 1, col_span: 4 }
        spalten: 2
        kompakt: true
        tabelle:
          columns:
            - { key: "label", type: "label", header: "Fertigkeit" }
            - { key: "attr", type: "input.select", header: "Attr.", col_width: "max-content" }
            - { key: "value", type: "input.number_text", header: "Stufe", input_width: "3ch" }
            - { key: "spez", type: "input.text", header: "Spezialisierung" }
            - { key: "pool", type: "computed", header: "Pool", formula_id: "sr_skill_pool", col_width: "max-content" }

      - ref: SrVorteile
        titel_anzeigen: true
        hinweis: "Karma: Kosten des Vorteils."
        grid_span: { col_start: 1, col_span: 2 }
        spalten: 1
        kompakt: true
        tabelle:
          columns:
            - { key: "label", type: "input.text", header: "Vorteil" }
            - { key: "value", type: "input.number_text", header: "Karma", input_width: "3ch" }
            - { key: "notiz", type: "input.text", header: "Notiz" }

      - ref: SrNachteile
        titel_anzeigen: true
        hinweis: "Karma: Bonus des Nachteils; er wird gutgeschrieben."
        grid_span: { col_start: 3, col_span: 2 }
        spalten: 1
        kompakt: true
        tabelle:
          columns:
            - { key: "label", type: "input.text", header: "Nachteil" }
            - { key: "value", type: "input.number_text", header: "Karma", input_width: "3ch" }
            - { key: "notiz", type: "input.text", header: "Notiz" }

      - ref: SrWaffen
        titel_anzeigen: true
        hinweis: "Pool = Fertigkeit + Geschicklichkeit + Wundmodifikator."
        grid_span: { col_start: 1, col_span: 4 }
        spalten: 1
        kompakt: true
        tabelle:
          columns:
            - { key: "label", type: "input.text", header: "Waffe" }
            - { key: "fertigkeit", type: "input.select", header: "Fertigkeit" }
            - { key: "schaden", type: "input.text", header: "Schaden", input_width: "5ch" }
            - { key: "angriffswerte", type: "input.text", header: "Angriffswerte" }
            - { key: "modi", type: "input.text", header: "Modi", input_width: "6ch" }
            - { key: "munition", type: "input.text", header: "Munition", input_width: "6ch" }
            - { key: "pool", type: "computed", header: "Pool", formula_id: "sr_weapon_pool", col_width: "max-content", show_if: { field: fertigkeit, operator: has_value } }

      - ref: SrPanzerung
        titel_anzeigen: true
        grid_span: { col_start: 1, col_span: 2 }
        spalten: 1
        kompakt: true
        tabelle:
          columns:
            - { key: "label", type: "label", header: "Teil" }
            - { key: "name", type: "input.text", header: "Bezeichnung" }
            - { key: "wert", type: "input.number_text", header: "Wert", input_width: "3ch" }

      - ref: SrWissen
        titel_anzeigen: true
        grid_span: { col_start: 3, col_span: 2 }
        spalten: 1
        kompakt: true
        tabelle:
          columns:
            - { key: "label", type: "input.text", header: "Wissen / Sprache" }
            - { key: "art", type: "input.select", header: "Art" }
            - { key: "stufe", type: "input.text", header: "Stufe", input_width: "3ch" }

  - id: erwacht
    titel: "Magie und Resonanz"
    grid:
      columns_percent: [25, 25, 25, 25]
      row_height: "auto"
      gap: "10px 10px"
    page_break_before: always
    page_break_after: auto
    druck_header_footer: false
    visibility:
      rules:
        - { field: "SrKopf-character-typ", operator: "in", values: ["Zauberer", "Adept", "Technomancer"] }
    bereiche:
      - ref: SrZauber
        titel_anzeigen: true
        hinweis: "Karma: Kosten des Zaubers."
        visibility:
          rules:
            - { field: "SrKopf-character-typ", operator: "equals", value: "Zauberer" }
        grid_span: { col_start: 1, col_span: 4 }
        spalten: 1
        kompakt: true
        tabelle:
          columns:
            - { key: "label", type: "input.text", header: "Zauber" }
            - { key: "kategorie", type: "input.select", header: "Kategorie", col_width: "minmax(0, 0.8fr)" }
            - { key: "art", type: "input.select", header: "Art", col_width: "minmax(0, 0.6fr)" }
            - { key: "reichweite", type: "input.text", header: "Reichweite", col_width: "minmax(0, 0.7fr)" }
            - { key: "dauer", type: "input.text", header: "Dauer", col_width: "minmax(0, 0.9fr)" }
            - { key: "entzug", type: "input.text", header: "Entzug", col_width: "minmax(0, 0.4fr)" }
            - { key: "value", type: "input.number_text", header: "Karma", input_width: "3ch" }

      - ref: SrAdeptenkraefte
        titel_anzeigen: true
        hinweis: "Kraftpunkte insgesamt = Magie."
        visibility:
          rules:
            - { field: "SrKopf-character-typ", operator: "equals", value: "Adept" }
        grid_span: { col_start: 1, col_span: 4 }
        spalten: 1
        kompakt: true
        tabelle:
          columns:
            - { key: "label", type: "input.text", header: "Kraft" }
            - { key: "stufe", type: "input.number_text", header: "Stufe", input_width: "3ch" }
            - { key: "kp", type: "input.text", header: "KP", input_width: "4ch" }
            - { key: "notiz", type: "input.text", header: "Wirkung" }

      - ref: SrKomplexeFormen
        titel_anzeigen: true
        hinweis: "Karma: Kosten der Form."
        visibility:
          rules:
            - { field: "SrKopf-character-typ", operator: "equals", value: "Technomancer" }
        grid_span: { col_start: 1, col_span: 4 }
        spalten: 1
        kompakt: true
        tabelle:
          columns:
            - { key: "label", type: "input.text", header: "Komplexe Form" }
            - { key: "dauer", type: "input.text", header: "Dauer", input_width: "6ch" }
            - { key: "schwund", type: "input.text", header: "Schwund", input_width: "4ch" }
            - { key: "value", type: "input.number_text", header: "Karma", input_width: "3ch" }

  - id: ausruestung
    titel: "Ausrüstung und Kontakte"
    grid:
      columns_percent: [25, 25, 25, 25]
      row_height: "auto"
      gap: "10px 10px"
    page_break_before: always
    page_break_after: auto
    druck_header_footer: false
    bereiche:
      - ref: SrBodytech
        titel_anzeigen: true
        hinweis: "Essenzkosten von 6 abziehen und oben bei Essenz eintragen."
        grid_span: { col_start: 1, col_span: 4 }
        spalten: 1
        kompakt: true
        tabelle:
          columns:
            - { key: "label", type: "input.text", header: "Implantat" }
            - { key: "stufe", type: "input.text", header: "Stufe", input_width: "4ch" }
            - { key: "essenz", type: "input.text", header: "Essenz", input_width: "5ch" }
            - { key: "notiz", type: "input.text", header: "Wirkung" }

      - ref: SrAusruestung
        titel_anzeigen: true
        grid_span: { col_start: 1, col_span: 4 }
        spalten: 2
        leerzeilen: 4
        kompakt: true
        tabelle:
          columns:
            - { key: "label", type: "input.text", header: "Gegenstand" }
            - { key: "stufe", type: "input.text", header: "Stufe", input_width: "4ch" }
            - { key: "notiz", type: "input.text", header: "Notiz" }

      - ref: SrKontakte
        titel_anzeigen: true
        grid_span: { col_start: 1, col_span: 2 }
        spalten: 1
        kompakt: true
        tabelle:
          columns:
            - { key: "label", type: "input.text", header: "Kontakt" }
            - { key: "rolle", type: "input.text", header: "Rolle" }
            - { key: "einfluss", type: "input.number_text", header: "Einfl.", input_width: "3ch" }
            - { key: "loyalitaet", type: "input.number_text", header: "Loy.", input_width: "3ch" }

      - ref: SrIdentitaet
        titel_anzeigen: true
        grid_span: { col_start: 3, col_span: 2 }
        spalten: 1
        kompakt: true
        tabelle:
          columns:
            - { key: "label", type: "input.text", header: "SIN / Lizenz / Lebensstil" }
            - { key: "stufe", type: "input.text", header: "Stufe", input_width: "4ch" }
            - { key: "notiz", type: "input.text", header: "Notiz" }

      - ref: SrNotizen
        titel_anzeigen: true
        grid_span: { col_start: 1, col_span: 4 }
        spalten: 2
        leerzeilen: 4
        kompakt: true
        tabelle:
          columns:
            - { key: "label", type: "input.text", header: "Notizen" }

Einstellungen:
  typography:
    base_font_size: "8pt"
    line_height: 1.25
    table_header_font_size: "7.5pt"
    heading_font_size: "9.5pt"
    title_font_size: "11pt"
  spacing:
    gap_between_cards: "6px"
    card_padding: "6px"
    gap_2col_top: "6px"
    section_margin_bottom: "6px"
  input:
    width_num: "2.5rem"
    width_ap: "4.5rem"
    placeholder_default: "0"
    spinner: false
    max_digits_default: 2
  theme:
    accent: "#0e6b6b"
    wash: "#e6f2f1"
    line: "#bcd5d3"
    heading_font: "'Avenir Next Condensed', 'Arial Narrow', 'Helvetica Neue', Arial, sans-serif"
  print:
    page_size: "A4 portrait"
    content_width: "194mm"
    margins: "8mm"
    hide_toolbar: true
    header_footer: false
    compact: true
    cards_break_inside: "auto"
`;

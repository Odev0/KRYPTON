--[[
  ------------------------------------------------------------------------------------------------
    Next Report - Modern Report System
  ------------------------------------------------------------------------------------------------
  _   _ ________   _________ _____ ____  _____  ______ 
 | \ | |  ____\ \ / /__   __/ ____/ __ \|  __ \|  ____|
 |  \| | |__   \ V /   | | | |   | |  | | |__) | |__   
 | . ` |  __|   > <    | | | |   | |  | |  _  /|  __|  
 | |\  | |____ / . \   | | | |___| |__| | | \ \| |____ 
 |_| \_|______/_/ \_\  |_|  \_____\____/|_|  \_\______|                                                       
                                                       
  ------------------------------------------------------------------------------------------------
    Created for Nextcore Studio by Junnho
  ------------------------------------------------------------------------------------------------
    
    Author: Nextcore Studio
    Copyright © 2026 Junnho. All rights reserved.
    Copyright © 2026 Nextcore Studio. All rights reserved.
    License: EULA (see LICENSE file)

    Website: https://www.nextcorestudio.com/    
    Documentation: https://www.nextcorestudio.com/docs/next-report/
    Script Page: https://www.nextcorestudio.com/scripts/next-report/

--------------------------------------------------------------------------------------------------
]]

NextReport.Locales['de'] = {
    common = {
        load_more = 'Mehr laden',
        loading = 'Wird geladen...',
        load_older_messages = 'Ältere Nachrichten laden',
        gif_title = 'GIF',
        gif_search = 'Suchen',
        gif_clear = 'Löschen',
        gif_popular = 'Beliebt',
        gif_categories = 'Kategorien',
        gif_close = 'Schließen',
        gif_type_gif = 'GIF',
        gif_type_sticker = 'Sticker',
        gif_send = 'Senden',
        gif_loading = 'Wird geladen...',
        gif_loading_more = 'Wird geladen...',
        gif_load_more = 'Mehr laden',
        gif_no_results = 'Keine Ergebnisse',
        gif_error = 'GIFs sind nicht verfügbar.',
        gif_powered = 'Bereitgestellt von Klipy',
        confirmation = 'Bestätigung',
        confirm = 'Bestätigen',
        cancel = 'Abbrechen',
        app_title_next = 'NEXT',
        app_title_report = 'REPORT',
        subtitle_management = 'Ticket-Moderation',
        subtitle_user = 'Ticket-Support',
        command_hint_user = '/report',
        command_hint_admin = '/reports',
        command_hint = '/report',
        close_btn = '✖',
        close = 'Schließen',
        minimize = 'Minimieren',
        restore = 'Wiederherstellen',
        send_attachment = 'Anhang senden',
        remove_attachment = 'Anhang entfernen',
        take_screenshot = 'Screenshot aufnehmen',
        record_voice = 'Sprachnachricht aufnehmen',
        tickets_title = 'TICKETS',
        search_placeholder = 'Suchen...',
        no_tickets = 'Du hast keine aktiven Tickets.',
        no_messages = 'Noch keine Nachrichten.',
        alt_mode_hint = 'Alt-Modus aktiviert: Drücke die Alt-Taste, um den Modus zu verlassen.',
        
        select_ticket_to_view = 'Wähle ein Ticket, um die Unterhaltung zu sehen',
        type_message_placeholder = 'Nachricht eingeben...',
        
        today = "Heute",
        yesterday = "Gestern",
        me = "Ich",
        staff = "Team",
        support = "Support",
        placeholder_claim_to_reply = "Ticket übernehmen, um zu antworten.",
        
        toast_success = 'Erfolg',
        toast_error = 'Fehler',
        toast_info = 'Info',
        
        confirm_reset = 'Standardregeln zurücksetzen?',
        modal_attention = 'ACHTUNG',
        modal_btn_understood = 'VERSTANDEN',
    },

    status = {
        open = 'OFFEN',
        inprogress = 'IN BEARBEITUNG',
        closed = 'GESCHLOSSEN',
    },

    report = {
        attachment_too_large_discord_limit = 'Das Bild ist für Discord zu groß (maximal 5 MB).',
        attachment_processing_failed = 'Das Bild konnte nicht vorbereitet werden.',
        upload_timeout = 'Der Bild-Upload ist abgelaufen. Bitte versuche es erneut.',
        upload_webhook_missing = 'Der Discord-Webhook ist auf dem Server nicht konfiguriert.',
        upload_webhook_invalid = 'Der Discord-Webhook ist ungültig oder wurde abgelehnt.',
        upload_rate_limited = 'Discord begrenzt Uploads vorübergehend. Bitte versuche es in einigen Sekunden erneut.',
        upload_transport_failed = 'Die Bildübertragung ist fehlgeschlagen. Bitte versuche es erneut.',
        unsupported_attachment_type = 'Nur Bilddateien sind erlaubt.',
        capture_only = 'Nur mit Capture aufgenommene Screenshots sind erlaubt.',
        ticket_closed = 'Dieses Ticket ist geschlossen.',
        not_claimed = 'Übernimm das Ticket, um zu antworten.',
        not_allowed = 'Du darfst auf dieses Ticket nicht antworten.',
        cooldown = 'Bitte warte einen Moment, bevor du eine weitere Nachricht sendest.',
        database_error = 'Die Nachricht konnte nicht gespeichert werden.',
        voice_unavailable = 'Sprachnachrichten sind nicht verfügbar.',
        invalid_voice = 'Ungültige oder zu große Sprachnachricht.',
        timeout = 'Der Server hat den Nachrichtenversand nicht bestätigt.',
        load_failed = 'Die Unterhaltung konnte nicht geladen werden.',
        tab_create = 'ERSTELLEN',
        tab_my_tickets = 'MEINE TICKETS',
        
        create_btn_start = 'TICKET ÖFFNEN',
        
        create_card_title = 'NEUES SUPPORT-TICKET',
        create_desc = 'Fülle das Formular unten aus, um deinen Report einzureichen. Unser Team wird ihn prüfen und sich so schnell wie möglich bei dir melden.',
        
        form_subject = 'Was ist passiert:',
        report_subject = 'Betreff: %s',
        form_subject_placeholder = 'Bug, Frage, Spieler melden...',
        form_description = 'Bitte gib etwas mehr Details an:',
        form_description_placeholder = 'Erkläre die Details hier...',
        
        btn_submit = 'ABSENDEN',
        btn_sending = 'Senden...',
        btn_sent = 'Gesendet!',
        btn_error = 'Fehler',
        
        guidelines_title = 'REGELN',
        guidelines_desc = 'Bitte folge diesen Schritten vor dem Senden.',
        
        guide_1_title = 'ZUERST PRÜFEN',
        guide_1_desc = 'Stelle sicher, dass dein Problem nicht schon in FAQ/Discord gelöst ist.',
        guide_2_title = 'BEWEIS ERFORDERLICH',
        guide_2_desc = 'Für Spielermeldungen brauchst du Video/Bild-Beweise.',
        guide_3_title = 'WARTEZEIT',
        guide_3_desc = 'Das Team arbeitet freiwillig. Bitte habe Geduld.',
        guide_4_title = 'SEI RESPEKTVOLL',
        guide_4_desc = 'Beleidigungen oder Spam führen zum Ausschluss.',
        guide_5_title = 'DETAILS ANGEBEN',
        guide_5_desc = 'IDs, Zeiten und Orte helfen uns, schneller zu sein.',
        
        commands_title = 'BEFEHLE',
        
        error_subject_length = 'Betreff muss mindestens 3 Zeichen haben',
        error_message_length = 'Nachricht muss mindestens 5 Zeichen haben',
        error_file_size_title = 'Medien zu groß',
        error_file_size_msg = 'Deine Datei überschreitet das 5-MB-Limit.\nBitte wähle eine kleinere Datei.',
        attachment_error = 'Datei zu groß (max. 5 MB)',
        screenshot_error = 'Aufnahme nicht verfügbar',
        screenshot_success = 'Screenshot hinzugefügt',
        error_send_failed = 'Fehler beim Senden des Tickets',
        message_not_sent = 'Nachricht nicht gesendet',
        error_upload_failed = 'Bild konnte nicht hochgeladen werden.',
        
        status_read = 'Deine Nachricht wurde vom Support gelesen.',
        status_sent = 'Deine Nachricht wurde gesendet, bitte warte auf Antwort.',
        
        privacy_disclaimer = 'Gib niemals Informationen oder Bilder preis, die dein Privatleben betreffen.',
        
        btn_screenshot = 'Aufnahme',
        remove_screenshot = 'Aufnahme entfernen',
        btn_choose_file = 'Datei wählen',
        no_file_chosen = 'Keine Datei ausgewählt',
    },

    reports = {
        staff_mode_usage = 'Verwendung: /staffmode on|off',
        extended_staff_mode_requires = 'Der Staff-Modus erfordert Next Report Extended.',
        reaction_requires_extended = 'Nachrichtenreaktionen erfordern Next Report Extended.',
        reaction_claim_required = 'Du musst das Ticket übernehmen, um zu reagieren.',
        voice_unavailable = 'Sprachnachrichten sind nicht verfügbar.',
        invalid_voice = 'Ungültige Sprachnachricht.',
        create_ticket_failed = 'Ticket konnte nicht erstellt werden.',
        ticket_created = 'Ticket #%s erfolgreich erstellt.',
        extended_save_unavailable = 'Next Report Extended ist nicht verfügbar.',
        extended_save_failed = 'Extended-Einstellungen konnten nicht gespeichert werden.',
        extended_save_reaction_conversion_failed = 'Vorhandene Reaktionen konnten nicht in den ausgewählten Stil umgewandelt werden.',
        extended_save_success = 'Next Report Extended-Einstellungen gespeichert.',
        rules_config_too_large = 'Fehler: Die Regelkonfiguration ist zu groß.',
        no_coordinates_saved = 'Für dieses Ticket sind keine Koordinaten gespeichert.',
        confirm_delete_conversation = 'Diese Unterhaltung wirklich löschen? Diese Aktion kann nicht rückgängig gemacht werden.',
        confirm_kick_player = 'Diesen Spieler wirklich aus der Sitzung werfen?',
        tab_all_tickets = 'ALLE TICKETS',
        tab_staff_chat = 'STAFF-CHAT',
        tab_settings = 'EINSTELLUNGEN',
        
        settings_language = 'SPRACHE',
        settings_language_desc = 'Interface-Sprache.',
        
        webhook_label = 'DISCORD WEBHOOK',
        webhook_desc = 'Füge unten den Link deines Discord-Webhooks ein, um Screenshots aus Reports zu speichern. Ohne diesen Link funktioniert das Senden von Screenshots nicht.',
        webhook_placeholder = 'https://discord.com/api/webhooks/...',
        webhook_btn_show = 'Webhook anzeigen',
        webhook_btn_hide = 'Webhook ausblenden',
        webhook_btn_save = 'SPEICHERN',
        webhook_btn_clear = 'LEEREN',
        webhook_invalid = 'Ungültige Discord-Webhook-URL.',
        webhook_saved = 'Discord-Webhook gespeichert.',
        webhook_cleared = 'Discord-Webhook geleert.',
        webhook_save_failed = 'Discord-Webhook kann gerade nicht gespeichert werden.',
        webhook_saving = 'SPEICHERN...',
        admin_groups_label = 'ADMIN-GRUPPEN',
        admin_groups_desc = 'Gruppen mit Zugriff auf das Moderationsmenü (durch Kommas getrennt). Gewährt keinen Zugriff auf Admin- / Extended-Optionen.',
        admin_groups_placeholder = 'admin, god, support',
        admin_groups_invalid = 'Ein oder mehrere Gruppennamen sind ungültig.',
        admin_groups_save_failed = 'Admin-Gruppen können gerade nicht gespeichert werden.',
        settings_keybinds_mode_label = 'MENÜ-KURZBEFEHLSMODUS',
        settings_keybinds_mode_desc = 'Öffnet die Menüs über anpassbare Tastenkürzel im Pausenmenü. Standard: F9 für /report, F10 für /reports.',
        settings_keybinds_allow_commands_label = 'BEFEHLE WEITER ERLAUBEN',
        settings_keybinds_allow_commands_desc = 'Lässt /report und /reports zusätzlich zu den Tasten verfügbar.',
        settings_show_hud = 'HUD ANZEIGEN',
        settings_show_hud_desc = 'Ticket-Statistiken anzeigen.',
        
        settings_hud_theme = 'HUD THEMA',
        settings_hud_theme_desc = 'Visuellen Stil wählen.',
        theme_modern = 'Modern',
        theme_heritage = 'Klassisch',
        
        settings_hud_pos = 'POSITION',
        settings_hud_pos_desc = 'Position verschieben/zurücksetzen.',
        btn_move_hud = 'HUD VERSCHIEBEN',
        btn_save_hud_position = 'POSITION SPEICHERN',
        btn_reset_hud = 'ZURÜCKSETZEN',
        
        action_cat_teleport = 'Teleportation',
        action_cat_players = 'Spieler',
        action_cat_moderation = 'Moderation',
        
        action_claim = 'Beanspruchen',
        action_join = 'Beitreten',
        action_unclaim = 'Verlassen',
        action_close = 'Schließen',
        action_reopen = 'Wiedereröffnen',
        action_delete = 'Löschen',
        
        action_goto = 'Gehe zu',
        action_bring = 'Herholen',
        action_goto_creation = 'Ticketposition',
        
        action_revive = 'Wiederbeleben',
        action_heal = 'Heilen',
        action_freeze = 'Einfrieren',
        action_unfreeze = 'Auftauen',
        
        action_kick = 'Kicken',
        
        status_read = 'Der Spieler hat deine Nachricht gelesen.',
        status_sent = 'Nachricht gesendet, warte auf Spieler.',
        

        notification_frozen = 'Du wurdest von einem Admin eingefroren.',
        notification_unfrozen = 'Du wurdest aufgetaut.',
        notification_teleport_return = 'Zurück zur vorherigen Position.',
        notification_no_return = 'Keine Rückkehrposition.',
        notification_healed = 'Du wurdest von einem Admin geheilt.',
        notification_revived = 'Du wurdest von einem Admin wiederbelebt.',
        
        notification_you_healed = 'Du hast %s geheilt',
        notification_you_revived = 'Du hast %s wiederbelebt',
        notification_you_froze = 'Du hast %s eingefroren',
        notification_you_unfroze = 'Du hast %s aufgetaut',
        notification_teleport_success = 'Teleportiert.',
        notification_cannot_kick_self = 'Du kannst dich nicht selbst kicken.',
        
        notification_new_message = 'Neue Nachricht in Ticket #%s',
        notification_new_ticket = 'Neues Ticket #%s von %s',
        notification_ticket_claimed = 'Ticket übernommen.',
        notification_ticket_unclaimed = 'Ticket freigegeben.',
        notification_player_offline = 'Spieler ist OFFLINE oder nicht gefunden.',
        notification_staff_access_denied = 'Du hast keine Berechtigung, das Staff-Reports-Menü zu öffnen.',

        notification_admin_bring = 'Ein Admin hat dich hergeholt.',
        notification_admin_kick = 'Ein Admin hat dich gekickt.',
        notification_ticket_closed_by = 'Ticket geschlossen von %s',
        notification_ticket_reopened_by = 'Ticket wiedereröffnet von %s',
        notification_ticket_taken_by = 'Ticket übernommen von %s',
        notification_ticket_unclaimed_by = 'Ticket freigegeben von %s',
        
        label_custom_texts = 'EIGENE TEXTE',
        desc_custom_texts = 'Dashboard-Texte, Regeln & Befehle anpassen.',
        label_section_title = 'ABSCHNITTSTITEL',
        label_description = 'ABSCHNITTSBESCHREIBUNG',
        label_rules_list = 'REGEL-LISTE',
        btn_edit_rules = 'REGELN BEARBEITEN',
        btn_close_editor = 'EDITOR SCHLIESSEN',
        btn_add = 'HINZUFÜGEN',
        btn_reset_default = 'ZURÜCKSETZEN',
        btn_save_changes = 'SPEICHERN',
        rules_saved = 'Einstellungen erfolgreich gespeichert!',
        rules_reset = 'Einstellungen zurückgesetzt.',
        found_bug = 'Fehler gefunden? Lass es uns wissen:',
        settings_note_global = 'Hinweis: Sprache und benutzerdefinierte Texte sind globale Einstellungen (betreffen den gesamten Server). Die HUD-Optionen betreffen nur dich.',
    },

    hud = {
        support_monitor = 'Support-Monitor',
        ticket_status = 'Ticketstatus',
        total = 'GESAMT',
        inprogress = 'IN ARBEIT',
        waiting = 'WARTEND',
    }
}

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

NextReport.Locales['fr'] = {
    common = {
        load_more = 'Charger plus',
        loading = 'Chargement...',
        load_older_messages = 'Charger les anciens messages',
        gif_title = 'GIF',
        gif_search = 'Rechercher',
        gif_clear = 'Effacer',
        gif_popular = 'Populaires',
        gif_categories = 'Catégories',
        gif_close = 'Fermer',
        gif_type_gif = 'GIF',
        gif_type_sticker = 'Stickers',
        gif_send = 'Envoyer',
        gif_loading = 'Chargement...',
        gif_loading_more = 'Chargement...',
        gif_load_more = 'Charger plus',
        gif_no_results = 'Aucun résultat',
        gif_error = 'Les GIF ne sont pas disponibles.',
        gif_powered = 'Propulsé par Klipy',
        confirmation = 'Confirmation',
        confirm = 'Confirmer',
        cancel = 'Annuler',
        app_title_next = 'NEXT',
        app_title_report = 'REPORT',
        subtitle_management = 'Modération des Tickets',
        subtitle_user = 'Support des Tickets',
        command_hint_user = '/report',
        command_hint_admin = '/reports',
        command_hint = '/report',
        close_btn = '✖',
        close = 'Fermer',
        minimize = 'Réduire',
        restore = 'Restaurer',
        send_attachment = 'Envoyer la pièce jointe',
        remove_attachment = 'Supprimer la pièce jointe',
        take_screenshot = 'Prendre une capture',
        record_voice = 'Enregistrer un vocal',
        tickets_title = 'TICKETS',
        search_placeholder = 'Rechercher...',
        no_tickets = 'Vous n\'avez aucun ticket en cours.',
        no_messages = 'Aucun message pour le moment.',
        alt_mode_hint = 'Mode Alt activé : pour quitter le mode, appuyez sur votre touche Alt.',

        select_ticket_to_view = 'Sélectionnez un ticket pour voir la conversation',
        type_message_placeholder = 'Écrivez un message...',

        today = "Aujourd'hui",
        yesterday = 'Hier',
        me = 'Moi',
        staff = 'Staff',
        support = 'Support',
        placeholder_claim_to_reply = 'Prenez en charge le ticket pour répondre.',

        toast_success = 'Succès',
        toast_error = 'Erreur',
        toast_info = 'Info',

        confirm_reset = 'Réinitialiser les règles par défaut ?',
        modal_attention = 'ATTENTION',
        modal_btn_understood = 'COMPRIS',
    },

    status = {
        open = 'OUVERT',
        inprogress = 'EN COURS',
        closed = 'FERMÉ',
    },

    report = {
        attachment_too_large_discord_limit = 'Image trop lourde pour Discord (5 Mo maximum).',
        attachment_processing_failed = "Impossible de préparer l'image.",
        upload_timeout = "L'envoi de l'image a expiré. Réessaie.",
        upload_webhook_missing = "Le webhook Discord n'est pas configuré côté serveur.",
        upload_webhook_invalid = 'Le webhook Discord est invalide ou refusé.',
        upload_rate_limited = 'Discord limite temporairement les envois. Réessaie dans quelques secondes.',
        upload_transport_failed = "Le transfert de l'image a échoué. Réessaie.",
        unsupported_attachment_type = 'Seuls les fichiers image sont autorisés.',
        capture_only = "Seules les captures prises avec Capture sont autorisées.",
        ticket_closed = 'Ce ticket est fermé.',
        not_claimed = 'Prends en charge le ticket pour répondre.',
        not_allowed = "Tu n'es pas autorisé à répondre à ce ticket.",
        cooldown = "Patiente un instant avant d'envoyer un autre message.",
        database_error = "Le message n'a pas pu être enregistré.",
        voice_unavailable = 'Les messages vocaux sont indisponibles.',
        invalid_voice = 'Message vocal invalide ou trop volumineux.',
        timeout = "Le serveur n'a pas confirmé l'envoi du message.",
        load_failed = 'Impossible de charger la conversation.',
        tab_create = 'CRÉER',
        tab_my_tickets = 'MES TICKETS',

        create_btn_start = 'OUVRIR UN TICKET',

        create_card_title = 'NOUVEAU TICKET SUPPORT',
        create_desc = 'Remplissez le formulaire ci-dessous pour envoyer votre signalement. Notre équipe l\'examinera et vous répondra dès que possible.',

        form_subject = 'Que s\'est-il passé :',
        report_subject = 'Sujet : %s',
        form_subject_placeholder = 'Bug, Question, Signalement...',
        form_description = 'Veuillez fournir un peu plus de détails :',
        form_description_placeholder = 'Expliquez les détails ici...',

        btn_submit = 'ENVOYER',
        btn_sending = 'Envoi...',
        btn_sent = 'Envoyé !',
        btn_error = 'Erreur',

        guidelines_title = 'RÈGLES',
        guidelines_desc = 'Merci de suivre ces étapes avant de soumettre un ticket.',

        guide_1_title = 'VÉRIFIER D\'ABORD',
        guide_1_desc = 'Assurez-vous que votre problème n\'est pas déjà traité dans la FAQ ou sur Discord.',
        guide_2_title = 'PREUVE REQUISE',
        guide_2_desc = 'Pour les signalements de joueurs, vous devez fournir une preuve vidéo/image.',
        guide_3_title = 'TEMPS D\'ATTENTE',
        guide_3_desc = 'Le staff est bénévole. Merci de patienter après l\'envoi.',
        guide_4_title = 'SOYEZ RESPECTUEUX',
        guide_4_desc = 'Tout langage abusif ou spam entraînera un bannissement du support.',
        guide_5_title = 'DONNEZ DES DÉTAILS',
        guide_5_desc = 'Incluez les ID, heures et lieux pertinents pour une aide plus rapide.',

        commands_title = 'COMMANDES',

        error_subject_length = 'Le sujet doit contenir au moins 3 caractères',
        error_message_length = 'Le message doit contenir au moins 5 caractères',
        error_file_size_title = 'Média trop volumineux',
        error_file_size_msg = 'Votre fichier dépasse la limite de 5 Mo.\nVeuillez en choisir un plus léger.',
        attachment_error = 'Fichier trop volumineux (Max 5MB)',
        screenshot_error = 'Capture non disponible',
        screenshot_success = 'Capture ajoutée',
        error_send_failed = 'Échec de l\'envoi du ticket',
        message_not_sent = 'Message non envoyé',
        error_upload_failed = "Impossible d'envoyer l'image.",

        status_read = 'Votre message a été lu par le support.',
        status_sent = 'Votre message a bien été envoyé, veuillez patienter le temps d\'avoir une réponse.',

        privacy_disclaimer = 'Ne divulguez jamais d\'informations ou d\'images relevant de votre vie privée.',

        btn_screenshot = 'Capture',
        remove_screenshot = 'Supprimer la capture',
        btn_choose_file = 'Choisir un fichier',
        no_file_chosen = 'Aucun fichier choisi',
    },

    reports = {
        staff_mode_usage = 'Utilisation : /staffmode on|off',
        extended_staff_mode_requires = 'Le mode staff nécessite Next Report Extended.',
        reaction_requires_extended = 'Les réactions aux messages nécessitent Next Report Extended.',
        reaction_claim_required = 'Vous devez prendre en charge le ticket pour réagir.',
        voice_unavailable = 'Les messages vocaux sont indisponibles.',
        invalid_voice = 'Message vocal invalide.',
        create_ticket_failed = 'Impossible de créer le ticket.',
        ticket_created = 'Ticket #%s créé avec succès.',
        extended_save_unavailable = "Next Report Extended n'est pas disponible.",
        extended_save_failed = "Impossible d'enregistrer les paramètres Extended.",
        extended_save_reaction_conversion_failed = 'Impossible de convertir les réactions existantes pour le style sélectionné.',
        extended_save_success = 'Paramètres Next Report Extended enregistrés.',
        rules_config_too_large = 'Erreur : la configuration des règles est trop volumineuse.',
        no_coordinates_saved = "Aucune position n'est enregistrée pour ce ticket.",
        confirm_delete_conversation = 'Supprimer cette conversation ? Cette action est irréversible.',
        confirm_kick_player = 'Expulser ce joueur de la session ?',
        tab_all_tickets = 'TOUS LES TICKETS',
        tab_staff_chat = 'DISCUSSION STAFF',
        tab_settings = 'PARAMÈTRES',

        settings_language = 'LANGUE',
        settings_language_desc = 'Langue de l\'interface.',


        webhook_label = 'WEBHOOK DISCORD',
        webhook_desc = 'Collez ci-dessous le lien de votre webhook Discord pour stocker les captures de report. Sans ce lien, l\'envoi de captures ne fonctionnera pas.',
        webhook_placeholder = 'https://discord.com/api/webhooks/...',
        webhook_btn_show = 'Afficher webhook',
        webhook_btn_hide = 'Masquer webhook',
        webhook_btn_save = 'SAUVER',
        webhook_btn_clear = 'VIDER',
        webhook_invalid = 'URL webhook Discord invalide.',
        webhook_saved = 'Webhook Discord sauvegardé.',
        webhook_cleared = 'Webhook Discord vide.',
        webhook_save_failed = 'Impossible de sauvegarder le webhook pour le moment.',
        webhook_saving = 'SAUVEGARDE...',
        admin_groups_label = 'GROUPES ADMIN',
        admin_groups_desc = 'Groupes autorisés à accéder au menu de modération (séparés par des virgules). Ne donne aucun accès aux options admin / Extended.',
        admin_groups_placeholder = 'admin, god, support',
        admin_groups_invalid = 'Un ou plusieurs noms de groupe sont invalides.',
        admin_groups_save_failed = 'Impossible de sauvegarder les groupes admin pour le moment.',

        settings_keybinds_mode_label = 'MODE RACCOURCIS CLAVIER',
        settings_keybinds_mode_desc = 'Ouvre les menus via des raccourcis clavier personnalisables dans le menu Échap. Par défaut : F9 pour /report, F10 pour /reports.',
        settings_keybinds_allow_commands_label = 'GARDER LES COMMANDES',
        settings_keybinds_allow_commands_desc = 'Laisse /report et /reports disponibles en plus des raccourcis.',
        settings_show_hud = 'AFFICHER HUD',
        settings_show_hud_desc = 'Afficher les stats à l\'écran.',

        settings_hud_theme = 'THÈME HUD',
        settings_hud_theme_desc = 'Changer le style visuel.',
        theme_modern = 'Moderne',
        theme_heritage = 'Héritage',

        settings_hud_pos = 'POSITION',
        settings_hud_pos_desc = 'Déplacer ou réinitialiser.',
        btn_move_hud = 'DÉPLACER LE HUD',
        btn_save_hud_position = 'ENREGISTRER LA POSITION',
        btn_reset_hud = 'RÉINITIALISER',

        action_cat_teleport = 'Téléport',
        action_cat_players = 'Joueurs',
        action_cat_moderation = 'Modération',

        action_claim = 'Prendre en charge',
        action_join = 'Rejoindre',
        action_unclaim = 'Quitter',
        action_close = 'Clôturer',
        action_reopen = 'Rouvrir',
        action_delete = 'Supprimer',

        action_goto = 'Aller à',
        action_bring = 'TP sur moi',
        action_goto_creation = 'Pos. Ticket',

        action_revive = 'Réanimer',
        action_heal = 'Soigner',
        action_freeze = 'Geler',
        action_unfreeze = 'Dégeler',

        action_kick = 'Exclure',

        status_read = 'Le joueur a lu votre message.',
        status_sent = 'Message envoyé, en attente de lecture par le joueur.',

        notification_frozen = 'Vous avez été gelé par un administrateur.',
        notification_unfrozen = 'Vous avez été dégelé.',
        notification_teleport_return = 'Retour à la position précédente.',
        notification_no_return = 'Aucune position de retour.',
        notification_healed = 'Vous avez été soigné par un administrateur.',
        notification_revived = 'Vous avez été réanimé par un administrateur.',

        notification_you_healed = 'Vous avez soigné %s',
        notification_you_revived = 'Vous avez réanimé %s',
        notification_you_froze = 'Vous avez gelé %s',
        notification_you_unfroze = 'Vous avez dégelé %s',
        notification_teleport_success = 'Téléporté.',
        notification_cannot_kick_self = 'Vous ne pouvez pas vous kick vous-même.',

        notification_new_message = 'Nouveau message sur le ticket #%s',
        notification_new_ticket = 'Nouveau ticket #%s de %s',
        notification_ticket_claimed = 'Ticket pris en charge.',
        notification_ticket_unclaimed = 'Ticket libéré.',
        notification_player_offline = 'Le joueur est HORS LIGNE ou introuvable.',
        notification_staff_access_denied = 'Vous n\'avez pas la permission d\'ouvrir le menu des reports staff.',

        notification_admin_bring = 'Un administrateur vous a téléporté sur lui.',
        notification_admin_kick = 'Un administrateur vous a exclu.',
        notification_ticket_closed_by = 'Ticket fermé par %s',
        notification_ticket_reopened_by = 'Ticket rouvert par %s',
        notification_ticket_taken_by = 'Ticket pris par %s',
        notification_ticket_unclaimed_by = 'Ticket abandonné par %s',

        label_custom_texts = 'TEXTES PERSONNALISÉS',
        desc_custom_texts = 'Modifiez les textes du dashboard, les règles & les commandes.',
        label_section_title = 'TITRE DE LA SECTION',
        label_description = 'DESCRIPTION DE LA SECTION',
        label_rules_list = 'LISTE DES RÈGLES',
        btn_edit_rules = 'ÉDITER LES RÈGLES',
        btn_close_editor = "FERMER L'ÉDITEUR",
        btn_add = 'AJOUTER',
        btn_reset_default = 'RÉINIT. PAR DÉFAUT',
        btn_save_changes = 'SAUVEGARDER',
        rules_saved = 'Configuration enregistrée avec succès !',
        rules_reset = 'Configuration réinitialisée.',
        settings_note_global = 'Note : La langue et les textes personnalisés sont des paramètres globaux (affectent tout le serveur). Les options HUD n\'affectent que vous.',
        found_bug = 'Vous avez trouvé un bug ? Faites-le nous savoir :',
    },

    hud = {
        support_monitor = 'Moniteur Support',
        ticket_status = 'État des Tickets',
        total = 'TOTAL',
        inprogress = 'PRIS EN CHARGE',
        waiting = 'EN ATTENTE',
    }
}

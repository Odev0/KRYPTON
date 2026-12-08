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

NextReport.Locales['en'] = {
    common = {
        load_more = 'Load more',
        loading = 'Loading...',
        load_older_messages = 'Load older messages',
        gif_title = 'GIF',
        gif_search = 'Search',
        gif_clear = 'Clear',
        gif_popular = 'Popular',
        gif_categories = 'Categories',
        gif_close = 'Close',
        gif_type_gif = 'GIF',
        gif_type_sticker = 'Stickers',
        gif_send = 'Send',
        gif_loading = 'Loading...',
        gif_loading_more = 'Loading...',
        gif_load_more = 'Load more',
        gif_no_results = 'No results',
        gif_error = 'GIFs are unavailable.',
        gif_powered = 'Powered by Klipy',
        confirmation = 'Confirmation',
        confirm = 'Confirm',
        cancel = 'Cancel',
        app_title_next = 'NEXT',
        app_title_report = 'REPORT',
        subtitle_management = 'Ticket Moderation',
        subtitle_user = 'Ticket Support',
        command_hint_user = '/report',
        command_hint_admin = '/reports',
        command_hint = '/report',
        close_btn = '✖',
        close = 'Close',
        minimize = 'Minimize',
        restore = 'Restore',
        send_attachment = 'Send attachment',
        remove_attachment = 'Remove attachment',
        take_screenshot = 'Take screenshot',
        record_voice = 'Record voice',
        tickets_title = 'TICKETS',
        search_placeholder = 'Search...',
        no_tickets = 'You have no active tickets.',
        no_messages = 'No messages yet.',
        alt_mode_hint = 'Alt mode enabled: press your Alt key to exit.',
        
        select_ticket_to_view = 'Select a ticket to view conversation',
        type_message_placeholder = 'Type a message...',
        
        today = "Today",
        yesterday = "Yesterday",
        me = "Me",
        staff = "Staff",
        support = "Support",
        placeholder_claim_to_reply = "Claim the ticket to reply.",
        
        toast_success = 'Success',
        toast_error = 'Error',
        toast_info = 'Info',
        
        confirm_reset = 'Reset to default rules?',
        modal_attention = 'ATTENTION',
        modal_btn_understood = 'UNDERSTOOD',
    },

    status = {
        open = 'OPEN',
        inprogress = 'IN PROGRESS',
        closed = 'CLOSED',
    },

    report = {
        attachment_too_large_discord_limit = 'Image is too large for Discord (max 5 MB).',
        attachment_processing_failed = 'Unable to prepare the image.',
        upload_timeout = 'Image upload timed out. Please try again.',
        upload_webhook_missing = 'Discord webhook is not configured on the server.',
        upload_webhook_invalid = 'Discord webhook is invalid or rejected.',
        upload_rate_limited = 'Discord is temporarily rate limiting uploads. Try again in a few seconds.',
        upload_transport_failed = 'Image transfer failed. Please try again.',
        unsupported_attachment_type = 'Only image files are allowed.',
        capture_only = 'Only screenshots taken with Capture are allowed.',
        ticket_closed = 'This ticket is closed.',
        not_claimed = 'Claim the ticket to reply.',
        not_allowed = 'You are not allowed to reply to this ticket.',
        cooldown = 'Please wait a moment before sending another message.',
        database_error = 'The message could not be saved.',
        voice_unavailable = 'Voice messages are unavailable.',
        invalid_voice = 'Invalid or oversized voice message.',
        timeout = 'The server did not confirm the message.',
        load_failed = 'Unable to load the conversation.',
        tab_create = 'CREATE',
        tab_my_tickets = 'MY TICKETS',
        
        create_btn_start = 'OPEN A TICKET',
        
        create_card_title = 'NEW SUPPORT TICKET',
        create_desc = 'Fill out the form below to submit your report. Our team will review it and get back to you as soon as possible.',
        
        form_subject = 'What happened:',
        report_subject = 'Subject : %s',
        form_subject_placeholder = 'Bug, Question, Report player...',
        form_description = 'Please provide a little more detail:',
        form_description_placeholder = 'Explain details here...',
        
        btn_submit = 'SUBMIT',
        btn_sending = 'Sending...',
        btn_sent = 'Sent!',
        btn_error = 'Error',
        
        guidelines_title = 'GUIDELINES',
        guidelines_desc = 'Please follow these steps before submitting a ticket.',
        
        guide_1_title = 'CHECK FIRST',
        guide_1_desc = 'Ensure your issue hasn\'t been answered in the FAQ or Discord.',
        guide_2_title = 'PROOF REQUIRED',
        guide_2_desc = 'For player reports, you must provide video/image evidence.',
        guide_3_title = 'WAIT TIME',
        guide_3_desc = 'Staff members are volunteers. Please be patient after submitting.',
        guide_4_title = 'BE RESPECTFUL',
        guide_4_desc = 'Abusive language or spam will result in a ban from the support system.',
        guide_5_title = 'PROVIDE DETAILS',
        guide_5_desc = 'Include relevant IDs, timestamps, and locations for faster help.',
        
        commands_title = 'COMMANDS',
        
        error_subject_length = 'Subject must be at least 3 characters',
        error_message_length = 'Message must be at least 5 characters',
        error_file_size_title = 'Media too large',
        error_file_size_msg = 'Your file exceeds the 5MB limit.\nPlease choose a smaller one.',
        attachment_error = 'File too large (Max 5MB)',
        screenshot_error = 'Capture not available',
        screenshot_success = 'Screenshot added',
        error_send_failed = 'Failed to send ticket',
        message_not_sent = 'Message not sent',
        error_upload_failed = 'Unable to upload image.',
        
        status_read = 'Your message has been read by support.',
        status_sent = 'Your message has been sent, please wait for a response.',
        
        privacy_disclaimer = 'Never disclose information or images relevant to your private life.',
        
        btn_screenshot = 'Capture',
        remove_screenshot = 'Remove capture',
        btn_choose_file = 'Choose File',
        no_file_chosen = 'No file chosen',
    },

    reports = {
        staff_mode_usage = 'Usage: /staffmode on|off',
        extended_staff_mode_requires = 'Staff mode requires Next Report Extended.',
        reaction_requires_extended = 'Message reactions require Next Report Extended.',
        reaction_claim_required = 'You must claim the ticket to react.',
        voice_unavailable = 'Voice messages are unavailable.',
        invalid_voice = 'Invalid voice message.',
        create_ticket_failed = 'Unable to create ticket.',
        ticket_created = 'Ticket #%s created successfully.',
        extended_save_unavailable = 'Next Report Extended is not available.',
        extended_save_failed = 'Unable to save extended settings.',
        extended_save_reaction_conversion_failed = 'Unable to convert existing reactions for the selected style.',
        extended_save_success = 'Next Report Extended settings saved.',
        rules_config_too_large = 'Error: Rules config too large.',
        no_coordinates_saved = 'No coordinates saved for this ticket.',
        confirm_delete_conversation = 'Delete this conversation? This action cannot be undone.',
        confirm_kick_player = 'Kick this player from the session?',
        tab_all_tickets = 'ALL TICKETS',
        tab_staff_chat = 'STAFF CHAT',
        tab_settings = 'SETTINGS',

        
        settings_language = 'LANGUAGE',
        settings_language_desc = 'Interface language.',

        webhook_label = 'DISCORD WEBHOOK',
        webhook_desc = 'Paste your Discord webhook link below to store report screenshots. Without this link, screenshot sending will not work.',
        webhook_placeholder = 'https://discord.com/api/webhooks/...',
        webhook_btn_show = 'Show webhook',
        webhook_btn_hide = 'Hide webhook',
        webhook_btn_save = 'SAVE',
        webhook_btn_clear = 'CLEAR',
        webhook_invalid = 'Invalid Discord webhook URL.',
        webhook_saved = 'Discord webhook saved.',
        webhook_cleared = 'Discord webhook cleared.',
        webhook_save_failed = 'Unable to save Discord webhook right now.',
        webhook_saving = 'SAVING...',
        admin_groups_label = 'ADMIN GROUPS',
        admin_groups_desc = 'Groups allowed to access the moderation menu (comma-separated). Does not grant access to admin / Extended options.',
        admin_groups_placeholder = 'admin, god, support',
        admin_groups_invalid = 'One or more group names are invalid.',
        admin_groups_save_failed = 'Unable to save admin groups right now.',
        settings_keybinds_mode_label = 'MENU KEYBIND MODE',
        settings_keybinds_mode_desc = 'Open the menus with customizable keybinds from the pause menu. Default: F9 for /report, F10 for /reports.',
        settings_keybinds_allow_commands_label = 'KEEP COMMANDS TOO',
        settings_keybinds_allow_commands_desc = 'Keep /report and /reports available alongside the keybinds.',
        settings_show_hud = 'SHOW HUD',
        settings_show_hud_desc = 'Display ticket stats on screen.',
        
        settings_hud_theme = 'HUD THEME',
        settings_hud_theme_desc = 'Select HUD visual style.',
        theme_modern = 'Modern',
        theme_heritage = 'Heritage',
        
        settings_hud_pos = 'POSITION',
        settings_hud_pos_desc = 'Move or reset HUD position.',
        btn_move_hud = 'MOVE HUD',
        btn_save_hud_position = 'SAVE POSITION',
        btn_reset_hud = 'RESET',
        
        action_cat_teleport = 'Teleport',
        action_cat_players = 'Players',
        action_cat_moderation = 'Moderation',
        
        action_claim = 'Claim',
        action_join = 'Join',
        action_unclaim = 'Unclaim',
        action_close = 'Close',
        action_reopen = 'Reopen',
        action_delete = 'Delete',
        
        action_goto = 'Goto',
        action_bring = 'Bring',
        action_goto_creation = 'Ticket Pos.',
        
        action_revive = 'Revive',
        action_heal = 'Heal',
        action_freeze = 'Freeze',
        action_unfreeze = 'Unfreeze',
        
        action_kick = 'Kick',
        
        status_read = 'The player has read your message.',
        status_sent = 'Message sent, waiting for player to read.',
        
        notification_frozen = 'You have been frozen by admin.',
        notification_unfrozen = 'You have been unfrozen.',
        notification_teleport_return = 'Returned to previous position.',
        notification_no_return = 'No position to return to.',
        notification_healed = 'You have been healed by an administrator.',
        notification_revived = 'You have been revived by an administrator.',
        
        notification_you_healed = 'You healed %s',
        notification_you_revived = 'You revived %s',
        notification_you_froze = 'You froze %s',
        notification_you_unfroze = 'You unfroze %s',
        notification_teleport_success = 'Teleported.',
        notification_cannot_kick_self = 'You cannot kick yourself.',
        
        notification_new_message = 'New message on Ticket #%s',
        notification_new_ticket = 'New Ticket #%s from %s',
        notification_ticket_claimed = 'Ticket claimed.',
        notification_ticket_unclaimed = 'Ticket unclaimed.',
        notification_player_offline = 'Player is OFFLINE or could not be found.',
        notification_staff_access_denied = 'You do not have permission to open the staff reports menu.',

        notification_admin_bring = 'Administrator teleported you.',
        notification_admin_kick = 'Administrator kicked you.',
        notification_ticket_closed_by = 'Ticket closed by %s',
        notification_ticket_reopened_by = 'Ticket reopened by %s',
        notification_ticket_taken_by = 'Ticket taken by %s',
        notification_ticket_unclaimed_by = 'Ticket unclaimed by %s',
        
        label_custom_texts = 'CUSTOM TEXTS',
        desc_custom_texts = 'Modify dashboard text, rules & commands.',
        label_section_title = 'SECTION TITLE',
        label_description = 'SECTION DESCRIPTION',
        label_rules_list = 'RULES LIST',
        btn_edit_rules = 'EDIT RULES',
        btn_close_editor = 'CLOSE EDITOR',
        btn_add = 'ADD',
        btn_reset_default = 'RESET TO DEFAULT',
        btn_save_changes = 'SAVE CHANGES',
        rules_saved = 'Settings saved successfully!',
        rules_reset = 'Settings reset to default.',
        found_bug = 'Found a bug? Let us know:',
        settings_note_global = 'Note: Language and custom texts are Global settings (affect the entire server). HUD options affect only you.',
    },

    hud = {
        support_monitor = 'Support Monitor',
        ticket_status = 'Ticket Status',
        total = 'TOTAL',
        inprogress = 'IN PROGRESS',
        waiting = 'WAITING',
    }
}

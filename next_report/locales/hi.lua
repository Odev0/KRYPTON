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

NextReport.Locales['hi'] = {
    common = {
        load_more = 'और लोड करें',
        loading = 'लोड हो रहा है...',
        load_older_messages = 'पुराने संदेश लोड करें',
        gif_title = 'GIF',
        gif_search = 'खोजें',
        gif_clear = 'साफ़ करें',
        gif_popular = 'लोकप्रिय',
        gif_categories = 'श्रेणियाँ',
        gif_close = 'बंद करें',
        gif_type_gif = 'GIF',
        gif_type_sticker = 'स्टिकर',
        gif_send = 'भेजें',
        gif_loading = 'लोड हो रहा है...',
        gif_loading_more = 'लोड हो रहा है...',
        gif_load_more = 'और लोड करें',
        gif_no_results = 'कोई परिणाम नहीं',
        gif_error = 'GIF उपलब्ध नहीं हैं।',
        gif_powered = 'Klipy द्वारा संचालित',
        confirmation = 'पुष्टि',
        confirm = 'पुष्टि करें',
        cancel = 'रद्द करें',
        app_title_next = 'NEXT',
        app_title_report = 'REPORT',
        subtitle_management = 'टिकट प्रबंधन',
        subtitle_user = 'टिकट सहायता',
        command_hint_user = '/report',
        command_hint_admin = '/reports',
        command_hint = '/report',
        close_btn = '✖',
        close = 'बंद करें',
        minimize = 'छोटा करें',
        restore = 'पुनर्स्थापित करें',
        send_attachment = 'अटैचमेंट भेजें',
        remove_attachment = 'अटैचमेंट हटाएँ',
        take_screenshot = 'स्क्रीनशॉट लें',
        record_voice = 'आवाज़ रिकॉर्ड करें',
        tickets_title = 'टिकट',
        search_placeholder = 'खोजें...',
        no_tickets = 'आपके पास कोई सक्रिय टिकट नहीं है।',
        no_messages = 'अभी तक कोई संदेश नहीं है।',
        alt_mode_hint = 'Alt मोड सक्रिय है: बाहर निकलने के लिए Alt कुंजी दबाएँ।',
        
        select_ticket_to_view = 'बातचीत देखने के लिए टिकट चुनें',
        type_message_placeholder = 'संदेश लिखें...',
        
        today = "आज",
        yesterday = "कल",
        me = "मैं",
        staff = "स्टाफ",
        support = "सहयोग",
        placeholder_claim_to_reply = "जवाब देने के लिए टिकट लें।",
        
        toast_success = 'सफलता',
        toast_error = 'त्रुटि',
        toast_info = 'जानकारी',
        
        confirm_reset = 'क्या नियम डिफ़ॉल्ट पर रीसेट करें?',
        modal_attention = 'ध्यान दें',
        modal_btn_understood = 'समझ गया',
    },

    status = {
        open = 'खुला',
        inprogress = 'प्रगति पर',
        closed = 'बंद',
    },

    report = {
        attachment_too_large_discord_limit = 'छवि Discord के लिए बहुत बड़ी है (अधिकतम 5 MB)।',
        attachment_processing_failed = 'छवि तैयार नहीं की जा सकी।',
        upload_timeout = 'छवि अपलोड का समय समाप्त हो गया। कृपया फिर प्रयास करें।',
        upload_webhook_missing = 'सर्वर पर Discord Webhook कॉन्फ़िगर नहीं है।',
        upload_webhook_invalid = 'Discord Webhook अमान्य है या अस्वीकार कर दिया गया।',
        upload_rate_limited = 'Discord अस्थायी रूप से अपलोड सीमित कर रहा है। कुछ सेकंड बाद फिर प्रयास करें।',
        upload_transport_failed = 'छवि ट्रांसफर विफल रहा। कृपया फिर प्रयास करें।',
        unsupported_attachment_type = 'केवल छवि फ़ाइलें अनुमत हैं।',
        capture_only = 'केवल Capture से लिए गए स्क्रीनशॉट अनुमत हैं।',
        ticket_closed = 'यह टिकट बंद है।',
        not_claimed = 'जवाब देने के लिए टिकट क्लेम करें।',
        not_allowed = 'आपको इस टिकट का जवाब देने की अनुमति नहीं है।',
        cooldown = 'दूसरा संदेश भेजने से पहले कुछ समय प्रतीक्षा करें।',
        database_error = 'संदेश सहेजा नहीं जा सका।',
        voice_unavailable = 'वॉइस संदेश उपलब्ध नहीं हैं।',
        invalid_voice = 'अमान्य या बहुत बड़ा वॉइस संदेश।',
        timeout = 'सर्वर ने संदेश भेजने की पुष्टि नहीं की।',
        load_failed = 'वार्तालाप लोड नहीं किया जा सका।',
        tab_create = 'बनाएं',
        tab_my_tickets = 'मेरे टिकट',
        
        create_btn_start = 'टिकट खोलें',
        
        create_card_title = 'नया समर्थन टिकट',
        create_desc = 'अपनी रिपोर्ट भेजने के लिए नीचे दिया गया फ़ॉर्म भरें। हमारी टीम इसकी समीक्षा करके जल्द से जल्द आपसे संपर्क करेगी।',
        
        form_subject = 'क्या हुआ:',
        report_subject = 'विषय: %s',
        form_subject_placeholder = 'बग, प्रश्न, रिपोर्ट खिलाड़ी...',
        form_description = 'कृपया थोड़ी अधिक जानकारी दें:',
        form_description_placeholder = 'यहाँ विवरण स्पष्ट करें...',
        
        btn_submit = 'भेजें',
        btn_sending = 'भेजा जा रहा है...',
        btn_sent = 'भेजा गया!',
        btn_error = 'त्रुटि',
        
        guidelines_title = 'नियम',
        guidelines_desc = 'कृपया जमा करने से पहले इन चरणों का पालन करें।',
        
        guide_1_title = 'पहले जाँचें',
        guide_1_desc = 'सुनिश्चित करें कि आपकी समस्या का उत्तर FAQ या Discord में नहीं है।',
        guide_2_title = 'सबूत आवश्यक',
        guide_2_desc = 'खिलाड़ी रिपोर्ट के लिए, आपको वीडियो/छवि प्रमाण देना होगा।',
        guide_3_title = 'प्रतीक्षा समय',
        guide_3_desc = 'कर्मचारी स्वयंसेवक हैं। कृपया धैर्य रखें।',
        guide_4_title = 'सम्मानजनक रहें',
        guide_4_desc = 'अपमानजनक भाषा या स्पैम से प्रतिबंध लग सकता है।',
        guide_5_title = 'विवरण दें',
        guide_5_desc = 'तेजी से मदद के लिए ID, समय और स्थान शामिल करें।',
        
        commands_title = 'कमांड',
        
        error_subject_length = 'विषय कम से कम 3 वर्णों का होना चाहिए',
        error_message_length = 'संदेश कम से कम 5 वर्णों का होना चाहिए',
        error_file_size_title = 'फ़ाइल बहुत बड़ी है',
        error_file_size_msg = 'आपकी फ़ाइल 5 MB सीमा से अधिक है।\nकृपया एक छोटी फ़ाइल चुनें।',
        attachment_error = 'फ़ाइल बहुत बड़ी है (अधिकतम 5 MB)',
        screenshot_error = 'कैप्चर उपलब्ध नहीं है',
        screenshot_success = 'स्क्रीनशॉट जोड़ा गया',
        error_send_failed = 'टिकट भेजने में विफल',
        message_not_sent = 'संदेश नहीं भेजा जा सका',
        error_upload_failed = 'छवि अपलोड नहीं हो सकी।',
        
        status_read = 'आपका संदेश समर्थन द्वारा पढ़ा गया है।',
        status_sent = 'आपका संदेश भेजा गया, कृपया उत्तर की प्रतीक्षा करें।',
        
        privacy_disclaimer = 'अपने निजी जीवन से संबंधित जानकारी या चित्र कभी भी उजागर न करें।',
        
        btn_screenshot = 'कैप्चर',
        remove_screenshot = 'कैप्चर हटाएँ',
        btn_choose_file = 'फ़ाइल चुनें',
        no_file_chosen = 'कोई फ़ाइल नहीं चुनी गई',
    },

    reports = {
        staff_mode_usage = 'उपयोग: /staffmode on|off',
        extended_staff_mode_requires = 'स्टाफ मोड के लिए Next Report Extended आवश्यक है।',
        reaction_requires_extended = 'संदेश रिएक्शन के लिए Next Report Extended आवश्यक है।',
        reaction_claim_required = 'रिएक्शन देने के लिए टिकट क्लेम करें।',
        voice_unavailable = 'वॉइस संदेश उपलब्ध नहीं हैं।',
        invalid_voice = 'अमान्य वॉइस संदेश।',
        create_ticket_failed = 'टिकट बनाया नहीं जा सका।',
        ticket_created = 'टिकट #%s सफलतापूर्वक बनाया गया।',
        extended_save_unavailable = 'Next Report Extended उपलब्ध नहीं है।',
        extended_save_failed = 'Extended सेटिंग सहेजी नहीं जा सकीं।',
        extended_save_reaction_conversion_failed = 'मौजूदा रिएक्शन को चुनी गई शैली में बदला नहीं जा सका।',
        extended_save_success = 'Next Report Extended सेटिंग सहेजी गईं।',
        rules_config_too_large = 'त्रुटि: नियम कॉन्फ़िगरेशन बहुत बड़ा है।',
        no_coordinates_saved = 'इस टिकट के लिए कोई निर्देशांक सहेजे नहीं गए हैं।',
        confirm_delete_conversation = 'क्या आप इस बातचीत को हटाना चाहते हैं? इस कार्रवाई को पूर्ववत नहीं किया जा सकता।',
        confirm_kick_player = 'क्या आप इस खिलाड़ी को सेशन से बाहर करना चाहते हैं?',
        tab_all_tickets = 'सभी टिकट',
        tab_staff_chat = 'स्टाफ चैट',
        tab_settings = 'सेटिंग्स',
        
        settings_language = 'भाषा',
        settings_language_desc = 'इंटरफ़ेस भाषा।',
        
        webhook_label = 'DISCORD WEBHOOK',
        webhook_desc = 'नीचे अपना Discord webhook लिंक पेस्ट करें, ताकि reports में भेजे गए screenshot सेव हो सकें। इस लिंक के बिना screenshot भेजना काम नहीं करेगा।',
        webhook_placeholder = 'https://discord.com/api/webhooks/...',
        webhook_btn_show = 'Webhook दिखाएं',
        webhook_btn_hide = 'Webhook छिपाएं',
        webhook_btn_save = 'सेव करें',
        webhook_btn_clear = 'क्लियर',
        webhook_invalid = 'Discord Webhook URL अमान्य है।',
        webhook_saved = 'Discord Webhook सेव हो गया।',
        webhook_cleared = 'Discord Webhook क्लियर हो गया।',
        webhook_save_failed = 'अभी Discord Webhook सेव नहीं हो सका।',
        webhook_saving = 'सेव हो रहा है...',
        admin_groups_label = 'एडमिन ग्रुप',
        admin_groups_desc = 'मॉडरेशन मेनू की अनुमति वाले ग्रुप (कॉमा से अलग)। एडमिन / Extended विकल्पों का एक्सेस नहीं देता।',
        admin_groups_placeholder = 'admin, god, support',
        admin_groups_invalid = 'एक या अधिक ग्रुप नाम अमान्य हैं।',
        admin_groups_save_failed = 'अभी एडमिन ग्रुप सेव नहीं किए जा सके।',
        settings_keybinds_mode_label = 'मेनू शॉर्टकट मोड',
        settings_keybinds_mode_desc = 'पॉज मेनू में बदले जा सकने वाले कस्टम कीबोर्ड शॉर्टकट से मेनू खोलें। डिफॉल्ट: /report के लिए F9 और /reports के लिए F10।',
        settings_keybinds_allow_commands_label = 'कमांड भी चालू रखें',
        settings_keybinds_allow_commands_desc = 'शॉर्टकट के साथ /report और /reports भी उपलब्ध रखें।',
        settings_show_hud = 'HUD दिखाएं',
        settings_show_hud_desc = 'स्क्रीन पर आंकड़े दिखाएं।',
        
        settings_hud_theme = 'HUD थीम',
        settings_hud_theme_desc = 'दृश्य शैली चुनें।',
        theme_modern = 'आधुनिक',
        theme_heritage = 'विरासत',
        
        settings_hud_pos = 'स्थान',
        settings_hud_pos_desc = 'स्थान बदलें या रीसेट करें।',
        btn_move_hud = 'HUD को स्थानांतरित करें',
        btn_save_hud_position = 'स्थिति सहेजें',
        btn_reset_hud = 'रीसेट',
        
        action_cat_teleport = 'टेलीपोर्ट',
        action_cat_players = 'खिलाड़ी',
        action_cat_moderation = 'मॉडरेशन',
        
        action_claim = 'लें',
        action_join = 'शामिल हों',
        action_unclaim = 'छोड़ें',
        action_close = 'बंद करें',
        action_reopen = 'फिर से खोलें',
        action_delete = 'हटाएं',
        
        action_goto = 'जाएं',
        action_bring = 'लाएं',
        action_goto_creation = 'टिकट का स्थान',
        
        action_revive = 'पुनर्जीवित',
        action_heal = 'इलाज',
        action_freeze = 'फ्रीज',
        action_unfreeze = 'अनफ्रीज',
        
        action_kick = 'किक',
        
        status_read = 'खिलाड़ी ने आपका संदेश पढ़ा।',
        status_sent = 'संदेश भेजा गया, पढ़ने की प्रतीक्षा में।',
        

        notification_frozen = 'आपको एडमिन द्वारा फ्रीज किया गया है।',
        notification_unfrozen = 'आपको अनफ्रीज किया गया।',
        notification_teleport_return = 'आप पिछली स्थिति पर लौट आए हैं।',
        notification_no_return = 'वापस जाने के लिए कोई पिछली स्थिति नहीं है।',
        notification_healed = 'आपको एडमिन द्वारा ठीक किया गया।',
        notification_revived = 'आपको एडमिन द्वारा पुनर्जीवित किया गया।',
        
        notification_you_healed = 'आपने %s को ठीक किया',
        notification_you_revived = 'आपने %s को पुनर्जीवित किया',
        notification_you_froze = 'आपने %s को फ्रीज किया',
        notification_you_unfroze = 'आपने %s को अनफ्रीज किया',
        notification_teleport_success = 'टेलीपोर्ट किया गया।',
        notification_cannot_kick_self = 'आप खुद को किक नहीं कर सकते।',
        
        notification_new_message = 'टिकट #%s पर नया संदेश',
        notification_new_ticket = 'नया टिकट #%s - %s से',
        notification_ticket_claimed = 'टिकट लिया गया।',
        notification_ticket_unclaimed = 'टिकट छोड़ दिया गया।',
        notification_player_offline = 'खिलाड़ी ऑफ़लाइन है या नहीं मिला।',
        notification_staff_access_denied = 'आपके पास स्टाफ reports मेनू खोलने की अनुमति नहीं है।',

        notification_admin_bring = 'एक एडमिन ने आपको बुलाया।',
        notification_admin_kick = 'एक एडमिन ने आपको किक किया।',
        notification_ticket_closed_by = 'टिकट %s द्वारा बंद किया गया',
        notification_ticket_reopened_by = 'टिकट %s द्वारा फिर से खोला गया',
        notification_ticket_taken_by = 'टिकट %s द्वारा लिया गया',
        notification_ticket_unclaimed_by = 'टिकट %s द्वारा छोड़ दिया गया',
        
        label_custom_texts = 'कस्टम टेक्स्ट',
        desc_custom_texts = 'डैशबोर्ड टेक्स्ट, नियम और कमांड संशोधित करें।',
        label_section_title = 'सेक्शन टाइटल',
        label_description = 'सेक्शन विवरण',
        label_rules_list = 'नियम सूची',
        btn_edit_rules = 'नियम संपादित करें',
        btn_close_editor = 'एडिटर बंद करें',
        btn_add = 'जोड़ें',
        btn_reset_default = 'डिफ़ॉल्ट पर रीसेट करें',
        btn_save_changes = 'परिवर्तन सहेजें',
        rules_saved = 'सेटिंग सफलतापूर्वक सहेजी गई!',
        rules_reset = 'सेटिंग डिफ़ॉल्ट पर रीसेट कर दी गई है।',
        found_bug = 'कोई बग मिला? हमें बताएं:',
        settings_note_global = 'नोट: भाषा और कस्टम टेक्स्ट वैश्विक सेटिंग्स हैं (पूरे सर्वर को प्रभावित करते हैं)। HUD विकल्प केवल आप पर प्रभाव डालते हैं।',
    },

    hud = {
        support_monitor = 'समर्थन मॉनिटर',
        ticket_status = 'टिकट स्थिति',
        total = 'कुल',
        inprogress = 'प्रगति पर',
        waiting = 'प्रतीक्षा',
    }
}

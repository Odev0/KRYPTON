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

NextReport.Locales['bn'] = {
    common = {
        load_more = 'আরও লোড করুন',
        loading = 'লোড হচ্ছে...',
        load_older_messages = 'পুরনো বার্তা লোড করুন',
        gif_title = 'GIF',
        gif_search = 'খুঁজুন',
        gif_clear = 'মুছে ফেলুন',
        gif_popular = 'জনপ্রিয়',
        gif_categories = 'বিভাগসমূহ',
        gif_close = 'বন্ধ করুন',
        gif_type_gif = 'GIF',
        gif_type_sticker = 'স্টিকার',
        gif_send = 'পাঠান',
        gif_loading = 'লোড হচ্ছে...',
        gif_loading_more = 'লোড হচ্ছে...',
        gif_load_more = 'আরও লোড করুন',
        gif_no_results = 'কোনো ফলাফল নেই',
        gif_error = 'GIF পাওয়া যাচ্ছে না।',
        gif_powered = 'Klipy দ্বারা পরিচালিত',
        confirmation = 'নিশ্চিতকরণ',
        confirm = 'নিশ্চিত করুন',
        cancel = 'বাতিল',
        app_title_next = 'NEXT',
        app_title_report = 'REPORT',
        subtitle_management = 'টিকেট ব্যবস্থাপনা',
        subtitle_user = 'টিকেট সহায়তা',
        command_hint_user = '/report',
        command_hint_admin = '/reports',
        command_hint = '/report',
        close_btn = '✖',
        close = 'বন্ধ করুন',
        minimize = 'মিনিমাইজ করুন',
        restore = 'পুনরুদ্ধার করুন',
        send_attachment = 'সংযুক্তি পাঠান',
        remove_attachment = 'সংযুক্তি সরান',
        take_screenshot = 'স্ক্রিনশট নিন',
        record_voice = 'ভয়েস রেকর্ড করুন',
        tickets_title = 'টিকেট',
        search_placeholder = 'অনুসন্ধান...',
        no_tickets = 'আপনার কোনো সক্রিয় টিকিট নেই।',
        no_messages = 'এখনও কোনো বার্তা নেই।',
        alt_mode_hint = 'Alt মোড চালু হয়েছে: বের হতে Alt কী চাপুন।',
        
        select_ticket_to_view = 'কথোপকথন দেখতে একটি টিকিট নির্বাচন করুন',
        type_message_placeholder = 'একটি বার্তা লিখুন...',
        
        today = "আজ",
        yesterday = "গতকাল",
        me = "আমি",
        staff = "স্টাফ",
        support = "সহায়তা",
        placeholder_claim_to_reply = "উত্তর দিতে টিকিটটি নিন।",
        
        toast_success = 'সাফল্য',
        toast_error = 'ত্রুটি',
        toast_info = 'তথ্য',
        
        confirm_reset = 'ডিফল্ট নিয়মে রিসেট করবেন?',
        modal_attention = 'মনোযোগ দিন',
        modal_btn_understood = 'বুঝেছি',
    },

    status = {
        open = 'খোলা',
        inprogress = 'চলছে',
        closed = 'বন্ধ',
    },

    report = {
        attachment_too_large_discord_limit = 'ছবিটি Discord-এর জন্য খুব বড় (সর্বোচ্চ ৫ MB)।',
        attachment_processing_failed = 'ছবিটি প্রস্তুত করা যায়নি।',
        upload_timeout = 'ছবি আপলোডের সময় শেষ হয়ে গেছে। আবার চেষ্টা করুন।',
        upload_webhook_missing = 'সার্ভারে Discord Webhook কনফিগার করা নেই।',
        upload_webhook_invalid = 'Discord Webhook অবৈধ বা প্রত্যাখ্যাত হয়েছে।',
        upload_rate_limited = 'Discord সাময়িকভাবে আপলোড সীমিত করছে। কয়েক সেকেন্ড পরে আবার চেষ্টা করুন।',
        upload_transport_failed = 'ছবি স্থানান্তর ব্যর্থ হয়েছে। আবার চেষ্টা করুন।',
        unsupported_attachment_type = 'শুধু ছবির ফাইল অনুমোদিত।',
        capture_only = 'শুধু Capture দিয়ে নেওয়া স্ক্রিনশট অনুমোদিত।',
        ticket_closed = 'এই টিকিটটি বন্ধ।',
        not_claimed = 'উত্তর দিতে টিকিটটি গ্রহণ করুন।',
        not_allowed = 'এই টিকিটে উত্তর দেওয়ার অনুমতি আপনার নেই।',
        cooldown = 'অন্য বার্তা পাঠানোর আগে একটু অপেক্ষা করুন।',
        database_error = 'বার্তাটি সংরক্ষণ করা যায়নি।',
        voice_unavailable = 'ভয়েস বার্তা উপলভ্য নয়।',
        invalid_voice = 'অবৈধ বা অতিরিক্ত বড় ভয়েস বার্তা।',
        timeout = 'সার্ভার বার্তা পাঠানোর বিষয়টি নিশ্চিত করেনি।',
        load_failed = 'কথোপকথন লোড করা যায়নি।',
        tab_create = 'তৈরি করুন',
        tab_my_tickets = 'আমার টিকেট',
        
        create_btn_start = 'টিকেট খুলুন',
        
        create_card_title = 'নতুন সহায়তা টিকেট',
        create_desc = 'আপনার রিপোর্ট জমা দিতে নিচের ফর্মটি পূরণ করুন। আমাদের দল এটি পর্যালোচনা করে যত দ্রুত সম্ভব আপনার সঙ্গে যোগাযোগ করবে।',
        
        form_subject = 'কী ঘটেছে:',
        report_subject = 'বিষয় : %s',
        form_subject_placeholder = 'বাগ, প্রশ্ন, প্লেয়ার রিপোর্ট...',
        form_description = 'অনুগ্রহ করে আরও কিছু বিস্তারিত তথ্য দিন:',
        form_description_placeholder = 'এখানে বিস্তারিত ব্যাখ্যা করুন...',
        
        btn_submit = 'জমা দিন',
        btn_sending = 'পাঠানো হচ্ছে...',
        btn_sent = 'পাঠানো হয়েছে!',
        btn_error = 'ত্রুটি',
        
        guidelines_title = 'নিয়মাবলী',
        guidelines_desc = 'জমা দেওয়ার আগে দয়া করে এই ধাপগুলি অনুসরণ করুন।',
        
        guide_1_title = 'প্রথমে চেক করুন',
        guide_1_desc = 'নিশ্চিত করুন আপনার সমস্যার উত্তর FAQ বা Discord-এ নেই।',
        guide_2_title = 'প্রমাণ প্রয়োজন',
        guide_2_desc = 'প্লেয়ার রিপোর্টের জন্য, আপনাকে ভিডিও/ছবির প্রমাণ দিতে হবে।',
        guide_3_title = 'অপেক্ষার সময়',
        guide_3_desc = 'কর্মীরা স্বেচ্ছাসেবী। জমা দেওয়ার পর দয়া করে অপেক্ষা করুন।',
        guide_4_title = 'শ্রদ্ধাশীল হোন',
        guide_4_desc = 'আপত্তিকর ভাষা বা স্প্যাম সহায়তা সিস্টেম থেকে নিষিদ্ধ হতে পারে।',
        guide_5_title = 'বিস্তারিত দিন',
        guide_5_desc = 'দ্রুত সাহায্যের জন্য প্রাসঙ্গিক ID, সময় এবং স্থান অন্তর্ভুক্ত করুন।',
        
        commands_title = 'কমান্ড',
        
        error_subject_length = 'বিষয় অন্তত ৩ অক্ষরের হতে হবে',
        error_message_length = 'বার্তা অন্তত ৫ অক্ষরের হতে হবে',
        error_file_size_title = 'ফাইলটি খুব বড়',
        error_file_size_msg = 'আপনার ফাইলটি 5 MB সীমা অতিক্রম করেছে।\nঅনুগ্রহ করে একটি ছোট ফাইল নির্বাচন করুন।',
        attachment_error = 'ফাইলটি খুব বড় (সর্বোচ্চ 5 MB)',
        screenshot_error = 'ক্যাপচার উপলব্ধ নয়',
        screenshot_success = 'স্ক্রিনশট যোগ করা হয়েছে',
        error_send_failed = 'টিকেট পাঠাতে ব্যর্থ',
        message_not_sent = 'বার্তাটি পাঠানো যায়নি',
        error_upload_failed = 'ছবি আপলোড করা যায়নি।',
        
        status_read = 'আপনার বার্তা সাপোর্ট দ্বারা পড়া হয়েছে।',
        status_sent = 'আপনার বার্তা পাঠানো হয়েছে, উত্তরের জন্য অপেক্ষা করুন।',
        
        privacy_disclaimer = 'আপনার ব্যক্তিগত জীবনের সাথে সম্পর্কিত তথ্য বা ছবি কখনও প্রকাশ করবেন না।',
        
        btn_screenshot = 'ক্যাপচার',
        remove_screenshot = 'ক্যাপচার মুছুন',
        btn_choose_file = 'ফাইল বাছুন',
        no_file_chosen = 'কোন ফাইল নির্বাচন করা হয়নি',
    },

    reports = {
        staff_mode_usage = 'ব্যবহার: /staffmode on|off',
        extended_staff_mode_requires = 'স্টাফ মোডের জন্য Next Report Extended প্রয়োজন।',
        reaction_requires_extended = 'মেসেজ প্রতিক্রিয়ার জন্য Next Report Extended প্রয়োজন।',
        reaction_claim_required = 'প্রতিক্রিয়া দিতে টিকিটটি গ্রহণ করুন।',
        voice_unavailable = 'ভয়েস বার্তা উপলভ্য নয়।',
        invalid_voice = 'অবৈধ ভয়েস বার্তা।',
        create_ticket_failed = 'টিকিট তৈরি করা যায়নি।',
        ticket_created = 'টিকিট #%s সফলভাবে তৈরি হয়েছে।',
        extended_save_unavailable = 'Next Report Extended উপলভ্য নয়।',
        extended_save_failed = 'Extended সেটিংস সংরক্ষণ করা যায়নি।',
        extended_save_reaction_conversion_failed = 'বিদ্যমান প্রতিক্রিয়াগুলো নির্বাচিত স্টাইলে রূপান্তর করা যায়নি।',
        extended_save_success = 'Next Report Extended সেটিংস সংরক্ষণ করা হয়েছে।',
        rules_config_too_large = 'ত্রুটি: নিয়মের কনফিগারেশন খুব বড়।',
        no_coordinates_saved = 'এই টিকিটের জন্য কোনো স্থানাঙ্ক সংরক্ষিত নেই।',
        confirm_delete_conversation = 'এই কথোপকথনটি মুছে ফেলবেন? এই কাজটি পূর্বাবস্থায় ফেরানো যাবে না।',
        confirm_kick_player = 'এই খেলোয়াড়কে সেশন থেকে বের করে দিতে চান?',
        tab_all_tickets = 'সব টিকেট',
        tab_staff_chat = 'স্টাফ চ্যাট',
        tab_settings = 'সেটিংস',
        
        settings_language = 'ভাষা',
        settings_language_desc = 'ইন্টারফেস ভাষা।',
        
        webhook_label = 'DISCORD WEBHOOK',
        webhook_desc = 'নিচে আপনার Discord webhook লিংক পেস্ট করুন, যাতে report-এ পাঠানো screenshot সংরক্ষণ করা যায়। এই লিংক ছাড়া screenshot পাঠানো কাজ করবে না।',
        webhook_placeholder = 'https://discord.com/api/webhooks/...',
        webhook_btn_show = 'Webhook দেখান',
        webhook_btn_hide = 'Webhook লুকান',
        webhook_btn_save = 'সেভ',
        webhook_btn_clear = 'ক্লিয়ার',
        webhook_invalid = 'Discord Webhook URL সঠিক নয়।',
        webhook_saved = 'Discord Webhook সেভ হয়েছে।',
        webhook_cleared = 'Discord Webhook ক্লিয়ার হয়েছে।',
        webhook_save_failed = 'এখন Discord Webhook সেভ করা যাচ্ছে না।',
        webhook_saving = 'সেভ হচ্ছে...',
        admin_groups_label = 'অ্যাডমিন গ্রুপ',
        admin_groups_desc = 'মডারেশন মেনুতে প্রবেশের অনুমতিপ্রাপ্ত গ্রুপ (কমা দিয়ে আলাদা)। অ্যাডমিন / Extended অপশনে অ্যাক্সেস দেয় না।',
        admin_groups_placeholder = 'admin, god, support',
        admin_groups_invalid = 'এক বা একাধিক গ্রুপের নাম সঠিক নয়।',
        admin_groups_save_failed = 'এই মুহূর্তে অ্যাডমিন গ্রুপ সেভ করা যাচ্ছে না।',
        settings_keybinds_mode_label = 'মেনু শর্টকাট মোড',
        settings_keybinds_mode_desc = 'পজ মেনু থেকে কাস্টমাইজ করা যায় এমন কিবোর্ড শর্টকাট দিয়ে মেনু খুলুন। ডিফল্ট: /report-এর জন্য F9, /reports-এর জন্য F10।',
        settings_keybinds_allow_commands_label = 'কমান্ডও চালু রাখুন',
        settings_keybinds_allow_commands_desc = 'শর্টকাটের পাশাপাশি /report এবং /reports-ও চালু রাখুন।',
        settings_show_hud = 'HUD দেখান',
        settings_show_hud_desc = 'স্ক্রিনে পরিসংখ্যান দেখান।',
        
        settings_hud_theme = 'HUD থিম',
        settings_hud_theme_desc = 'ভিজ্যুয়াল স্টাইল নির্বাচন করুন।',
        theme_modern = 'আধুনিক',
        theme_heritage = 'ঐতিহ্য',
        
        settings_hud_pos = 'অবস্থান',
        settings_hud_pos_desc = 'অবস্থান সরান বা রিসেট করুন।',
        btn_move_hud = 'HUD সরান',
        btn_save_hud_position = 'অবস্থান সংরক্ষণ করুন',
        btn_reset_hud = 'রিসেট',
        
        action_cat_teleport = 'টেলিপোর্ট',
        action_cat_players = 'প্লেয়ার',
        action_cat_moderation = 'মডারেশন',
        
        action_claim = 'দাবি করুন',
        action_join = 'যোগদান করুন',
        action_unclaim = 'দাবি ছাড়ুন',
        action_close = 'বন্ধ করুন',
        action_reopen = 'আবার খুলুন',
        action_delete = 'মুছুন',
        
        action_goto = 'যান',
        action_bring = 'আনুন',
        action_goto_creation = 'টিকেট অবস্থান',
        
        action_revive = 'রিভাইভ',
        action_heal = 'হিল',
        action_freeze = 'ফ্রিজ',
        action_unfreeze = 'আনফ্রিজ',
        
        action_kick = 'কিক',
        
        status_read = 'প্লেয়ার আপনার বার্তা পড়েছে।',
        status_sent = 'বার্তা পাঠানো হয়েছে, প্লেয়ারের পড়ার অপেক্ষায়।',
        

        notification_frozen = 'আপনাকে অ্যাডমিন দ্বারা ফ্রিজ করা হয়েছে।',
        notification_unfrozen = 'আপনাকে আনফ্রিজ করা হয়েছে।',
        notification_teleport_return = 'আপনি আগের অবস্থানে ফিরে গেছেন।',
        notification_no_return = 'ফিরে যাওয়ার জন্য কোনো আগের অবস্থান নেই।',
        notification_healed = 'আপনাকে অ্যাডমিন দ্বারা হিল করা হয়েছে।',
        notification_revived = 'আপনাকে অ্যাডমিন দ্বারা রিভাইভ করা হয়েছে।',
        
        notification_you_healed = 'আপনি %s কে হিল করেছেন',
        notification_you_revived = 'আপনি %s কে রিভাইভ করেছেন',
        notification_you_froze = 'আপনি %s কে ফ্রিজ করেছেন',
        notification_you_unfroze = 'আপনি %s কে আনফ্রিজ করেছেন',
        notification_teleport_success = 'টেলিপোর্ট করা হয়েছে।',
        notification_cannot_kick_self = 'আপনি নিজেকে কিক করতে পারবেন না।',
        
        notification_new_message = 'টিকেট #%s এ নতুন বার্তা',
        notification_new_ticket = 'নতুন টিকেট #%s - %s থেকে',
        notification_ticket_claimed = 'টিকেট নেওয়া হয়েছে।',
        notification_ticket_unclaimed = 'টিকেট ছেড়ে দেওয়া হয়েছে।',
        notification_player_offline = 'প্লেয়ার অফলাইন বা পাওয়া যায়নি।',
        notification_staff_access_denied = 'স্টাফ রিপোর্ট মেনু খোলার অনুমতি আপনার নেই।',

        notification_admin_bring = 'অ্যাডমিন আপনাকে টেলিপোর্ট করেছে।',
        notification_admin_kick = 'অ্যাডমিন আপনাকে কিক করেছে।',
        notification_ticket_closed_by = 'টিকেট %s দ্বারা বন্ধ করা হয়েছে',
        notification_ticket_reopened_by = 'টিকেট %s দ্বারা পুনরায় খোলা হয়েছে',
        notification_ticket_taken_by = 'টিকেট %s দ্বারা নেওয়া হয়েছে',
        notification_ticket_unclaimed_by = 'টিকেট %s দ্বারা ছেড়ে দেওয়া হয়েছে',
        
        label_custom_texts = 'কাস্টম টেক্সট',
        desc_custom_texts = 'ড্যাশবোর্ড টেক্সট, নিয়ম এবং কমান্ড সংশোধন করুন।',
        label_section_title = 'সেকশন টাইটেল',
        label_description = 'সেকশন বর্ণনা',
        label_rules_list = 'নিয়ম তালিকা',
        btn_edit_rules = 'নিয়ম সম্পাদন করুন',
        btn_close_editor = 'এডিটর বন্ধ করুন',
        btn_add = 'যোগ করুন',
        btn_reset_default = 'ডিফল্টে রিসেট করুন',
        btn_save_changes = 'পরিবর্তন সংরক্ষণ করুন',
        rules_saved = 'সেটিংস সফলভাবে সংরক্ষিত হয়েছে!',
        rules_reset = 'সেটিংস ডিফল্টে রিসেট করা হয়েছে।',
        found_bug = 'কোনো বাগ খুঁজে পেয়েছেন? আমাদের জানান:',
        settings_note_global = 'দ্রষ্টব্য: ভাষা এবং কাস্টম টেক্সট গ্লোবাল সেটিংস (পুরো সার্ভারকে প্রভাবিত করে)। HUD বিকল্পগুলি শুধুমাত্র আপনাকে প্রভাবিত করে।',
    },

    hud = {
        support_monitor = 'সহায়তা মনিটর',
        ticket_status = 'টিকেট অবস্থা',
        total = 'মোট',
        inprogress = 'চলছে',
        waiting = 'অপেক্ষায়',
    }
}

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

NextReport.Locales['ar'] = {
    common = {
        load_more = 'تحميل المزيد',
        loading = 'جارٍ التحميل...',
        load_older_messages = 'تحميل الرسائل الأقدم',
        gif_title = 'صور متحركة',
        gif_search = 'بحث',
        gif_clear = 'مسح',
        gif_popular = 'الأكثر شيوعًا',
        gif_categories = 'الفئات',
        gif_close = 'إغلاق',
        gif_type_gif = 'GIF',
        gif_type_sticker = 'ملصقات',
        gif_send = 'إرسال',
        gif_loading = 'جارٍ التحميل...',
        gif_loading_more = 'جارٍ التحميل...',
        gif_load_more = 'تحميل المزيد',
        gif_no_results = 'لا توجد نتائج',
        gif_error = 'صور GIF غير متاحة.',
        gif_powered = 'مدعوم من Klipy',
        confirmation = 'تأكيد',
        confirm = 'تأكيد',
        cancel = 'إلغاء',
        app_title_next = 'NEXT',
        app_title_report = 'REPORT',
        subtitle_management = 'إدارة التذاكر',
        subtitle_user = 'دعم التذاكر',
        command_hint_user = '/report',
        command_hint_admin = '/reports',
        command_hint = '/report',
        close_btn = '✖',
        close = 'إغلاق',
        minimize = 'تصغير',
        restore = 'استعادة',
        send_attachment = 'إرسال المرفق',
        remove_attachment = 'إزالة المرفق',
        take_screenshot = 'التقاط لقطة شاشة',
        record_voice = 'تسجيل صوتي',
        tickets_title = 'التذاكر',
        search_placeholder = 'بحث...',
        no_tickets = 'ليس لديك أي تذاكر نشطة.',
        no_messages = 'لا توجد رسائل بعد.',
        alt_mode_hint = 'تم تفعيل وضع Alt: اضغط على مفتاح Alt للخروج.',
        
        select_ticket_to_view = 'اختر تذكرة لعرض المحادثة',
        type_message_placeholder = 'اكتب رسالة...',
        
        today = "اليوم",
        yesterday = "أمس",
        me = "أنا",
        staff = "الطاقم",
        support = "الدعم",
        placeholder_claim_to_reply = "استلم التذكرة للرد.",
        
        toast_success = 'نجاح',
        toast_error = 'خطأ',
        toast_info = 'معلومة',
        
        confirm_reset = 'إعادة تعيين القواعد الافتراضية؟',
        modal_attention = 'انتباه',
        modal_btn_understood = 'مفهوم',
    },

    status = {
        open = 'مفتوح',
        inprogress = 'قيد المعالجة',
        closed = 'مغلق',
    },

    report = {
        attachment_too_large_discord_limit = 'الصورة كبيرة جدًا بالنسبة إلى Discord (الحد الأقصى 5 ميغابايت).',
        attachment_processing_failed = 'تعذر تجهيز الصورة.',
        upload_timeout = 'انتهت مهلة رفع الصورة. حاول مرة أخرى.',
        upload_webhook_missing = 'لم يتم إعداد Webhook Discord على الخادم.',
        upload_webhook_invalid = 'Webhook Discord غير صالح أو تم رفضه.',
        upload_rate_limited = 'يحد Discord مؤقتًا من عمليات الرفع. حاول مرة أخرى بعد بضع ثوانٍ.',
        upload_transport_failed = 'فشل نقل الصورة. حاول مرة أخرى.',
        unsupported_attachment_type = 'يُسمح بملفات الصور فقط.',
        capture_only = 'يُسمح فقط بلقطات الشاشة الملتقطة عبر Capture.',
        ticket_closed = 'هذه التذكرة مغلقة.',
        not_claimed = 'استلم التذكرة للرد.',
        not_allowed = 'ليس لديك صلاحية للرد على هذه التذكرة.',
        cooldown = 'انتظر قليلًا قبل إرسال رسالة أخرى.',
        database_error = 'تعذر حفظ الرسالة.',
        voice_unavailable = 'الرسائل الصوتية غير متاحة.',
        invalid_voice = 'رسالة صوتية غير صالحة أو كبيرة جدًا.',
        timeout = 'لم يؤكد الخادم إرسال الرسالة.',
        load_failed = 'تعذر تحميل المحادثة.',
        tab_create = 'إنشاء',
        tab_my_tickets = 'تذاكري',
        
        create_btn_start = 'فتح تذكرة',
        
        create_card_title = 'تذكرة دعم جديدة',
        create_desc = 'املأ النموذج أدناه لإرسال بلاغك. سيراجعه فريقنا وسيتواصل معك في أقرب وقت ممكن.',
        
        form_subject = 'ماذا حدث:',
        report_subject = 'الموضوع: %s',
        form_subject_placeholder = 'خطأ، سؤال، إبلاغ...',
        form_description = 'يرجى تقديم مزيد من التفاصيل:',
        form_description_placeholder = 'اشرح التفاصيل هنا...',
        
        btn_submit = 'إرسال',
        btn_sending = 'جارٍ الإرسال...',
        btn_sent = 'تم الإرسال!',
        btn_error = 'خطأ',
        
        guidelines_title = 'القواعد',
        guidelines_desc = 'يرجى اتباع هذه الخطوات قبل الإرسال.',
        
        guide_1_title = 'تحقق أولاً',
        guide_1_desc = 'تأكد أن مشكلتك لم يتم حلها في الأسئلة الشائعة أو Discord.',
        guide_2_title = 'الدليل مطلوب',
        guide_2_desc = 'لإبلاغات اللاعبين، يجب تقديم دليل فيديو/صورة.',
        guide_3_title = 'وقت الانتظار',
        guide_3_desc = 'فريق العمل متطوعون. يرجى التحلي بالصبر.',
        guide_4_title = 'كن محترماً',
        guide_4_desc = 'اللغة المسيئة أو السبام ستؤدي للحظر من نظام الدعم.',
        guide_5_title = 'قدم التفاصيل',
        guide_5_desc = 'قم بتضمين المعرفات والأوقات والمواقع للمساعدة السريعة.',
        
        commands_title = 'الأوامر',
        
        error_subject_length = 'يجب أن يكون الموضوع 3 أحرف على الأقل',
        error_message_length = 'يجب أن تكون الرسالة 5 أحرف على الأقل',
        error_file_size_title = 'الملف كبير جداً',
        error_file_size_msg = 'ملفك يتجاوز حد 5 ميجابايت.\nيرجى اختيار ملف أصغر.',
        attachment_error = 'الملف كبير جدًا (الحد الأقصى 5 MB)',
        screenshot_error = 'لقطة الشاشة غير متاحة',
        screenshot_success = 'تمت لقطة الشاشة',
        error_send_failed = 'فشل إرسال التذكرة',
        message_not_sent = 'تعذر إرسال الرسالة',
        error_upload_failed = 'تعذر رفع الصورة.',
        
        status_read = 'تمت قراءة رسالتك من قبل الدعم.',
        status_sent = 'تم إرسال رسالتك، يرجى انتظار الرد.',
        
        privacy_disclaimer = 'لا تكشف أبدًا عن معلومات أو صور تتعلق بحياتك الخاصة.',
        
        btn_screenshot = 'لقطة',
        remove_screenshot = 'حذف اللقطة',
        btn_choose_file = 'اختر ملف',
        no_file_chosen = 'لم يتم اختيار ملف',
    },

    reports = {
        staff_mode_usage = 'الاستخدام: /staffmode on|off',
        extended_staff_mode_requires = 'يتطلب وضع الطاقم Next Report Extended.',
        reaction_requires_extended = 'تتطلب التفاعلات على الرسائل Next Report Extended.',
        reaction_claim_required = 'يجب استلام التذكرة لإضافة تفاعل.',
        voice_unavailable = 'الرسائل الصوتية غير متاحة.',
        invalid_voice = 'رسالة صوتية غير صالحة.',
        create_ticket_failed = 'تعذر إنشاء التذكرة.',
        ticket_created = 'تم إنشاء التذكرة #%s بنجاح.',
        extended_save_unavailable = 'Next Report Extended غير متاح.',
        extended_save_failed = 'تعذر حفظ إعدادات Extended.',
        extended_save_reaction_conversion_failed = 'تعذر تحويل التفاعلات الحالية إلى النمط المحدد.',
        extended_save_success = 'تم حفظ إعدادات Next Report Extended.',
        rules_config_too_large = 'خطأ: إعدادات القواعد كبيرة جدًا.',
        no_coordinates_saved = 'لا توجد إحداثيات محفوظة لهذه التذكرة.',
        confirm_delete_conversation = 'هل تريد حذف هذه المحادثة؟ لا يمكن التراجع عن هذا الإجراء.',
        confirm_kick_player = 'هل تريد طرد هذا اللاعب من الجلسة؟',
        tab_all_tickets = 'كل التذاكر',
        tab_staff_chat = 'دردشة الطاقم',
        tab_settings = 'الإعدادات',
        
        settings_language = 'اللغة',
        settings_language_desc = 'لغة الواجهة.',
        
        webhook_label = 'DISCORD WEBHOOK',
        webhook_desc = 'الصق بالأسفل رابط Discord Webhook لتخزين لقطات الشاشة المرسلة في البلاغات. بدون هذا الرابط، لن يعمل إرسال لقطات الشاشة.',
        webhook_placeholder = 'https://discord.com/api/webhooks/...',
        webhook_btn_show = 'إظهار Webhook',
        webhook_btn_hide = 'إخفاء Webhook',
        webhook_btn_save = 'حفظ',
        webhook_btn_clear = 'مسح',
        webhook_invalid = 'رابط Webhook Discord غير صالح.',
        webhook_saved = 'تم حفظ Webhook Discord.',
        webhook_cleared = 'تم مسح Webhook Discord.',
        webhook_save_failed = 'تعذر حفظ Webhook Discord حاليا.',
        webhook_saving = 'جار الحفظ...',
        admin_groups_label = 'مجموعات الإدارة',
        admin_groups_desc = 'مجموعات يمكنها الوصول إلى قائمة الإشراف (مفصولة بفواصل). لا يمنح الوصول إلى خيارات الإدارة / Extended.',
        admin_groups_placeholder = 'admin, god, support',
        admin_groups_invalid = 'اسم مجموعة واحد أو أكثر غير صالح.',
        admin_groups_save_failed = 'تعذر حفظ مجموعات الإدارة حاليا.',
        settings_keybinds_mode_label = 'وضع اختصارات القوائم',
        settings_keybinds_mode_desc = 'يفتح القوائم عبر اختصارات لوحة مفاتيح قابلة للتخصيص من قائمة الإيقاف. افتراضياً: F9 لـ /report و F10 لـ /reports.',
        settings_keybinds_allow_commands_label = 'الإبقاء على الأوامر أيضاً',
        settings_keybinds_allow_commands_desc = 'يبقي /report و /reports متاحين إلى جانب الاختصارات.',
        settings_show_hud = 'إظهار HUD',
        settings_show_hud_desc = 'عرض الإحصائيات على الشاشة.',
        
        settings_hud_theme = 'سمة HUD',
        settings_hud_theme_desc = 'اختر النمط المرئي.',
        theme_modern = 'حديث',
        theme_heritage = 'قليدي',
        
        settings_hud_pos = 'الموقع',
        settings_hud_pos_desc = 'نقل أو إعادة تعيين الموقع.',
        btn_move_hud = 'نقل HUD',
        btn_save_hud_position = 'حفظ الموضع',
        btn_reset_hud = 'إعادة تعيين',
        
        action_cat_teleport = 'نقل فوري',
        action_cat_players = 'اللاعبين',
        action_cat_moderation = 'الإشراف',
        
        action_claim = 'استلام',
        action_join = 'انضمام',
        action_unclaim = 'ترك',
        action_close = 'إغلاق',
        action_reopen = 'إعادة فتح',
        action_delete = 'حذف',
        
        action_goto = 'الذهاب إلى',
        action_bring = 'إحضار',
        action_goto_creation = 'موقع التذكرة',
        
        action_revive = 'إنعاش',
        action_heal = 'علاج',
        action_freeze = 'تجميد',
        action_unfreeze = 'إلغاء التجميد',
        
        action_kick = 'طرد',
        
        status_read = 'قرأ اللاعب رسالتك.',
        status_sent = 'تم إرسال الرسالة، بانتظار قراءة اللاعب.',
        

        notification_frozen = 'تم تجميدك من قبل مسؤول.',
        notification_unfrozen = 'تم إلغاء تجميدك.',
        notification_teleport_return = 'تمت العودة للموقع السابق.',
        notification_no_return = 'لا يوجد موقع سابق للعودة إليه.',
        notification_healed = 'تم علاجك من قبل مسؤول.',
        notification_revived = 'تم إنعاشك من قبل مسؤول.',
        
        notification_you_healed = 'لقد عالجت %s',
        notification_you_revived = 'لقد أنعشت %s',
        notification_you_froze = 'لقد جمدت %s',
        notification_you_unfroze = 'لقد ألغيت تجميد %s',
        notification_teleport_success = 'تم النقل.',
        notification_cannot_kick_self = 'لا يمكنك طرد نفسك.',
        
        notification_new_message = 'رسالة جديدة في التذكرة #%s',
        notification_new_ticket = 'تذكرة جديدة #%s من %s',
        notification_ticket_claimed = 'تم استلام التذكرة.',
        notification_ticket_unclaimed = 'تم ترك التذكرة.',
        notification_player_offline = 'اللاعب غير متصل أو غير موجود.',
        notification_staff_access_denied = 'ليست لديك صلاحية لفتح قائمة بلاغات الطاقم.',

        notification_admin_bring = 'قام مسؤول بنقلك إليه.',
        notification_admin_kick = 'قام مسؤول بطردك.',
        notification_ticket_closed_by = 'تم إغلاق التذكرة بواسطة %s',
        notification_ticket_reopened_by = 'تم إعادة فتح التذكرة بواسطة %s',
        notification_ticket_taken_by = 'تم استلام التذكرة بواسطة %s',
        notification_ticket_unclaimed_by = 'تم ترك التذكرة بواسطة %s',
        
        label_custom_texts = 'نصوص مخصصة',
        desc_custom_texts = 'تعديل نصوص لوحة التحكم والقواعد والأوامر.',
        label_section_title = 'عنوان القسم',
        label_description = 'وصف القسم',
        label_rules_list = 'قائمة القواعد',
        btn_edit_rules = 'تعديل القواعد',
        btn_close_editor = 'إغلاق المحرر',
        btn_add = 'إضافة',
        btn_reset_default = 'إعادة تعيين الافتراضي',
        btn_save_changes = 'حفظ التغييرات',
        rules_saved = 'تم حفظ الإعدادات بنجاح!',
        rules_reset = 'تمت إعادة تعيين الإعدادات إلى الافتراضي.',
        found_bug = 'وجدت خطأ؟ أخبرنا:',
        settings_note_global = 'ملاحظة: اللغة والنصوص المخصصة هي إعدادات عالمية (تؤثر على الخادم بأكمله). خيارات HUD تؤثر عليك فقط.',
    },

    hud = {
        support_monitor = 'مراقب الدعم',
        ticket_status = 'حالة التذاكر',
        total = 'الإجمالي',
        inprogress = 'قيد المعالجة',
        waiting = 'انتظار',
    }
}

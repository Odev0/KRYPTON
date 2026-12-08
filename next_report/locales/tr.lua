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

NextReport.Locales['tr'] = {
    common = {
        load_more = 'Daha fazla yükle',
        loading = 'Yükleniyor...',
        load_older_messages = 'Eski mesajları yükle',
        gif_title = 'GIF',
        gif_search = 'Ara',
        gif_clear = 'Temizle',
        gif_popular = 'Popüler',
        gif_categories = 'Kategoriler',
        gif_close = 'Kapat',
        gif_type_gif = 'GIF',
        gif_type_sticker = 'Çıkartmalar',
        gif_send = 'Gönder',
        gif_loading = 'Yükleniyor...',
        gif_loading_more = 'Yükleniyor...',
        gif_load_more = 'Daha fazla yükle',
        gif_no_results = 'Sonuç bulunamadı',
        gif_error = "GIF'ler kullanılamıyor.",
        gif_powered = 'Klipy tarafından desteklenmektedir',
        confirmation = 'Onay',
        confirm = 'Onayla',
        cancel = 'İptal',
        app_title_next = 'NEXT',
        app_title_report = 'REPORT',
        subtitle_management = 'Bilet Yönetimi',
        subtitle_user = 'Bilet Desteği',
        command_hint_user = '/report',
        command_hint_admin = '/reports',
        command_hint = '/report',
        close_btn = '✖',
        close = 'Kapat',
        minimize = 'Küçült',
        restore = 'Geri yükle',
        send_attachment = 'Ek gönder',
        remove_attachment = 'Eki kaldır',
        take_screenshot = 'Ekran görüntüsü al',
        record_voice = 'Ses kaydet',
        tickets_title = 'BİLETLER',
        search_placeholder = 'Ara...',
        no_tickets = 'Aktif bir biletiniz yok.',
        no_messages = 'Henüz mesaj yok.',
        alt_mode_hint = 'Alt modu etkin: çıkmak için Alt tuşuna basın.',
        
        select_ticket_to_view = 'Konuşmayı görmek için bir bilet seçin',
        type_message_placeholder = 'Bir mesaj yaz...',
        
        today = "Bugün",
        yesterday = "Dün",
        me = "Ben",
        staff = "Ekip",
        support = "Destek",
        placeholder_claim_to_reply = "Yanıtlamak için bileti üstlenin.",
        
        toast_success = 'Başarılı',
        toast_error = 'Hata',
        toast_info = 'Bilgi',
        
        confirm_reset = 'Varsayılan kurallar sıfırlansın mı?',
        modal_attention = 'DİKKAT',
        modal_btn_understood = 'ANLAŞILDI',
    },

    status = {
        open = 'AÇIK',
        inprogress = 'İŞLENİYOR',
        closed = 'KAPALI',
    },

    report = {
        attachment_too_large_discord_limit = 'Görsel Discord için çok büyük (en fazla 5 MB).',
        attachment_processing_failed = 'Görsel hazırlanamadı.',
        upload_timeout = 'Görsel yüklemesinin süresi doldu. Lütfen tekrar deneyin.',
        upload_webhook_missing = "Discord webhook'u sunucuda yapılandırılmamış.",
        upload_webhook_invalid = "Discord webhook'u geçersiz veya reddedildi.",
        upload_rate_limited = 'Discord yüklemeleri geçici olarak sınırlıyor. Birkaç saniye sonra tekrar deneyin.',
        upload_transport_failed = 'Görsel aktarılamadı. Lütfen tekrar deneyin.',
        unsupported_attachment_type = 'Yalnızca görsel dosyalarına izin verilir.',
        capture_only = 'Yalnızca Capture ile alınan ekran görüntülerine izin verilir.',
        ticket_closed = 'Bu bilet kapalı.',
        not_claimed = 'Yanıt vermek için bileti sahiplenin.',
        not_allowed = 'Bu bilete yanıt verme yetkiniz yok.',
        cooldown = 'Başka bir mesaj göndermeden önce biraz bekle.',
        database_error = 'Mesaj kaydedilemedi.',
        voice_unavailable = 'Sesli mesajlar kullanılamıyor.',
        invalid_voice = 'Geçersiz veya çok büyük sesli mesaj.',
        timeout = 'Sunucu mesaj gönderimini onaylamadı.',
        load_failed = 'Konuşma yüklenemedi.',
        tab_create = 'OLUŞTUR',
        tab_my_tickets = 'BİLETLERİM',
        
        create_btn_start = 'BİLET AÇ',
        
        create_card_title = 'YENİ DESTEK BİLETİ',
        create_desc = 'Raporunuzu göndermek için aşağıdaki formu doldurun. Ekibimiz inceleyip sizinle en kısa sürede iletişime geçecektir.',
        
        form_subject = 'Ne oldu:',
        report_subject = 'Konu : %s',
        form_subject_placeholder = 'Hata, Soru, Şikayet...',
        form_description = 'Lütfen biraz daha fazla ayrıntı verin:',
        form_description_placeholder = 'Detayları buraya yazın...',
        
        btn_submit = 'GÖNDER',
        btn_sending = 'Gönderiliyor...',
        btn_sent = 'Gönderildi!',
        btn_error = 'Hata',
        
        guidelines_title = 'KURALLAR',
        guidelines_desc = 'Lütfen göndermeden önce bu adımları izleyin.',
        
        guide_1_title = 'ÖNCE KONTROL ET',
        guide_1_desc = 'Sorununuzun SSS veya Discord\'da çözülmediğinden emin olun.',
        guide_2_title = 'KANIT GEREKLİ',
        guide_2_desc = 'Oyuncu şikayetleri için video/görüntü kanıtı sağlamalısınız.',
        guide_3_title = 'BEKLEME SÜRESİ',
        guide_3_desc = 'Yetkililer gönüllüdür. Lütfen gönderdikten sonra sabırlı olun.',
        guide_4_title = 'SAYGILI OL',
        guide_4_desc = 'Küfürlü dil veya spam, destek sisteminden yasaklanmanıza neden olur.',
        guide_5_title = 'DETAY VER',
        guide_5_desc = 'Daha hızlı yardım için ilgili ID, zaman ve yer bilgilerini ekleyin.',
        
        commands_title = 'KOMUTLAR',
        
        error_subject_length = 'Konu en az 3 karakter olmalı',
        error_message_length = 'Mesaj en az 5 karakter olmalı',
        error_file_size_title = 'Dosya çok büyük',
        error_file_size_msg = 'Dosyanız 5 MB sınırını aşıyor.\nLütfen daha küçük bir dosya seçin.',
        attachment_error = 'Dosya boyutu çok yüksek (Maks. 5 MB)',
        screenshot_error = 'Ekran görüntüsü alınamadı',
        screenshot_success = 'Ekran görüntüsü eklendi',
        error_send_failed = 'Bilet gönderilemedi',
        message_not_sent = 'Mesaj gönderilemedi',
        error_upload_failed = 'Görsel yüklenemedi.',
        
        status_read = 'Mesajınız destek ekibi tarafından okundu.',
        status_sent = 'Mesajınız gönderildi, lütfen yanıt bekleyin.',
        
        privacy_disclaimer = 'Asla özel hayatınızla ilgili bilgi veya resim paylaşmayın.',
        
        btn_screenshot = 'Yakala',
        remove_screenshot = 'Yakalamayı kaldır',
        btn_choose_file = 'Dosya Seç',
        no_file_chosen = 'Dosya seçilmedi',
    },

    reports = {
        staff_mode_usage = 'Kullanım: /staffmode on|off',
        extended_staff_mode_requires = 'Staff modu için Next Report Extended gerekir.',
        reaction_requires_extended = 'Mesaj tepkileri için Next Report Extended gerekir.',
        reaction_claim_required = 'Tepki vermek için bileti sahiplenmelisiniz.',
        voice_unavailable = 'Sesli mesajlar kullanılamıyor.',
        invalid_voice = 'Geçersiz sesli mesaj.',
        create_ticket_failed = 'Bilet oluşturulamadı.',
        ticket_created = 'Bilet #%s başarıyla oluşturuldu.',
        extended_save_unavailable = 'Next Report Extended kullanılamıyor.',
        extended_save_failed = 'Extended ayarları kaydedilemedi.',
        extended_save_reaction_conversion_failed = 'Mevcut tepkiler seçilen stile dönüştürülemedi.',
        extended_save_success = 'Next Report Extended ayarları kaydedildi.',
        rules_config_too_large = 'Hata: Kural yapılandırması çok büyük.',
        no_coordinates_saved = 'Bu bilet için kayıtlı koordinat yok.',
        confirm_delete_conversation = 'Bu konuşma silinsin mi? Bu işlem geri alınamaz.',
        confirm_kick_player = 'Bu oyuncu oturumdan atılsın mı?',
        tab_all_tickets = 'TÜM BİLETLER',
        tab_staff_chat = 'STAFF SOHBETİ',
        tab_settings = 'AYARLAR',
        
        settings_language = 'DİL',
        settings_language_desc = 'Arayüz dili.',
        
        webhook_label = 'DISCORD WEBHOOK',
        webhook_desc = 'Reportlarda gönderilen ekran görüntülerini depolamak için Discord webhook bağlantınızı aşağıya yapıştırın. Bu bağlantı olmadan ekran görüntüsü gönderimi çalışmaz.',
        webhook_placeholder = 'https://discord.com/api/webhooks/...',
        webhook_btn_show = 'Webhook göster',
        webhook_btn_hide = 'Webhook gizle',
        webhook_btn_save = 'KAYDET',
        webhook_btn_clear = 'TEMİZLE',
        webhook_invalid = "Geçersiz Discord webhook URL'si.",
        webhook_saved = 'Discord webhook kaydedildi.',
        webhook_cleared = 'Discord webhook temizlendi.',
        webhook_save_failed = 'Discord webhook şu anda kaydedilemiyor.',
        webhook_saving = 'KAYDEDİLİYOR...',
        admin_groups_label = 'ADMIN GRUPLARI',
        admin_groups_desc = 'Moderasyon menüsüne erişmesine izin verilen grup adlarını virgülle ayırarak girin. Bu grupların üyeleri yönetici seçeneklerini ve Extended menüsünü göremez.',
        admin_groups_placeholder = 'admin, god, support',
        admin_groups_invalid = 'Bir veya daha fazla grup adı geçersiz.',
        admin_groups_save_failed = 'Admin grupları şu anda kaydedilemiyor.',
        settings_keybinds_mode_label = 'MENÜ KISAYOL MODU',
        settings_keybinds_mode_desc = 'Menüleri duraklatma menüsünden özelleştirilebilen kısayol tuşlarıyla açar. Varsayılan: /report için F9, /reports için F10.',
        settings_keybinds_allow_commands_label = 'KOMUTLARI DA ETKİN TUT',
        settings_keybinds_allow_commands_desc = 'Kısayollarla birlikte /report ve /reports komutlarını da kullanılabilir tutar.',
        settings_show_hud = 'HUD GÖSTER',
        settings_show_hud_desc = 'Ekranda istatistikleri göster.',
        
        settings_hud_theme = 'HUD TEMASI',
        settings_hud_theme_desc = 'Görsel stil seçin.',
        theme_modern = 'Modern',
        theme_heritage = 'Klasik',
        
        settings_hud_pos = 'POZİSYON',
        settings_hud_pos_desc = 'Pozisyonu taşı veya sıfırla.',
        btn_move_hud = "HUD'U TAŞI",
        btn_save_hud_position = 'KONUMU KAYDET',
        btn_reset_hud = 'SIFIRLA',
        
        action_cat_teleport = 'Işınlanma',
        action_cat_players = 'Oyuncular',
        action_cat_moderation = 'Moderasyon',
        
        action_claim = 'Üstlen',
        action_join = 'Katıl',
        action_unclaim = 'Bırak',
        action_close = 'Kapat',
        action_reopen = 'Yeniden Aç',
        action_delete = 'Sil',
        
        action_goto = 'Git',
        action_bring = 'Getir',
        action_goto_creation = 'Bilet Konumu',
        
        action_revive = 'Canlandır',
        action_heal = 'İyileştir',
        action_freeze = 'Dondur',
        action_unfreeze = 'Çöz',
        
        action_kick = 'At',
        
        status_read = 'Oyuncu mesajınızı okudu.',
        status_sent = 'Mesaj gönderildi, okunması bekleniyor.',
        

        notification_frozen = 'Bir yetkili tarafından donduruldunuz.',
        notification_unfrozen = 'Çözüldünüz.',
        notification_teleport_return = 'Önceki konuma dönüldü.',
        notification_no_return = 'Dönülecek konum yok.',
        notification_healed = 'Bir yetkili tarafından iyileştirildiniz.',
        notification_revived = 'Bir yetkili tarafından canlandırıldınız.',
        
        notification_you_healed = '%s iyileştirildi',
        notification_you_revived = '%s canlandırıldı',
        notification_you_froze = '%s donduruldu',
        notification_you_unfroze = '%s çözüldü',
        notification_teleport_success = 'Işınlandı.',
        notification_cannot_kick_self = 'Kendinizi atamazsınız.',
        
        notification_new_message = '#%s numaralı bilette yeni mesaj',
        notification_new_ticket = 'Yeni bilet #%s - %s',
        notification_ticket_claimed = 'Bilet üstlenildi.',
        notification_ticket_unclaimed = 'Bilet bırakıldı.',
        notification_player_offline = 'Oyuncu ÇEVRİMDIŞI veya bulunamadı.',
        notification_staff_access_denied = 'Staff report menüsünü açma izniniz yok.',

        notification_admin_bring = 'Bir yetkili sizi yanına çekti.',
        notification_admin_kick = 'Bir yetkili tarafından sunucudan atıldınız.',
        notification_ticket_closed_by = 'Bilet %s tarafından kapatıldı',
        notification_ticket_reopened_by = 'Bilet %s tarafından yeniden açıldı',
        notification_ticket_taken_by = 'Bilet %s tarafından alındı',
        notification_ticket_unclaimed_by = '%s tarafından bilet bırakıldı',

        label_custom_texts = 'ÖZEL METİNLER',
        desc_custom_texts = 'Kontrol paneli metnini, kuralları ve komutları değiştirin.',
        label_section_title = 'BÖLÜM BAŞLIĞI',
        label_description = 'BÖLÜM AÇIKLAMASI',
        label_rules_list = 'KURAL LİSTESİ',
        btn_edit_rules = 'KURALLARI DÜZENLE',
        btn_close_editor = 'DÜZENLEYİCİYİ KAPAT',
        btn_add = 'EKLE',
        btn_reset_default = 'VARSAYILANA SIFIRLA',
        btn_save_changes = 'DEĞİŞİKLİKLERİ KAYDET',
        rules_saved = 'Ayarlar başarıyla kaydedildi!',
        rules_reset = 'Ayarlar varsayılana sıfırlandı.',
        found_bug = 'Bir hata buldunuz mu? Bize bildirin:',
        settings_note_global = 'Not: Dil ve özel metinler Küresel ayarlardır (tüm sunucuyu etkiler). HUD seçenekleri sadece sizi etkiler.',
    },

    hud = {
        support_monitor = 'Destek Monitörü',
        ticket_status = 'Bilet Durumu',
        total = 'TOPLAM',
        inprogress = 'İŞLEMDE',
        waiting = 'BEKLEYEN',
    }
}

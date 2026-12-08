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

NextReport.Locales['ru'] = {
    common = {
        load_more = 'Загрузить ещё',
        loading = 'Загрузка...',
        load_older_messages = 'Загрузить более ранние сообщения',
        gif_title = 'GIF',
        gif_search = 'Поиск',
        gif_clear = 'Очистить',
        gif_popular = 'Популярные',
        gif_categories = 'Категории',
        gif_close = 'Закрыть',
        gif_type_gif = 'GIF',
        gif_type_sticker = 'Стикеры',
        gif_send = 'Отправить',
        gif_loading = 'Загрузка...',
        gif_loading_more = 'Загрузка...',
        gif_load_more = 'Загрузить ещё',
        gif_no_results = 'Нет результатов',
        gif_error = 'GIF недоступны.',
        gif_powered = 'При поддержке Klipy',
        confirmation = 'Подтверждение',
        confirm = 'Подтвердить',
        cancel = 'Отмена',
        app_title_next = 'NEXT',
        app_title_report = 'REPORT',
        subtitle_management = 'Модерация Тикетов',
        subtitle_user = 'Поддержка Тикетов',
        command_hint_user = '/report',
        command_hint_admin = '/reports',
        command_hint = '/report',
        close_btn = '✖',
        close = 'Закрыть',
        minimize = 'Свернуть',
        restore = 'Восстановить',
        send_attachment = 'Отправить вложение',
        remove_attachment = 'Удалить вложение',
        take_screenshot = 'Сделать скриншот',
        record_voice = 'Записать голосовое сообщение',
        tickets_title = 'ТИКЕТЫ',
        search_placeholder = 'Поиск...',
        no_tickets = 'У вас нет активных тикетов.',
        no_messages = 'Сообщений пока нет.',
        alt_mode_hint = 'Режим Alt включён: нажмите клавишу Alt, чтобы выйти.',
        
        select_ticket_to_view = 'Выберите тикет для просмотра переписки',
        type_message_placeholder = 'Введите сообщение...',
        
        today = "Сегодня",
        yesterday = "Вчера",
        me = "Я",
        staff = "Сотрудник",
        support = "Поддержка",
        placeholder_claim_to_reply = "Возьмите тикет, чтобы ответить.",
        
        toast_success = 'Успех',
        toast_error = 'Ошибка',
        toast_info = 'Инфо',
        
        confirm_reset = 'Сбросить правила по умолчанию?',
        modal_attention = 'ВНИМАНИЕ',
        modal_btn_understood = 'ПОНЯТНО',
    },

    status = {
        open = 'ОТКРЫТ',
        inprogress = 'В РАБОТЕ',
        closed = 'ЗАКРЫТ',
    },

    report = {
        attachment_too_large_discord_limit = 'Изображение слишком большое для Discord (максимум 5 МБ).',
        attachment_processing_failed = 'Не удалось подготовить изображение.',
        upload_timeout = 'Время ожидания загрузки изображения истекло. Попробуйте ещё раз.',
        upload_webhook_missing = 'Вебхук Discord не настроен на сервере.',
        upload_webhook_invalid = 'Вебхук Discord недействителен или отклонён.',
        upload_rate_limited = 'Discord временно ограничивает загрузки. Повторите попытку через несколько секунд.',
        upload_transport_failed = 'Не удалось передать изображение. Попробуйте ещё раз.',
        unsupported_attachment_type = 'Разрешены только изображения.',
        capture_only = 'Разрешены только скриншоты, сделанные через Capture.',
        ticket_closed = 'Этот тикет закрыт.',
        not_claimed = 'Возьмите тикет, чтобы ответить.',
        not_allowed = 'У вас нет права отвечать на этот тикет.',
        cooldown = 'Подождите немного перед отправкой следующего сообщения.',
        database_error = 'Не удалось сохранить сообщение.',
        voice_unavailable = 'Голосовые сообщения недоступны.',
        invalid_voice = 'Недействительное или слишком большое голосовое сообщение.',
        timeout = 'Сервер не подтвердил отправку сообщения.',
        load_failed = 'Не удалось загрузить переписку.',
        tab_create = 'СОЗДАТЬ',
        tab_my_tickets = 'МОИ ТИКЕТЫ',
        
        create_btn_start = 'СОЗДАТЬ ТИКЕТ',
        
        create_card_title = 'НОВЫЙ ТИКЕТ ПОДДЕРЖКИ',
        create_desc = 'Заполните форму ниже, чтобы отправить обращение. Наша команда рассмотрит его и свяжется с вами как можно скорее.',
        
        form_subject = 'Что произошло:',
        report_subject = 'Тема: %s',
        form_subject_placeholder = 'Баг, Вопрос, Жалоба...',
        form_description = 'Пожалуйста, предоставьте немного больше подробностей:',
        form_description_placeholder = 'Опишите детали здесь...',
        
        btn_submit = 'ОТПРАВИТЬ',
        btn_sending = 'Отправка...',
        btn_sent = 'Отправлено!',
        btn_error = 'Ошибка',
        
        guidelines_title = 'ПРАВИЛА',
        guidelines_desc = 'Пожалуйста, следуйте этим шагам перед отправкой.',
        
        guide_1_title = 'ПРОВЕРЬТЕ СНАЧАЛА',
        guide_1_desc = 'Убедитесь, что ответ на ваш вопрос есть в FAQ или Discord.',
        guide_2_title = 'ДОКАЗАТЕЛЬСТВА',
        guide_2_desc = 'Для жалоб на игроков нужны видео/фото доказательства.',
        guide_3_title = 'ВРЕМЯ ОЖИДАНИЯ',
        guide_3_desc = 'Команда работает добровольно. Пожалуйста, будьте терпеливы.',
        guide_4_title = 'БУДЬТЕ ВЕЖЛИВЫ',
        guide_4_desc = 'Оскорбления или спам приведут к бану в системе поддержки.',
        guide_5_title = 'УКАЖИТЕ ДЕТАЛИ',
        guide_5_desc = 'Укажите ID, время и место для быстрого решения.',
        
        commands_title = 'КОМАНДЫ',
        
        error_subject_length = 'Тема должна содержать минимум 3 символа',
        error_message_length = 'Сообщение должно содержать минимум 5 символов',
        error_file_size_title = 'Файл слишком большой',
        error_file_size_msg = 'Ваш файл превышает лимит 5 MB.\nПожалуйста, выберите файл меньшего размера.',
        attachment_error = 'Файл слишком большой (Макс. 5 МБ)',
        screenshot_error = 'Захват недоступен',
        screenshot_success = 'Снимок экрана добавлен',
        error_send_failed = 'Не удалось отправить тикет',
        message_not_sent = 'Сообщение не отправлено',
        error_upload_failed = 'Не удалось загрузить изображение.',
        
        status_read = 'Ваше сообщение прочитано поддержкой.',
        status_sent = 'Ваше сообщение отправлено, ожидайте ответа.',
        
        privacy_disclaimer = 'Никогда не раскрывайте информацию или изображения, касающиеся вашей частной жизни.',
        
        btn_screenshot = 'Снимок',
        remove_screenshot = 'Удалить снимок',
        btn_choose_file = 'Выбрать файл',
        no_file_chosen = 'Файл не выбран',
    },

    reports = {
        staff_mode_usage = 'Использование: /staffmode on|off',
        extended_staff_mode_requires = 'Для режима staff требуется Next Report Extended.',
        reaction_requires_extended = 'Реакции на сообщения требуют Next Report Extended.',
        reaction_claim_required = 'Чтобы поставить реакцию, возьмите тикет.',
        voice_unavailable = 'Голосовые сообщения недоступны.',
        invalid_voice = 'Недействительное голосовое сообщение.',
        create_ticket_failed = 'Не удалось создать тикет.',
        ticket_created = 'Тикет #%s успешно создан.',
        extended_save_unavailable = 'Next Report Extended недоступен.',
        extended_save_failed = 'Не удалось сохранить настройки Extended.',
        extended_save_reaction_conversion_failed = 'Не удалось преобразовать существующие реакции в выбранный стиль.',
        extended_save_success = 'Настройки Next Report Extended сохранены.',
        rules_config_too_large = 'Ошибка: конфигурация правил слишком большая.',
        no_coordinates_saved = 'Для этого тикета координаты не сохранены.',
        confirm_delete_conversation = 'Удалить этот чат? Это действие нельзя отменить.',
        confirm_kick_player = 'Исключить этого игрока из сессии?',
        tab_all_tickets = 'ВСЕ ТИКЕТЫ',
        tab_staff_chat = 'ЧАТ СОТРУДНИКОВ',
        tab_settings = 'НАСТРОЙКИ',
        
        settings_language = 'ЯЗЫК',
        settings_language_desc = 'Язык интерфейса.',
        
        webhook_label = 'DISCORD ВЕБХУК',
        webhook_desc = 'Вставьте ниже ссылку вашего Discord webhook для хранения скриншотов, отправленных в репортах. Без этой ссылки отправка скриншотов не будет работать.',
        webhook_placeholder = 'https://discord.com/api/webhooks/...',
        webhook_btn_show = 'Показать вебхук',
        webhook_btn_hide = 'Скрыть вебхук',
        webhook_btn_save = 'СОХРАНИТЬ',
        webhook_btn_clear = 'ОЧИСТИТЬ',
        webhook_invalid = 'Неверный URL вебхука Discord.',
        webhook_saved = 'Вебхук Discord сохранен.',
        webhook_cleared = 'Вебхук Discord очищен.',
        webhook_save_failed = 'Не удалось сохранить вебхук прямо сейчас.',
        webhook_saving = 'СОХРАНЕНИЕ...',
        admin_groups_label = 'ГРУППЫ АДМИНОВ',
        admin_groups_desc = 'Укажите названия групп, которым разрешён доступ к меню модерации (через запятую). Участники этих групп не увидят административные опции и меню Extended.',
        admin_groups_placeholder = 'admin, god, support',
        admin_groups_invalid = 'Одно или несколько названий групп недопустимы.',
        admin_groups_save_failed = 'Не удалось сохранить группы админов прямо сейчас.',
        settings_keybinds_mode_label = 'РЕЖИМ ГОРЯЧИХ КЛАВИШ МЕНЮ',
        settings_keybinds_mode_desc = 'Открывает меню через настраиваемые горячие клавиши в меню паузы. По умолчанию: F9 для /report, F10 для /reports.',
        settings_keybinds_allow_commands_label = 'ОСТАВИТЬ И КОМАНДЫ',
        settings_keybinds_allow_commands_desc = 'Оставляет /report и /reports доступными вместе с горячими клавишами.',
        settings_show_hud = 'ПОКАЗАТЬ HUD',
        settings_show_hud_desc = 'Отображать статистику на экране.',
        
        settings_hud_theme = 'ТЕМА HUD',
        settings_hud_theme_desc = 'Выбрать визуальный стиль.',
        theme_modern = 'Современный',
        theme_heritage = 'Классический',
        
        settings_hud_pos = 'ПОЗИЦИЯ',
        settings_hud_pos_desc = 'Переместить или сбросить позицию.',
        btn_move_hud = 'ПЕРЕМЕСТИТЬ HUD',
        btn_save_hud_position = 'СОХРАНИТЬ ПОЗИЦИЮ',
        btn_reset_hud = 'СБРОСИТЬ',
        
        action_cat_teleport = 'Телепорт',
        action_cat_players = 'Игроки',
        action_cat_moderation = 'Модерация',
        
        action_claim = 'Взять',
        action_join = 'Присоединиться',
        action_unclaim = 'Отказаться',
        action_close = 'Закрыть',
        action_reopen = 'Открыть',
        action_delete = 'Удалить',
        
        action_goto = 'К игроку',
        action_bring = 'К себе',
        action_goto_creation = 'К тикету',
        
        action_revive = 'Воскресить',
        action_heal = 'Лечить',
        action_freeze = 'Заморозить',
        action_unfreeze = 'Разморозить',
        
        action_kick = 'Кикнуть',
        
        status_read = 'Игрок прочитал ваше сообщение.',
        status_sent = 'Сообщение отправлено, ожидание прочтения игроком.',
        

        notification_frozen = 'Вы были заморожены администратором.',
        notification_unfrozen = 'Вы были разморожены.',
        notification_teleport_return = 'Вы вернулись на предыдущую позицию.',
        notification_no_return = 'Нет предыдущей позиции для возврата.',
        notification_healed = 'Вас вылечил администратор.',
        notification_revived = 'Вас воскресил администратор.',
        
        notification_you_healed = 'Вы вылечили %s',
        notification_you_revived = 'Вы воскресили %s',
        notification_you_froze = 'Вы заморозили %s',
        notification_you_unfroze = 'Вы разморозили %s',
        notification_teleport_success = 'Телепортирован.',
        notification_cannot_kick_self = 'Вы не можете кикнуть себя.',
        
        notification_new_message = 'Новое сообщение в тикете #%s',
        notification_new_ticket = 'Новый тикет #%s от %s',
        notification_ticket_claimed = 'Тикет взят.',
        notification_ticket_unclaimed = 'Тикет свободен.',
        notification_player_offline = 'Игрок ОФФЛАЙН или не найден.',
        notification_staff_access_denied = 'У вас нет доступа к меню staff reports.',

        notification_admin_bring = 'Администратор телепортировал вас к себе.',
        notification_admin_kick = 'Администратор кикнул вас.',
        notification_ticket_closed_by = 'Тикет закрыт пользователем %s',
        notification_ticket_reopened_by = 'Тикет повторно открыт пользователем %s',
        notification_ticket_taken_by = 'Тикет взят пользователем %s',
        notification_ticket_unclaimed_by = 'Тикет освобождён пользователем %s',

        label_custom_texts = 'ПОЛЬЗОВАТЕЛЬСКИЕ ТЕКСТЫ',
        desc_custom_texts = 'Измените текст панели управления, правила и команды.',
        label_section_title = 'ЗАГОЛОВОК РАЗДЕЛА',
        label_description = 'ОПИСАНИЕ РАЗДЕЛА',
        label_rules_list = 'СПИСОК ПРАВИЛ',
        btn_edit_rules = 'РЕДАКТИРОВАТЬ ПРАВИЛА',
        btn_close_editor = 'ЗАКРЫТЬ РЕДАКТОР',
        btn_add = 'ДОБАВИТЬ',
        btn_reset_default = 'СБРОСИТЬ ПО УМОЛЧАНИЮ',
        btn_save_changes = 'СОХРАНИТЬ ИЗМЕНЕНИЯ',
        rules_saved = 'Настройки успешно сохранены!',
        rules_reset = 'Настройки сброшены по умолчанию.',
        found_bug = 'Нашли ошибку? Дайте нам знать:',
        settings_note_global = 'Примечание: Язык и пользовательские тексты являются глобальными настройками (влияют на весь сервер). Опции HUD влияют только на вас.',
    },

    hud = {
        support_monitor = 'Мониторинг поддержки',
        ticket_status = 'Статус тикетов',
        total = 'ВСЕГО',
        inprogress = 'В РАБОТЕ',
        waiting = 'ОЖИДАЮТ',
    }
}

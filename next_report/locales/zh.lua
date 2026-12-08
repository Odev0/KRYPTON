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

NextReport.Locales['zh'] = {
    common = {
        load_more = '加载更多',
        loading = '加载中...',
        load_older_messages = '加载更早的消息',
        gif_title = 'GIF',
        gif_search = '搜索',
        gif_clear = '清除',
        gif_popular = '热门',
        gif_categories = '分类',
        gif_close = '关闭',
        gif_type_gif = 'GIF',
        gif_type_sticker = '贴纸',
        gif_send = '发送',
        gif_loading = '加载中...',
        gif_loading_more = '加载中...',
        gif_load_more = '加载更多',
        gif_no_results = '暂无结果',
        gif_error = 'GIF 暂不可用。',
        gif_powered = '由 Klipy 提供支持',
        confirmation = '确认',
        confirm = '确认',
        cancel = '取消',
        app_title_next = 'NEXT',
        app_title_report = 'REPORT',
        subtitle_management = '工单管理',
        subtitle_user = '工单支持',
        command_hint_user = '/report',
        command_hint_admin = '/reports',
        command_hint = '/report',
        close_btn = '\u{2716}',
        close = '关闭',
        minimize = '最小化',
        restore = '恢复',
        send_attachment = '发送附件',
        remove_attachment = '移除附件',
        take_screenshot = '截图',
        record_voice = '录音',
        tickets_title = '工单',
        search_placeholder = '搜索...',
        no_tickets = '您目前没有进行中的工单。',
        no_messages = '暂无消息。',
        alt_mode_hint = 'Alt 模式已启用：按 Alt 键退出。',
        
        select_ticket_to_view = '选择一个工单查看对话',
        type_message_placeholder = '输入消息...',
        
        today = "今天",
        yesterday = "昨天",
        me = "\u{6211}",
        staff = "员工",
        support = "\u{652f}\u{6301}",
        placeholder_claim_to_reply = "\u{8BA4}\u{9886}\u{5DE5}\u{5355}\u{540E}\u{5373}\u{53EF}\u{56DE}\u{590D}\u{3002}",
        toast_success = '成功',
        toast_error = '错误',
        toast_info = '信息',
        
        confirm_reset = '重置为默认规则？',
        modal_attention = '注意',
        modal_btn_understood = '明白了',
    },

    status = {
        open = '\u{5F00}\u{542F}',
        inprogress = '处理中',
        closed = '已关闭',
    },

    report = {
        attachment_too_large_discord_limit = '图片对 Discord 来说过大（最大 5 MB）。',
        attachment_processing_failed = '无法准备图片。',
        upload_timeout = '图片上传超时，请重试。',
        upload_webhook_missing = '服务器未配置 Discord Webhook。',
        upload_webhook_invalid = 'Discord Webhook 无效或被拒绝。',
        upload_rate_limited = 'Discord 暂时限制上传，请几秒后重试。',
        upload_transport_failed = '图片传输失败，请重试。',
        unsupported_attachment_type = '仅允许图片文件。',
        capture_only = '仅允许使用 Capture 截取的屏幕截图。',
        ticket_closed = '此工单已关闭。',
        not_claimed = '领取工单后才能回复。',
        not_allowed = '你无权回复此工单。',
        cooldown = '发送另一条消息前请稍候。',
        database_error = '消息无法保存。',
        voice_unavailable = '语音消息不可用。',
        invalid_voice = '语音消息无效或过大。',
        timeout = '服务器未确认消息发送。',
        load_failed = '无法加载对话。',
        tab_create = '创建',
        tab_my_tickets = '我的工单',
        
        create_btn_start = '开启工单',
        
        create_card_title = '新支持工单',
        create_desc = '请填写下面的表格以提交您的报告。我们的团队会进行审核，并尽快回复您。',
        
        form_subject = '发生了什么：',
        report_subject = '主题：%s',
        form_subject_placeholder = 'Bug, 问题, 举报玩家...',
        form_description = '请提供更多详细信息：',
        form_description_placeholder = '在此解释详细信息...',
        
        btn_submit = '提交',
        btn_sending = '发送中...',
        btn_sent = '已发送！',
        btn_error = '错误',
        
        guidelines_title = '规则',
        guidelines_desc = '提交前请遵循这些步骤。',
        
        guide_1_title = '首先检查',
        guide_1_desc = '确保您的问题尚未在常见问题解答或 Discord 中得到解答。',
        guide_2_title = '需要证据',
        guide_2_desc = '对于玩家举报，您必须提供视频/图片证据。',
        guide_3_title = '等待时间',
        guide_3_desc = '工作人员是志愿者。提交后请耐心等待。',
        guide_4_title = '保持尊重',
        guide_4_desc = '辱骂性语言或垃圾邮件将导致被禁止使用支持系统。',
        guide_5_title = '提供详细信息',
        guide_5_desc = '包含相关的 ID、时间和地点以便更快获得帮助。',
        
        commands_title = '指令',
        
        error_subject_length = '主题必须至少包含 3 个字符',
        error_message_length = '消息必须至少包含 5 个字符',
        error_file_size_title = '文件过大',
        error_file_size_msg = '您的文件超过了 5 MB 限制。\n请选择较小的文件。',
        attachment_error = '文件太大（最大 5 MB）',
        screenshot_error = '无法截图',
        screenshot_success = '已添加截图',
        error_send_failed = '发送工单失败',
        message_not_sent = '消息未发送',
        error_upload_failed = '无法上传图片。',
        
        status_read = '您的消息已被支持人员阅读。',
        status_sent = '您的消息已发送，请等待回复。',
        
        privacy_disclaimer = '切勿透露与您的私生活有关的信息或图片。',
        
        btn_screenshot = '截图',
        remove_screenshot = '删除截图',
        btn_choose_file = '选择文件',
        no_file_chosen = '未选择文件',
    },

    reports = {
        staff_mode_usage = '用法：/staffmode on|off',
        extended_staff_mode_requires = 'Staff 模式需要 Next Report Extended。',
        reaction_requires_extended = '消息反应功能需要 Next Report Extended。',
        reaction_claim_required = '领取工单后才能添加反应。',
        voice_unavailable = '语音消息不可用。',
        invalid_voice = '语音消息无效。',
        create_ticket_failed = '无法创建工单。',
        ticket_created = '工单 #%s 创建成功。',
        extended_save_unavailable = 'Next Report Extended 不可用。',
        extended_save_failed = '无法保存 Extended 设置。',
        extended_save_reaction_conversion_failed = '无法将现有反应转换为所选样式。',
        extended_save_success = 'Next Report Extended 设置已保存。',
        rules_config_too_large = '错误：规则配置过大。',
        no_coordinates_saved = '此工单没有保存坐标。',
        confirm_delete_conversation = '确定要删除此对话吗？此操作无法撤销。',
        confirm_kick_player = '确定要将该玩家踢出本次会话吗？',
        tab_all_tickets = '所有工单',
        tab_staff_chat = '员工聊天',
        tab_settings = '设置',
        
        settings_language = '语言',
        settings_language_desc = '界面语言。',
        
        webhook_label = 'DISCORD WEBHOOK',
        webhook_desc = '请在下方粘贴你的 Discord Webhook 链接，用于存储在举报中发送的截图。没有这个链接，截图发送将无法使用。',
        webhook_placeholder = 'https://discord.com/api/webhooks/...',
        webhook_btn_show = '显示 Webhook',
        webhook_btn_hide = '隐藏 Webhook',
        webhook_btn_save = '保存',
        webhook_btn_clear = '清空',
        webhook_invalid = 'Discord Webhook URL 无效。',
        webhook_saved = 'Discord Webhook 已保存。',
        webhook_cleared = 'Discord Webhook 已清空。',
        webhook_save_failed = '暂时无法保存 Discord Webhook。',
        webhook_saving = '保存中...',
        admin_groups_label = '管理组',
        admin_groups_desc = '可访问审核菜单的群组（以逗号分隔）。不会提供管理选项 / Extended 菜单的访问权限。',
        admin_groups_placeholder = 'admin, god, support',
        admin_groups_invalid = '一个或多个群组名称无效。',
        admin_groups_save_failed = '暂时无法保存管理组。',
        settings_keybinds_mode_label = '菜单快捷键模式',
        settings_keybinds_mode_desc = '通过暂停菜单中可自定义的快捷键打开菜单。默认：F9 对应 /report，F10 对应 /reports。',
        settings_keybinds_allow_commands_label = '同时保留命令',
        settings_keybinds_allow_commands_desc = '启用快捷键的同时，仍保留 /report 和 /reports 命令。',
        settings_show_hud = '显示 HUD',
        settings_show_hud_desc = '在屏幕上显示统计信息。',
        
        settings_hud_theme = 'HUD 主题',
        settings_hud_theme_desc = '选择视觉风格。',
        theme_modern = '现代',
        theme_heritage = '经典',
        
        settings_hud_pos = '位置',
        settings_hud_pos_desc = '移动或重置位置。',
        btn_move_hud = '移动 HUD',
        btn_save_hud_position = '保存位置',
        btn_reset_hud = '重置',
        
        action_cat_teleport = '传送',
        action_cat_players = '玩家',
        action_cat_moderation = '管理',
        
        action_claim = '认领',
        action_join = '加入',
        action_unclaim = '放弃',
        action_close = '关闭',
        action_reopen = '重新开启',
        action_delete = '删除',
        
        action_goto = '传送到',
        action_bring = '传送过来',
        action_goto_creation = '工单位置',
        
        action_revive = '复活',
        action_heal = '治疗',
        action_freeze = '冻结',
        action_unfreeze = '解冻',
        
        action_kick = '踢出',
        
        status_read = '玩家已阅读您的消息。',
        status_sent = '消息已发送，等待玩家阅读。',
        

        notification_frozen = '您已被管理员冻结。',
        notification_unfrozen = '您已被解冻。',
        notification_teleport_return = '返回先前位置。',
        notification_no_return = '没有位置可返回。',
        notification_healed = '您已被管理员治疗。',
        notification_revived = '您已被管理员复活。',
        
        notification_you_healed = '您治疗了 %s',
        notification_you_revived = '您复活了 %s',
        notification_you_froze = '您冻结了 %s',
        notification_you_unfroze = '您解冻了 %s',
        notification_teleport_success = '已传送。',
        notification_cannot_kick_self = '您不能踢出自己。',
        
        notification_new_message = '工单 #%s 有新消息',
        notification_new_ticket = '来自 %s 的新工单 #%s',
        notification_ticket_claimed = '工单已认领。',
        notification_ticket_unclaimed = '工单已放弃。',
        notification_player_offline = '玩家离线或未找到。',
        notification_staff_access_denied = '你没有权限打开 staff reports 菜单。',

        notification_admin_bring = '管理员将您传送了过去。',
        notification_admin_kick = '管理员将您踢出。',
        notification_ticket_closed_by = '工单由 %s 关闭',
        notification_ticket_reopened_by = '工单由 %s 重新开启',
        notification_ticket_taken_by = '工单由 %s 认领',
        notification_ticket_unclaimed_by = '工单由 %s 放弃',
        
        label_custom_texts = '自定义文本',
        desc_custom_texts = '修改面板文本、规则和命令。',
        label_section_title = '板块标题',
        label_description = '板块描述',
        label_rules_list = '规则列表',
        btn_edit_rules = '编辑规则',
        btn_close_editor = '关闭编辑器',
        btn_add = '添加',
        btn_reset_default = '重置为默认',
        btn_save_changes = '保存更改',
        rules_saved = '设置已成功保存！',
        rules_reset = '设置已重置为默认。',
        found_bug = '发现错误？告诉我们：',
        settings_note_global = '注意：语言和自定义文本是全局设置（影响整个服务器）。HUD选项仅影响您。',
    },

    hud = {
        support_monitor = '支持监控',
        ticket_status = '工单状态',
        total = '总计',
        inprogress = '处理中',
        waiting = '等待中',
    }
}

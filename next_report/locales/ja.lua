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

NextReport.Locales['ja'] = {
    common = {
        load_more = 'さらに読み込む',
        loading = '読み込み中...',
        load_older_messages = '古いメッセージを読み込む',
        gif_title = 'GIF',
        gif_search = '検索',
        gif_clear = 'クリア',
        gif_popular = '人気',
        gif_categories = 'カテゴリ',
        gif_close = '閉じる',
        gif_type_gif = 'GIF',
        gif_type_sticker = 'ステッカー',
        gif_send = '送信',
        gif_loading = '読み込み中...',
        gif_loading_more = '読み込み中...',
        gif_load_more = 'さらに読み込む',
        gif_no_results = '結果がありません',
        gif_error = 'GIFを利用できません。',
        gif_powered = 'Klipy 提供',
        confirmation = '確認',
        confirm = '確認',
        cancel = 'キャンセル',
        app_title_next = 'NEXT',
        app_title_report = 'REPORT',
        subtitle_management = 'チケット管理',
        subtitle_user = 'チケットサポート',
        command_hint_user = '/report',
        command_hint_admin = '/reports',
        command_hint = '/report',
        close_btn = '✖',
        close = '閉じる',
        minimize = '最小化',
        restore = '元に戻す',
        send_attachment = '添付ファイルを送信',
        remove_attachment = '添付ファイルを削除',
        take_screenshot = 'スクリーンショットを撮る',
        record_voice = '音声を録音',
        tickets_title = 'チケット',
        search_placeholder = '検索...',
        no_tickets = '現在進行中のチケットはありません。',
        no_messages = 'まだメッセージはありません。',
        alt_mode_hint = 'Altモードが有効です。終了するにはAltキーを押してください。',
        
        select_ticket_to_view = 'チケットを選択して会話を表示',
        type_message_placeholder = 'メッセージを入力...',
        
        today = "今日",
        yesterday = "昨日",
        me = "自分",
        staff = "スタッフ",
        support = "サポート",
        placeholder_claim_to_reply = "チケットを担当すると返信できます。",
        
        toast_success = '成功',
        toast_error = 'エラー',
        toast_info = '情報',
        
        confirm_reset = 'ルールをデフォルトにリセットしますか？',
        modal_attention = '注意',
        modal_btn_understood = '了解',
    },

    status = {
        open = 'オープン',
        inprogress = '対応中',
        closed = 'クローズ',
    },

    report = {
        attachment_too_large_discord_limit = '画像が Discord の上限を超えています（最大 5 MB）。',
        attachment_processing_failed = '画像を準備できませんでした。',
        upload_timeout = '画像のアップロードがタイムアウトしました。もう一度お試しください。',
        upload_webhook_missing = 'Discord Webhook がサーバーに設定されていません。',
        upload_webhook_invalid = 'Discord Webhook が無効か、拒否されました。',
        upload_rate_limited = 'Discord が一時的にアップロードを制限しています。数秒後にもう一度お試しください。',
        upload_transport_failed = '画像の転送に失敗しました。もう一度お試しください。',
        unsupported_attachment_type = '画像ファイルのみ使用できます。',
        capture_only = 'Capture で撮影したスクリーンショットのみ使用できます。',
        ticket_closed = 'このチケットは閉じられています。',
        not_claimed = '返信するにはチケットを担当してください。',
        not_allowed = 'このチケットに返信する権限がありません。',
        cooldown = '別のメッセージを送る前に少しお待ちください。',
        database_error = 'メッセージを保存できませんでした。',
        voice_unavailable = 'ボイスメッセージは利用できません。',
        invalid_voice = '無効または大きすぎるボイスメッセージです。',
        timeout = 'サーバーがメッセージの送信を確認しませんでした。',
        load_failed = '会話を読み込めませんでした。',
        tab_create = '作成',
        tab_my_tickets = '自分のチケット',
        
        create_btn_start = 'チケットを開く',
        
        create_card_title = '新規サポートチケット',
        create_desc = '以下のフォームに入力して報告を送信してください。チームが確認し、できるだけ早くご連絡します。',
        
        form_subject = '何が起きたか：',
        report_subject = '件名: %s',
        form_subject_placeholder = 'バグ, 質問, プレイヤー報告...',
        form_description = 'もう少し詳しい内容を入力してください：',
        form_description_placeholder = '詳細をここに記入...',
        
        btn_submit = '送信',
        btn_sending = '送信中...',
        btn_sent = '送信完了！',
        btn_error = 'エラー',
        
        guidelines_title = 'ガイドライン',
        guidelines_desc = '送信前に以下の手順に従ってください。',
        
        guide_1_title = 'まずは確認',
        guide_1_desc = 'FAQやDiscordで回答済みでないか確認してください。',
        guide_2_title = '証拠が必要',
        guide_2_desc = 'プレイヤー報告には動画/画像の証拠が必要です。',
        guide_3_title = '待ち時間',
        guide_3_desc = 'スタッフはボランティアです。送信後はお待ちください。',
        guide_4_title = '敬意を払う',
        guide_4_desc = '暴言やスパムはサポートシステムの利用禁止につながります。',
        guide_5_title = '詳細を提供',
        guide_5_desc = 'ID、時間、場所を含めると迅速な対応が可能です。',
        
        commands_title = 'コマンド',
        
        error_subject_length = '件名は3文字以上である必要があります',
        error_message_length = 'メッセージは5文字以上である必要があります',
        error_file_size_title = 'ファイルが大きすぎます',
        error_file_size_msg = 'ファイルが 5 MB の上限を超えています。\nより小さいファイルを選んでください。',
        attachment_error = 'ファイルが大きすぎます（最大 5 MB）',
        screenshot_error = 'キャプチャできません',
        screenshot_success = 'スクリーンショットを追加しました',
        error_send_failed = 'チケット送信失敗',
        message_not_sent = 'メッセージを送信できませんでした',
        error_upload_failed = '画像をアップロードできませんでした。',
        
        status_read = 'メッセージはサポートによって既読になりました。',
        status_sent = 'メッセージが送信されました。返信をお待ちください。',
        
        privacy_disclaimer = '私生活に関連する情報や画像を決して開示しないでください。',
        
        btn_screenshot = 'キャプチャ',
        remove_screenshot = 'キャプチャを削除',
        btn_choose_file = 'ファイルを選択',
        no_file_chosen = 'ファイルが選択されていません',
    },

    reports = {
        staff_mode_usage = '使用方法: /staffmode on|off',
        extended_staff_mode_requires = 'スタッフモードには Next Report Extended が必要です。',
        reaction_requires_extended = 'メッセージリアクションには Next Report Extended が必要です。',
        reaction_claim_required = 'リアクションするにはチケットを担当してください。',
        voice_unavailable = 'ボイスメッセージは利用できません。',
        invalid_voice = '無効なボイスメッセージです。',
        create_ticket_failed = 'チケットを作成できませんでした。',
        ticket_created = 'チケット #%s を作成しました。',
        extended_save_unavailable = 'Next Report Extended は利用できません。',
        extended_save_failed = 'Extended の設定を保存できませんでした。',
        extended_save_reaction_conversion_failed = '既存のリアクションを選択したスタイルに変換できませんでした。',
        extended_save_success = 'Next Report Extended の設定を保存しました。',
        rules_config_too_large = 'エラー: ルール設定が大きすぎます。',
        no_coordinates_saved = 'このチケットには保存された座標がありません。',
        confirm_delete_conversation = 'この会話を削除しますか？この操作は取り消せません。',
        confirm_kick_player = 'このプレイヤーをセッションから退出させますか？',
        tab_all_tickets = '全チケット',
        tab_staff_chat = 'スタッフチャット',
        tab_settings = '設定',
        
        settings_language = '言語',
        settings_language_desc = 'インターフェース言語。',
        
        webhook_label = 'DISCORD WEBHOOK',
        webhook_desc = '下に Discord Webhook のリンクを貼り付けてください。report で送信されたスクリーンショットの保存に使用されます。このリンクがないとスクリーンショット送信は機能しません。',
        webhook_placeholder = 'https://discord.com/api/webhooks/...',
        webhook_btn_show = 'Webhookを表示',
        webhook_btn_hide = 'Webhookを非表示',
        webhook_btn_save = '保存',
        webhook_btn_clear = 'クリア',
        webhook_invalid = 'Discord Webhook URL が無効です。',
        webhook_saved = 'Discord Webhook を保存しました。',
        webhook_cleared = 'Discord Webhook をクリアしました。',
        webhook_save_failed = '今は Discord Webhook を保存できません。',
        webhook_saving = '保存中...',
        admin_groups_label = '管理グループ',
        admin_groups_desc = 'モデレーションメニューにアクセスできるグループ（カンマ区切り）。管理者 / Extended オプションへのアクセスは付与されません。',
        admin_groups_placeholder = 'admin, god, support',
        admin_groups_invalid = '1つ以上のグループ名が無効です。',
        admin_groups_save_failed = '現在は管理グループを保存できません。',
        settings_keybinds_mode_label = 'メニューキー操作モード',
        settings_keybinds_mode_desc = 'ポーズメニューで変更できるキー操作でメニューを開きます。初期設定: /report は F9、/reports は F10。',
        settings_keybinds_allow_commands_label = 'コマンドも有効にする',
        settings_keybinds_allow_commands_desc = 'キー操作を使っている間も /report と /reports を使えるようにします。',
        settings_show_hud = 'HUDを表示',
        settings_show_hud_desc = '画面に統計を表示します。',
        
        settings_hud_theme = 'HUDテーマ',
        settings_hud_theme_desc = '視覚スタイルを選択。',
        theme_modern = 'モダン',
        theme_heritage = 'クラシック',
        
        settings_hud_pos = '位置',
        settings_hud_pos_desc = '位置を移動またはリセット。',
        btn_move_hud = 'HUDを移動',
        btn_save_hud_position = '位置を保存',
        btn_reset_hud = 'リセット',
        
        action_cat_teleport = 'テレポート',
        action_cat_players = 'プレイヤー',
        action_cat_moderation = 'モデレーション',
        
        action_claim = '担当する',
        action_join = '参加する',
        action_unclaim = '担当解除',
        action_close = 'クローズ',
        action_reopen = '再オープン',
        action_delete = '削除',
        
        action_goto = '行く',
        action_bring = '呼ぶ',
        action_goto_creation = 'チケット位置',
        
        action_revive = '蘇生',
        action_heal = '回復',
        action_freeze = '凍結',
        action_unfreeze = '解凍',
        
        action_kick = 'キック',
        
        status_read = 'プレイヤーがメッセージを読みました。',
        status_sent = 'メッセージ送信済み、プレイヤーの確認待ち。',
        

        notification_frozen = '管理者によって凍結されました。',
        notification_unfrozen = '解凍されました。',
        notification_teleport_return = '元の位置に戻りました。',
        notification_no_return = '戻る位置がありません。',
        notification_healed = '管理者によって回復されました。',
        notification_revived = '管理者によって蘇生されました。',
        
        notification_you_healed = '%s を回復しました',
        notification_you_revived = '%s を蘇生しました',
        notification_you_froze = '%s を凍結しました',
        notification_you_unfroze = '%s を解凍しました',
        notification_teleport_success = 'テレポートしました。',
        notification_cannot_kick_self = '自分をキックすることはできません。',
        
        notification_new_message = 'チケット #%s に新しいメッセージ',
        notification_new_ticket = '新規チケット #%s (%s)',
        notification_ticket_claimed = 'チケットを担当しました。',
        notification_ticket_unclaimed = 'チケットの担当を解除しました。',
        notification_player_offline = 'プレイヤーはオフラインか見つかりません。',
        notification_staff_access_denied = 'スタッフ用 reports メニューを開く権限がありません。',

        notification_admin_bring = '管理者があなたを呼びました。',
        notification_admin_kick = '管理者によってキックされました。',
        notification_ticket_closed_by = 'チケットは %s によって閉じられました',
        notification_ticket_reopened_by = 'チケットは %s によって再開されました',
        notification_ticket_taken_by = 'チケットは %s によって担当されました',
        notification_ticket_unclaimed_by = 'チケットは %s によって担当解除されました',
        
        label_custom_texts = 'カスタムテキスト',
        desc_custom_texts = 'ダッシュボードのテキスト、ルール、コマンドを変更します。',
        label_section_title = 'セクションのタイトル',
        label_description = 'セクションの説明',
        label_rules_list = 'ルール一覧',
        btn_edit_rules = 'ルールを編集',
        btn_close_editor = 'エディターを閉じる',
        btn_add = '追加',
        btn_reset_default = 'デフォルトにリセット',
        btn_save_changes = '変更を保存',
        rules_saved = '設定を正常に保存しました！',
        rules_reset = '設定をデフォルトにリセットしました。',
        found_bug = 'バグを見つけましたか？私たちに知らせてください：',
        settings_note_global = '注：言語とカスタムテキストはグローバル設定です（サーバー全体に影響します）。HUDオプションはあなたにのみ影響します。',
    },

    hud = {
        support_monitor = 'サポートモニター',
        ticket_status = 'チケット状況',
        total = '合計',
        inprogress = '対応中',
        waiting = '待機中',
    }
}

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

NextReport.Locales['es'] = {
    common = {
        load_more = 'Cargar más',
        loading = 'Cargando...',
        load_older_messages = 'Cargar mensajes anteriores',
        gif_title = 'GIF',
        gif_search = 'Buscar',
        gif_clear = 'Borrar',
        gif_popular = 'Populares',
        gif_categories = 'Categorías',
        gif_close = 'Cerrar',
        gif_type_gif = 'GIF',
        gif_type_sticker = 'Stickers',
        gif_send = 'Enviar',
        gif_loading = 'Cargando...',
        gif_loading_more = 'Cargando...',
        gif_load_more = 'Cargar más',
        gif_no_results = 'Sin resultados',
        gif_error = 'Los GIF no están disponibles.',
        gif_powered = 'Con tecnología de Klipy',
        confirmation = 'Confirmación',
        confirm = 'Confirmar',
        cancel = 'Cancelar',
        app_title_next = 'NEXT',
        app_title_report = 'REPORT',
        subtitle_management = 'Moderación de Tickets',
        subtitle_user = 'Soporte de Tickets',
        command_hint_user = '/report',
        command_hint_admin = '/reports',
        command_hint = '/report',
        close_btn = '✖',
        close = 'Cerrar',
        minimize = 'Minimizar',
        restore = 'Restaurar',
        send_attachment = 'Enviar archivo adjunto',
        remove_attachment = 'Eliminar archivo adjunto',
        take_screenshot = 'Tomar captura',
        record_voice = 'Grabar voz',
        tickets_title = 'TICKETS',
        search_placeholder = 'Buscar...',
        no_tickets = 'No tienes ningún ticket activo.',
        no_messages = 'Aún no hay mensajes.',
        alt_mode_hint = 'Modo Alt activado: pulsa la tecla Alt para salir.',
        
        select_ticket_to_view = 'Selecciona un ticket para ver la conversación',
        type_message_placeholder = 'Escribe un mensaje...',
        
        today = "Hoy",
        yesterday = "Ayer",
        me = "Yo",
        staff = "Personal",
        support = "Soporte",
        placeholder_claim_to_reply = "Reclama el ticket para responder.",
        
        toast_success = 'Éxito',
        toast_error = 'Error',
        toast_info = 'Info',
        
        confirm_reset = '¿Restablecer las reglas por defecto?',
        modal_attention = 'ATENCIÓN',
        modal_btn_understood = 'ENTENDIDO',
    },

    status = {
        open = 'ABIERTO',
        inprogress = 'EN PROGRESO',
        closed = 'CERRADO',
    },

    report = {
        attachment_too_large_discord_limit = 'La imagen es demasiado grande para Discord (máximo 5 MB).',
        attachment_processing_failed = 'No se ha podido preparar la imagen.',
        upload_timeout = 'La carga de la imagen ha caducado. Inténtalo de nuevo.',
        upload_webhook_missing = 'El webhook de Discord no está configurado en el servidor.',
        upload_webhook_invalid = 'El webhook de Discord no es válido o ha sido rechazado.',
        upload_rate_limited = 'Discord está limitando temporalmente las cargas. Inténtalo de nuevo en unos segundos.',
        upload_transport_failed = 'La transferencia de la imagen ha fallado. Inténtalo de nuevo.',
        unsupported_attachment_type = 'Solo se permiten archivos de imagen.',
        capture_only = 'Solo se permiten capturas tomadas con Capture.',
        ticket_closed = 'Este ticket está cerrado.',
        not_claimed = 'Reclama el ticket para responder.',
        not_allowed = 'No tienes permiso para responder a este ticket.',
        cooldown = 'Espera un momento antes de enviar otro mensaje.',
        database_error = 'No se ha podido guardar el mensaje.',
        voice_unavailable = 'Los mensajes de voz no están disponibles.',
        invalid_voice = 'Mensaje de voz no válido o demasiado grande.',
        timeout = 'El servidor no confirmó el envío del mensaje.',
        load_failed = 'No se ha podido cargar la conversación.',
        tab_create = 'CREAR',
        tab_my_tickets = 'MIS TICKETS',
        
        create_btn_start = 'ABRIR UN TICKET',
        
        create_card_title = 'NUEVO TICKET DE SOPORTE',
        create_desc = 'Completa el formulario a continuación para enviar tu reporte. Nuestro equipo lo revisará y se pondrá en contacto contigo lo antes posible.',
        
        form_subject = 'Qué ocurrió:',
        report_subject = 'Asunto: %s',
        form_subject_placeholder = 'Bug, Pregunta, Reporte...',
        form_description = 'Proporciona un poco más de detalles:',
        form_description_placeholder = 'Explica los detalles aquí...',
        
        btn_submit = 'ENVIAR',
        btn_sending = 'Enviando...',
        btn_sent = '¡Enviado!',
        btn_error = 'Error',
        
        guidelines_title = 'REGLAS',
        guidelines_desc = 'Por favor, sigue estos pasos antes de enviar un ticket.',
        
        guide_1_title = 'VERIFICAR PRIMERO',
        guide_1_desc = 'Asegúrate de que tu problema no esté ya resuelto en la FAQ o Discord.',
        guide_2_title = 'PRUEBA REQUERIDA',
        guide_2_desc = 'Para reportes de jugadores, debes proporcionar prueba en video/imagen.',
        guide_3_title = 'TIEMPO DE ESPERA',
        guide_3_desc = 'El staff es voluntario. Por favor, ten paciencia después de enviar el ticket.',
        guide_4_title = 'SÉ RESPETUOSO',
        guide_4_desc = 'El lenguaje abusivo o spam resultará en un ban del sistema de soporte.',
        guide_5_title = 'DA DETALLES',
        guide_5_desc = 'Incluye IDs, horas y lugares relevantes para una ayuda más rápida.',
        
        commands_title = 'COMANDOS',
        
        error_subject_length = 'El asunto debe tener al menos 3 caracteres',
        error_message_length = 'El mensaje debe tener al menos 5 caracteres',
        error_file_size_title = 'Archivo demasiado grande',
        error_file_size_msg = 'Tu archivo excede el límite de 5 MB.\nPor favor, elige uno más pequeño.',
        attachment_error = 'Archivo demasiado grande (máx. 5 MB)',
        screenshot_error = 'Captura no disponible',
        screenshot_success = 'Captura añadida',
        error_send_failed = 'Fallo al enviar el ticket',
        message_not_sent = 'Mensaje no enviado',
        error_upload_failed = 'No se pudo subir la imagen.',
        
        status_read = 'Tu mensaje ha sido leído por el soporte.',
        status_sent = 'Tu mensaje ha sido enviado, por favor espera una respuesta.',
        
        privacy_disclaimer = 'Nunca compartas información o imágenes relacionadas con tu vida privada.',
        
        btn_screenshot = 'Captura',
        remove_screenshot = 'Eliminar captura',
        btn_choose_file = 'Elegir archivo',
        no_file_chosen = 'Ningún archivo seleccionado',
    },

    reports = {
        staff_mode_usage = 'Uso: /staffmode on|off',
        extended_staff_mode_requires = 'El modo staff requiere Next Report Extended.',
        reaction_requires_extended = 'Las reacciones de mensajes requieren Next Report Extended.',
        reaction_claim_required = 'Debes reclamar el ticket para reaccionar.',
        voice_unavailable = 'Los mensajes de voz no están disponibles.',
        invalid_voice = 'Mensaje de voz no válido.',
        create_ticket_failed = 'No se ha podido crear el ticket.',
        ticket_created = 'Ticket #%s creado correctamente.',
        extended_save_unavailable = 'Next Report Extended no está disponible.',
        extended_save_failed = 'No se han podido guardar los ajustes de Extended.',
        extended_save_reaction_conversion_failed = 'No se han podido convertir las reacciones existentes al estilo seleccionado.',
        extended_save_success = 'Ajustes de Next Report Extended guardados.',
        rules_config_too_large = 'Error: la configuración de reglas es demasiado grande.',
        no_coordinates_saved = 'No hay coordenadas guardadas para este ticket.',
        confirm_delete_conversation = '¿Eliminar esta conversación? Esta acción no se puede deshacer.',
        confirm_kick_player = '¿Expulsar a este jugador de la sesión?',
        tab_all_tickets = 'TODOS LOS TICKETS',
        tab_staff_chat = 'CHAT DEL STAFF',
        tab_settings = 'AJUSTES',
        
        settings_language = 'IDIOMA',
        settings_language_desc = 'Idioma de la interfaz.',
        
        webhook_label = 'WEBHOOK DISCORD',
        webhook_desc = 'Pega abajo el enlace de tu webhook de Discord para almacenar las capturas enviadas en los reports. Sin este enlace, el envío de capturas no funcionará.',
        webhook_placeholder = 'https://discord.com/api/webhooks/...',
        webhook_btn_show = 'Mostrar webhook',
        webhook_btn_hide = 'Ocultar webhook',
        webhook_btn_save = 'GUARDAR',
        webhook_btn_clear = 'BORRAR',
        webhook_invalid = 'URL del webhook de Discord inválida.',
        webhook_saved = 'Webhook de Discord guardado.',
        webhook_cleared = 'Webhook de Discord vaciado.',
        webhook_save_failed = 'No se puede guardar el webhook ahora.',
        webhook_saving = 'GUARDANDO...',
        admin_groups_label = 'GRUPOS ADMIN',
        admin_groups_desc = 'Grupos con acceso al menú de moderación (separados por comas). No da acceso a las opciones admin / Extended.',
        admin_groups_placeholder = 'admin, god, support',
        admin_groups_invalid = 'Uno o varios nombres de grupo no son válidos.',
        admin_groups_save_failed = 'No se pueden guardar los grupos admin en este momento.',
        settings_keybinds_mode_label = 'MODO DE ATAJOS DEL MENÚ',
        settings_keybinds_mode_desc = 'Abre los menús con atajos de teclado personalizables desde el menú de pausa. Por defecto: F9 para /report y F10 para /reports.',
        settings_keybinds_allow_commands_label = 'MANTENER LOS COMANDOS',
        settings_keybinds_allow_commands_desc = 'Mantiene /report y /reports disponibles junto con los atajos.',
        settings_show_hud = 'MOSTRAR HUD',
        settings_show_hud_desc = 'Mostrar estadísticas en pantalla.',
        
        settings_hud_theme = 'TEMA HUD',
        settings_hud_theme_desc = 'Cambiar estilo visual.',
        theme_modern = 'Moderno',
        theme_heritage = 'Clásico',
        
        settings_hud_pos = 'POSICIÓN',
        settings_hud_pos_desc = 'Mover o restablecer posición.',
        btn_move_hud = 'MOVER HUD',
        btn_save_hud_position = 'GUARDAR POSICIÓN',
        btn_reset_hud = 'RESTABLECER',
        
        action_cat_teleport = 'Teletransporte',
        action_cat_players = 'Jugadores',
        action_cat_moderation = 'Moderación',
        
        action_claim = 'Reclamar',
        action_join = 'Unirse',
        action_unclaim = 'Abandonar',
        action_close = 'Cerrar',
        action_reopen = 'Reabrir',
        action_delete = 'Eliminar',
        
        action_goto = 'Ir a',
        action_bring = 'Traer',
        action_goto_creation = 'Posición del ticket',
        
        action_revive = 'Revivir',
        action_heal = 'Curar',
        action_freeze = 'Congelar',
        action_unfreeze = 'Descongelar',
        
        action_kick = 'Expulsar',
        
        status_read = 'El jugador ha leído tu mensaje.',
        status_sent = 'Mensaje enviado, esperando lectura del jugador.',
        

        notification_frozen = 'Has sido congelado por un administrador.',
        notification_unfrozen = 'Has sido descongelado.',
        notification_teleport_return = 'Has vuelto a la posición anterior.',
        notification_no_return = 'No hay ninguna posición anterior a la que volver.',
        notification_healed = 'Has sido curado por un administrador.',
        notification_revived = 'Has sido revivido por un administrador.',
        
        notification_you_healed = 'Has curado a %s',
        notification_you_revived = 'Has revivido a %s',
        notification_you_froze = 'Has congelado a %s',
        notification_you_unfroze = 'Has descongelado a %s',
        notification_teleport_success = 'Teletransportado.',
        notification_cannot_kick_self = 'No puedes expulsarte a ti mismo.',
        
        notification_new_message = 'Nuevo mensaje en Ticket #%s',
        notification_new_ticket = 'Nuevo Ticket #%s de %s',
        notification_ticket_claimed = 'Ticket reclamado.',
        notification_ticket_unclaimed = 'Ticket liberado.',
        notification_player_offline = 'El jugador está OFFLINE o no se encuentra.',
        notification_staff_access_denied = 'No tienes permiso para abrir el menú de reports del staff.',

        notification_admin_bring = 'Un administrador te ha traído.',
        notification_admin_kick = 'Un administrador te ha expulsado.',
        notification_ticket_closed_by = 'Ticket cerrado por %s',
        notification_ticket_reopened_by = 'Ticket reabierto por %s',
        notification_ticket_taken_by = 'Ticket tomado por %s',
        notification_ticket_unclaimed_by = 'Ticket abandonado por %s',
        
        label_custom_texts = 'TEXTOS PERSONALIZADOS',
        desc_custom_texts = 'Modifica el texto del tablero, las reglas y los comandos.',
        label_section_title = 'TÍTULO DE LA SECCIÓN',
        label_description = 'DESCRIPCIÓN DE LA SECCIÓN',
        label_rules_list = 'LISTA DE REGLAS',
        btn_edit_rules = 'EDITAR REGLAS',
        btn_close_editor = 'CERRAR EDITOR',
        btn_add = 'AÑADIR',
        btn_reset_default = 'RESTABLECER PREDETERMINADO',
        btn_save_changes = 'GUARDAR CAMBIOS',
        rules_saved = '¡Configuración guardada correctamente!',
        rules_reset = 'Configuración restablecida.',
        found_bug = '¿Encontraste un error? Háznoslo saber:',
        settings_note_global = 'Nota: el idioma y los textos personalizados son configuraciones globales (afectan a todo el servidor). Las opciones del HUD solo te afectan a ti.',
    },

    hud = {
        support_monitor = 'Monitor de soporte',
        ticket_status = 'Estado de los tickets',
        total = 'TOTAL',
        inprogress = 'EN PROGRESO',
        waiting = 'EN ESPERA',
    }
}

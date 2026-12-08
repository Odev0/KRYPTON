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

fx_version 'cerulean'
game 'gta5'

name 'Next Report'
author 'Nextcore Studio'
version '1.2.6'
description 'Modern report system'

lua54 'yes'

dependency 'oxmysql'

ui_page 'core/ui/index.html'

files {
    'core/ui/index.html',
    'core/ui/libs/jquery.min.js',
    'core/ui/styles.css',
    'core/ui/script.js',
    'core/ui/assets/elements/css/multimodal.css',
    'core/ui/assets/elements/css/rtl.css',
    'core/ui/assets/elements/js/multimodal.js',
    'core/ui/assets/elements/js/alt-mode.js',
    'core/ui/assets/elements/js/dropdown.js',
    'core/ui/assets/elements/js/chat.js',
    'core/ui/assets/elements/js/gif.js',
    'core/ui/libs/three.min.js'
}

shared_scripts {
    'locales/locale.lua',
    'locales/en.lua',
    'locales/fr.lua',
    'locales/es.lua',
    'locales/de.lua',
    'locales/pt.lua',
    'locales/br.lua',
    'locales/ru.lua',
    'locales/tr.lua',
    'locales/th.lua',
    'locales/zh.lua',
    'locales/ja.lua',
    'locales/ar.lua',
    'locales/hi.lua',
    'locales/bn.lua'
}

client_scripts {
    'core/client/client.lua',
    'core/client/features/chat.lua'
}

server_scripts {
    'core/config.lua',
    '@oxmysql/lib/MySQL.lua',
    'core/server/database/manager.lua',
    'core/server/services/klipy.lua',
    'core/ui/assets/elements/js/upload.js',
    'core/server/server.lua',
    'core/server/features/chat.lua'
}

escrow_ignore {
    'core/config.lua',
    'locales/*.lua'
}

sql_file 'core/server/database/sql.sql'

dependency '/assetpacks'
--[[
  ------------------------------------------------------------------------------------------------
    Next Housing - Complete housing system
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
    Documentation: https://www.nextcorestudio.com/docs/next-housing/
    Script Page: https://www.nextcorestudio.com/scripts/next-housing/

--------------------------------------------------------------------------------------------------
]]
Config = {}


Config.Debug = false
Config.AcePermissionAdmin = 'command.nexthousing'

-- Permissions: the script automatically uses your framework permissions.
-- Some groups are already allowed below; no ACE permission is required.
-- ACE (server.cfg), if framework permissions do not work on your server
-- or for specific access, here is an example of ACE permissions:

-- add_principal identifier.license:YOUR_LICENSE group.admin
-- add_ace group.admin command.nexthousing allow

Config.AccessCommand = {
    ESX = {
        ['user'] = false,
        ['admin'] = true,
        ['superadmin'] = true,
        ['god'] = true,
        ['moderator'] = true,
        ['helper'] = true
    },
    QBCore = {
        ['admin'] = true,
        ['god'] = true,
        ['moderator'] = true,
        ['helper'] = true,
        ['staff'] = true,
        ['management'] = true
    },
    Qbox = {
        ['admin'] = true,
        ['god'] = true,
        ['moderator'] = true,
        ['helper'] = true,
        ['staff'] = true,
        ['management'] = true
    }
}



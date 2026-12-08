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

NextReport = NextReport or {}
NextReport.Config = NextReport.Config or {}

NextReport.Config.Debug = false

NextReport.Config.AdminAce = 'nextreport.admin'

-- Default groups allowed to open the moderation menu.
NextReport.Config.AdminGroups = { 'admin', 'god', 'support' }

-- Groups allowed to access global settings and Next Report Extended.
NextReport.Config.GlobalAdminGroups = { 'admin', 'superadmin', 'god', 'owner', 'founder' }

NextReport.Config.VoiceMaxDurationMs = 60000
NextReport.Config.VoiceMinDurationMs = 900


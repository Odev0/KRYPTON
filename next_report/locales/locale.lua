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
NextReport.Locales = NextReport.Locales or {}

NextReport.Config.Locale = 'en'
local EXTENDED_RESOURCE_NAME = GetConvar('next_report_extended_resource', 'next_report_extended')
local extendedLocaleCache = {}

local function copyTable(source)
    if type(source) ~= 'table' then
        return source
    end

    local out = {}
    for key, value in pairs(source) do
        out[key] = copyTable(value)
    end

    return out
end

function _(str, ...)
    if NextReport.Locales[NextReport.Config.Locale] ~= nil then
        if NextReport.Locales[NextReport.Config.Locale][str] ~= nil then
            return string.format(NextReport.Locales[NextReport.Config.Locale][str], ...)
        else
            return 'Translation [' .. NextReport.Config.Locale .. '][' .. str .. '] does not exist'
        end
    else
        return 'Locale [' .. NextReport.Config.Locale .. '] does not exist'
    end
end

function _U(str, ...)
    return tostring(_(str, ...):gsub("^%l", string.upper))
end

local function getExtendedLocale(locale)
    local code = type(locale) == 'string' and string.lower(locale) or 'en'
    if extendedLocaleCache[code] ~= nil then
        return extendedLocaleCache[code]
    end

    if GetResourceState(EXTENDED_RESOURCE_NAME) ~= 'started' then
        return nil
    end

    local ok, payload = pcall(function()
        return exports[EXTENDED_RESOURCE_NAME]:GetExtendedLocale(code)
    end)

    if not ok or type(payload) ~= 'table' then
        return nil
    end

    extendedLocaleCache[code] = payload
    return payload
end

function getTranslationsFor(locale)
    local target = NextReport.Locales[locale]
    local default = NextReport.Locales['en']
    local final = copyTable(default or {})

    if target and target ~= default then
        for key, value in pairs(target) do
            final[key] = copyTable(value)
        end
    end

    local extended = getExtendedLocale(locale)
    if extended and type(extended) == 'table' then
        if type(final.reports) ~= 'table' then
            final.reports = {}
        end

        for key, value in pairs(extended) do
            final.reports[key] = value
        end
    end
    
    return final
end

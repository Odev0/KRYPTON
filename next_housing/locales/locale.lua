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
Locales = {}
local TranslationCache = {}
local EXT_RESOURCE_NAME = GetConvar('next_housing_extended_resource', 'next_housing_extended') or 'next_housing_extended'
if type(EXT_RESOURCE_NAME) ~= 'string' then
    EXT_RESOURCE_NAME = 'next_housing_extended'
else
    EXT_RESOURCE_NAME = EXT_RESOURCE_NAME:gsub('^%s*(.-)%s*$', '%1')
    if EXT_RESOURCE_NAME == '' then
        EXT_RESOURCE_NAME = 'next_housing_extended'
    end
end

function GetServerLocale()
    if getCurrentLocale and type(getCurrentLocale) == 'function' then
        return getCurrentLocale()
    end
    return Config.DefaultLocale or 'en'
end


function _(key, ...)
    local locale = Config.DefaultLocale or 'en'
    
    if getCurrentLocale and type(getCurrentLocale) == 'function' then
        locale = getCurrentLocale()
    else
        locale = GetServerLocale()
    end
    
    local text = Locales[locale] and Locales[locale][key] or Locales['en'][key] or key
    
    if ... then
        return string.format(text, ...)
    end
    
    return text
end

function getTranslationsFor(locale)
    local selectedLocale = locale or Config.DefaultLocale or 'en'
    local cached = TranslationCache[selectedLocale]
    if cached then
        if GetResourceState(EXT_RESOURCE_NAME) == 'started' then
            local extendedTranslations = exports[EXT_RESOURCE_NAME]:GetTranslations(selectedLocale)
            if type(extendedTranslations) == 'table' then
                for key, value in pairs(extendedTranslations) do
                    cached[key] = value
                end
            end
        end
        return cached
    end

    local translations = {}

    if Locales['en'] then
        for key, value in pairs(Locales['en']) do
            translations[key] = value
        end
    end

    if Locales[selectedLocale] then
        for key, value in pairs(Locales[selectedLocale]) do
            translations[key] = value
        end
    end

    if GetResourceState(EXT_RESOURCE_NAME) == 'started' then
        local extendedTranslations = exports[EXT_RESOURCE_NAME]:GetTranslations(selectedLocale)
        if type(extendedTranslations) == 'table' then
            for key, value in pairs(extendedTranslations) do
                translations[key] = value
            end
        end
    end

    if next(translations) then
        TranslationCache[selectedLocale] = translations
    end

    return translations
end

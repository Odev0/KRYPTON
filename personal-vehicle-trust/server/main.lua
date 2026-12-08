local function normalizePlate(plate)
    return string.gsub(plate, "%s+", ""):upper()
end

local function GetOwner(plate)
    local kvpKey = ('%s_owner_%s'):format(Config.KVPNamespace, plate)
    local data = GetResourceKvpString(kvpKey)
    if data and data ~= '' then
        return data
    end
    return nil
end

local function SetOwner(plate, license)
    local kvpKey = ('%s_owner_%s'):format(Config.KVPNamespace, plate)
    SetResourceKvp(kvpKey, license)
end

local function GetTrusted(plate)
    local kvpKey = ('%s_trusted_%s'):format(Config.KVPNamespace, plate)
    local data = GetResourceKvpString(kvpKey)
    if data and data ~= '' then
        return json.decode(data) or {}
    end
    return {}
end

local function AddTrusted(plate, license)
    local trusted = GetTrusted(plate)
    for _, v in pairs(trusted) do
        if v == license then return false end -- already trusted
    end
    table.insert(trusted, license)
    local kvpKey = ('%s_trusted_%s'):format(Config.KVPNamespace, plate)
    SetResourceKvp(kvpKey, json.encode(trusted))
    return true
end

local function RemoveTrusted(plate, license)
    local trusted = GetTrusted(plate)
    for i, v in pairs(trusted) do
        if v == license then
            table.remove(trusted, i)
            local kvpKey = ('%s_trusted_%s'):format(Config.KVPNamespace, plate)
            SetResourceKvp(kvpKey, json.encode(trusted))
            return true
        end
    end
    return false
end

local cooldowns = {}

local function checkCooldown(src, command)
    local key = command .. src
    local now = os.time()
    if cooldowns[key] and (now - cooldowns[key] < 2) then
        return false
    end
    cooldowns[key] = now
    return true
end

RegisterNetEvent('personal_vehicles:checkEntry')
AddEventHandler('personal_vehicles:checkEntry', function(plate)
    local src = source
    if not src or src == 0 then return end
    local license = GetPlayerIdentifierByType(src, Config.LicenseIdentifier)
    if not license then
        TriggerClientEvent('personal_vehicles:entryResponse', src, false)
        return
    end
    local normalizedPlate = normalizePlate(plate)
    local allowed = false
    local owner = GetOwner(normalizedPlate)
    if owner == license then allowed = true end
    if not allowed then
        local trusted = GetTrusted(normalizedPlate)
        for _, t in ipairs(trusted) do
            if t == license then
                allowed = true
                break
            end
        end
    end
    TriggerClientEvent('personal_vehicles:entryResponse', src, allowed)
end)

RegisterCommand(Config.Commands.Trust, function(source, args, raw)
    local src = source
    if src == 0 then
        TriggerClientEvent('chat:addMessage', src, { args = { 'System', 'Console cannot use this command.' } })
        return
    end
    if not checkCooldown(src, 'trust') then
        TriggerClientEvent('chat:addMessage', src, { args = { 'System', 'You are doing that too fast.' } })
        return
    end
    if not args[1] or not args[2] then
        TriggerClientEvent('chat:addMessage', src, { args = { 'System', 'Usage: /trust [plate] [playerId]' } })
        return
    end
    local plate = normalizePlate(args[1])
    local targetId = tonumber(args[2])
    if not targetId then
        TriggerClientEvent('chat:addMessage', src, { args = { 'System', 'Invalid player ID.' } })
        return
    end
    if GetPlayerName(targetId) == nil then
        TriggerClientEvent('chat:addMessage', src, { args = { 'System', 'Player not found.' } })
        return
    end
    local srcLicense = GetPlayerIdentifierByType(src, Config.LicenseIdentifier)
    if not srcLicense then return end
    local owner = GetOwner(plate)
    if owner ~= srcLicense then
        TriggerClientEvent('chat:addMessage', src, { args = { 'System', 'You are not the owner of this vehicle.' } })
        return
    end
    local targetLicense = GetPlayerIdentifierByType(targetId, Config.LicenseIdentifier)
    if not targetLicense then return end
    if targetLicense == srcLicense then
        TriggerClientEvent('chat:addMessage', src, { args = { 'System', 'You are already the owner.' } })
        return
    end
    local added = AddTrusted(plate, targetLicense)
    if added then
        TriggerClientEvent('chat:addMessage', src, { args = { 'System', 'Trusted ' .. GetPlayerName(targetId) .. ' to vehicle with plate ' .. plate .. '.' } })
        TriggerClientEvent('chat:addMessage', targetId, { args = { 'System', 'You have been trusted to vehicle ' .. plate .. ' by ' .. GetPlayerName(src) .. '.' } })
    else
        TriggerClientEvent('chat:addMessage', src, { args = { 'System', 'That player is already trusted for this vehicle.' } })
    end
end, false)

RegisterCommand(Config.Commands.Untrust, function(source, args, raw)
    local src = source
    if src == 0 then
        TriggerClientEvent('chat:addMessage', src, { args = { 'System', 'Console cannot use this command.' } })
        return
    end
    if not checkCooldown(src, 'untrust') then
        TriggerClientEvent('chat:addMessage', src, { args = { 'System', 'You are doing that too fast.' } })
        return
    end
    if not args[1] or not args[2] then
        TriggerClientEvent('chat:addMessage', src, { args = { 'System', 'Usage: /untrust [plate] [playerId]' } })
        return
    end
    local plate = normalizePlate(args[1])
    local targetId = tonumber(args[2])
    if not targetId then
        TriggerClientEvent('chat:addMessage', src, { args = { 'System', 'Invalid player ID.' } })
        return
    end
    if GetPlayerName(targetId) == nil then
        TriggerClientEvent('chat:addMessage', src, { args = { 'System', 'Player not found.' } })
        return
    end
    local srcLicense = GetPlayerIdentifierByType(src, Config.LicenseIdentifier)
    if not srcLicense then return end
    local owner = GetOwner(plate)
    if owner ~= srcLicense then
        TriggerClientEvent('chat:addMessage', src, { args = { 'System', 'You are not the owner of this vehicle.' } })
        return
    end
    local targetLicense = GetPlayerIdentifierByType(targetId, Config.LicenseIdentifier)
    if not targetLicense then return end
    local removed = RemoveTrusted(plate, targetLicense)
    if removed then
        TriggerClientEvent('chat:addMessage', src, { args = { 'System', 'Untrusted ' .. GetPlayerName(targetId) .. ' from vehicle ' .. plate .. '.' } })
        TriggerClientEvent('chat:addMessage', targetId, { args = { 'System', 'You have been removed from the trusted list of vehicle ' .. plate .. '.' } })
    else
        TriggerClientEvent('chat:addMessage', src, { args = { 'System', 'That player was not trusted for this vehicle.' } })
    end
end, false)

RegisterCommand(Config.Commands.SetOwner, function(source, args, raw)
    local src = source
    if src == 0 then
        TriggerClientEvent('chat:addMessage', src, { args = { 'System', 'Console cannot use this command.' } })
        return
    end
    if not checkCooldown(src, 'setowner') then
        TriggerClientEvent('chat:addMessage', src, { args = { 'System', 'You are doing that too fast.' } })
        return
    end
    if not args[1] or not args[2] then
        TriggerClientEvent('chat:addMessage', src, { args = { 'System', 'Usage: /setowner [plate] [playerId]' } })
        return
    end
    local plate = normalizePlate(args[1])
    local targetId = tonumber(args[2])
    if not targetId then
        TriggerClientEvent('chat:addMessage', src, { args = { 'System', 'Invalid player ID.' } })
        return
    end
    if GetPlayerName(targetId) == nil then
        TriggerClientEvent('chat:addMessage', src, { args = { 'System', 'Player not found.' } })
        return
    end
    local srcLicense = GetPlayerIdentifierByType(src, Config.LicenseIdentifier)
    if not srcLicense then return end
    local owner = GetOwner(plate)
    if owner and owner ~= srcLicense then
        TriggerClientEvent('chat:addMessage', src, { args = { 'System', 'You are not the current owner of this vehicle.' } })
        return
    end
    local targetLicense = GetPlayerIdentifierByType(targetId, Config.LicenseIdentifier)
    if not targetLicense then return end
    SetOwner(plate, targetLicense)
    -- remove old owner from trusted list if present
    RemoveTrusted(plate, srcLicense)
    TriggerClientEvent('chat:addMessage', src, { args = { 'System', 'Ownership of vehicle ' .. plate .. ' transferred to ' .. GetPlayerName(targetId) .. '.' } })
    TriggerClientEvent('chat:addMessage', targetId, { args = { 'System', 'You are now the owner of vehicle ' .. plate .. '.' } })
end, false)

RegisterCommand(Config.Commands.MyVehicles, function(source, args, raw)
    local src = source
    if src == 0 then
        TriggerClientEvent('chat:addMessage', src, { args = { 'System', 'Console cannot use this command.' } })
        return
    end
    if not checkCooldown(src, 'myvehicles') then
        TriggerClientEvent('chat:addMessage', src, { args = { 'System', 'You are doing that too fast.' } })
        return
    end
    local srcLicense = GetPlayerIdentifierByType(src, Config.LicenseIdentifier)
    if not srcLicense then return end
    local plates = {}
    -- iterate all possible KVP keys (inefficient but okay for small scale)
    -- For simplicity, we can prefix keys and scan, but KVP doesn't support listing. 
    -- As a workaround, we'll assume plates are stored elsewhere or we maintain a separate index.
    -- This is a limitation; we'll store an index list.
    local indexKey = ('%s_owner_plates'):format(Config.KVPNamespace)
    local data = GetResourceKvpString(indexKey)
    if data then
        for plate in string.gmatch(data, '([^,]+)') do
            local normalized = normalizePlate(plate)
            local owner = GetOwner(normalized)
            if owner == srcLicense then
                plates[#plates+1] = plate
            end
        end
    end
    if #plates > 0 then
        TriggerClientEvent('chat:addMessage', src, { args = { 'System', 'Your vehicles: ' .. table.concat(plates, ', ') } })
    else
        TriggerClientEvent('chat:addMessage', src, { args = { 'System', 'You do not own any vehicles.' } })
    end
end, false)

RegisterCommand(Config.Commands.ListTrusted, function(source, args, raw)
    local src = source
    if src == 0 then
        TriggerClientEvent('chat:addMessage', src, { args = { 'System', 'Console cannot use this command.' } })
        return
    end
    if not checkCooldown(src, 'listtrusted') then
        TriggerClientEvent('chat:addMessage', src, { args = { 'System', 'You are doing that too fast.' } })
        return
    end
    if not args[1] then
        TriggerClientEvent('chat:addMessage', src, { args = { 'System', 'Usage: /listtrusted [plate]' } })
        return
    end
    local plate = normalizePlate(args[1])
    local srcLicense = GetPlayerIdentifierByType(src, Config.LicenseIdentifier)
    if not srcLicense then return end
    local owner = GetOwner(plate)
    if not owner then
        TriggerClientEvent('chat:addMessage', src, { args = { 'System', 'This vehicle is not owned by anyone.' } })
        return
    end
    if owner ~= srcLicense then
        TriggerClientEvent('chat:addMessage', src, { args = { 'System', 'You are not the owner of this vehicle.' } })
        return
    end
    local trusted = GetTrusted(plate)
    if #trusted > 0 then
        local names = {}
        for _, t in ipairs(trusted) do
            -- convert license to player name if online
            local playerId = nil
            for _, pid in ipairs(GetPlayers()) do
                if GetPlayerIdentifierByType(pid, Config.LicenseIdentifier) == t then
                    playerId = pid
                    break
                end
            end
            if playerId then
                names[#names+1] = GetPlayerName(playerId)
            else
                names[#names+1] = t
            end
        end
        TriggerClientEvent('chat:addMessage', src, { args = { 'System', 'Trusted players for ' .. plate .. ': ' .. table.concat(names, ', ') } })
    else
        TriggerClientEvent('chat:addMessage', src, { args = { 'System', 'No trusted players for ' .. plate .. '.' } })
    end
end, false)

-- Maintain owner plate index for /myvehicles (since we can't list KVP keys)
-- We'll update it whenever SetOwner is called.
local function updateOwnerIndex(plate)
    local indexKey = ('%s_owner_plates'):format(Config.KVPNamespace)
    local data = GetResourceKvpString(indexKey) or ''
    local plates = {}
    for token in string.gmatch(data, '([^,]+)') do
        token = token:gsub('^%s+', ''):gsub('%s+$', '')
        if token ~= '' then
            plates[token] = true
        end
    end
    plates[plate] = true
    local newData = ''
    for k, _ in pairs(plates) do
        if newData ~= '' then newData = newData .. ',' end
        newData = newData .. k
    end
    SetResourceKvp(indexKey, newData)
end

-- Patch SetOwner to update index
local originalSetOwner = SetOwner
SetOwner = function(plate, license)
    originalSetOwner(plate, license)
    updateOwnerIndex(plate)
end

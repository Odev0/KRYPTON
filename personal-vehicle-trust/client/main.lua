local lastCheckedPlate = nil
local isAuthorized = false

Citizen.CreateThread(function()
    while true do
        Citizen.Wait(1000)
        local ped = PlayerPedId()
        if IsPedInAnyVehicle(ped, false) then
            local vehicle = GetVehiclePedIsIn(ped, false)
            if GetPedInVehicleSeat(vehicle, -1) == ped then -- driver seat
                local plate = GetVehicleNumberPlateText(vehicle)
                plate = string.gsub(plate, "%s+", ""):upper()
                if plate ~= lastCheckedPlate then
                    lastCheckedPlate = plate
                    isAuthorized = false
                    TriggerServerEvent('personal_vehicles:checkEntry', plate)
                end
            else
                -- not driver, reset plate to allow re-check if they move to driver
                lastCheckedPlate = nil
                isAuthorized = true -- passengers don't need authorization
            end
        else
            lastCheckedPlate = nil
            isAuthorized = false
        end
    end
end)

RegisterNetEvent('personal_vehicles:entryResponse')
AddEventHandler('personal_vehicles:entryResponse', function(authorized)
    isAuthorized = authorized
    if not authorized then
        Citizen.Wait(100) -- give a moment for data to settle
        local ped = PlayerPedId()
        local vehicle = GetVehiclePedIsIn(ped, false)
        if vehicle ~= 0 and GetPedInVehicleSeat(vehicle, -1) == ped then
            TaskLeaveVehicle(ped, vehicle, 0)
            SetVehicleDoorsLockedForAllPlayers(vehicle, true)
            TriggerEvent('chat:addMessage', { args = { 'System', 'You are not authorized to drive this vehicle.' } })
        end
        lastCheckedPlate = nil
        isAuthorized = false
    end
end)

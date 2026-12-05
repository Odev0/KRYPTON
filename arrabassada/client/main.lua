local spawn = vector4(5955.3, -1458.9, 33.0, 0.0)  -- salida / gasolinera de la Arrabassada

RegisterCommand('arrabassada', function()
    local ped = PlayerPedId()
    local ent = IsPedInAnyVehicle(ped, false) and GetVehiclePedIsIn(ped, false) or ped
    RequestCollisionAtCoord(spawn.x, spawn.y, spawn.z)
    SetEntityCoords(ent, spawn.x, spawn.y, spawn.z, false, false, false, false)
    SetEntityHeading(ent, spawn.w)
end, false)

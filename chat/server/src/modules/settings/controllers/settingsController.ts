import type { Request, Response } from 'express'
import type { StaffRequest } from '../../../shared/middlewares/auth-staff.js'
import { SettingsRepository } from '../repositories/SettingsRepository.js'
import { GetSettingsService } from '../services/GetSettingsService.js'
import { UpdateSettingsService } from '../services/UpdateSettingsService.js'

const settingsRepository = new SettingsRepository()

export const getSettings = async (_req: Request, res: Response): Promise<void> => {
    const getService = new GetSettingsService(settingsRepository)
    const settings = await getService.execute()

    res.status(200).json(settings)
}

export const updateSettings = async (req: Request, res: Response): Promise<void> => {
    const adminReq = req as StaffRequest
    const loggedInStaffId = adminReq.staff?.id || null

    const updateService = new UpdateSettingsService(settingsRepository)
    const updatedSettings = await updateService.execute({
        ...req.body,
        atualizadoPor: loggedInStaffId,
    })

    res.status(200).json(updatedSettings)
}

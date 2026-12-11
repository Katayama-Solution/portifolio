import type { Request, Response } from 'express'
import { AppError } from '../../../shared/errors/AppError.js'
import { StaffRepository } from '../repositories/staff.repository.js'
import { CreateStaffService } from '../services/create-staff.service.js'
import { ListStaffService } from '../services/list-staff.service.js'
import { ResendStaffEmailService } from '../services/resend-staff-email.service.js'
import { SoftDeleteStaffService } from '../services/soft-delete-staff.service.js'
import { UpdateStaffService } from '../services/update-staff.service.js'

const staffRepository = new StaffRepository()

export const listStaff = async (_req: Request, res: Response): Promise<void> => {
    const listService = new ListStaffService(staffRepository)
    const admins = await listService.execute()
    res.status(200).json(admins)
}

export const createStaff = async (req: Request, res: Response): Promise<void> => {
    const loggedInStaffId = req.staff?.id || null

    const { nome, email, role } = req.body

    if (!nome || !email || !role) {
        throw new AppError('Nome, e-mail e cargo são obrigatórios.', 400)
    }

    const createService = new CreateStaffService(staffRepository)
    const newStaff = await createService.execute({
        nome,
        email,
        role,
        criadoPor: loggedInStaffId,
    })

    res.status(201).json(newStaff)
}

export const updateStaff = async (req: Request, res: Response): Promise<void> => {
    const id = req.params.id

    if (!id || typeof id !== 'string') throw new AppError('ID do membro inválido.', 400)

    const loggedInStaffId = req.staff?.id || null

    const updateService = new UpdateStaffService(staffRepository)
    const updatedStaff = await updateService.execute(id, {
        ...req.body,
        atualizadoPor: loggedInStaffId,
    })

    res.status(200).json(updatedStaff)
}

export const softDeleteStaff = async (req: Request, res: Response): Promise<void> => {
    const id = req.params.id

    if (!id || typeof id !== 'string') throw new AppError('ID do membro inválido.', 400)

    const loggedInStaffId = req.staff?.id || null

    const deleteService = new SoftDeleteStaffService(staffRepository)
    await deleteService.execute(id, loggedInStaffId)

    res.status(200).json({ message: 'Membro da equipe removido com sucesso.' })
}

export const resendStaffEmail = async (req: Request, res: Response): Promise<void> => {
    const id = req.params.id

    if (!id || typeof id !== 'string') throw new AppError('ID do membro inválido.', 400)

    const resendService = new ResendStaffEmailService(staffRepository)
    await resendService.execute(id)

    res.status(200).json({ message: 'E-mail de recuperação enviado com sucesso!' })
}

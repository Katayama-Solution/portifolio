import type { Request, Response } from 'express'
import { FaturaStatus } from '../../../generated/prisma/index.js'
import { AppError } from '../../../shared/errors/AppError.js'
import type { StaffRequest } from '../../../shared/middlewares/auth-staff.js'
import { FaturaRepository } from '../repositories/FaturaRepository.js'
import { CreateFaturaService } from '../services/CreateFaturaService.js'
import { ListFaturaService } from '../services/ListFaturaService.js'
import { UpdateFaturaStatusService } from '../services/UpdateFaturaStatusService.js'

const faturaRepository = new FaturaRepository()

export const listFaturas = async (_req: Request, res: Response): Promise<void> => {
    const listService = new ListFaturaService(faturaRepository)
    const faturas = await listService.execute()

    res.status(200).json(faturas)
}

export const createFatura = async (req: Request, res: Response): Promise<void> => {
    const staffReq = req as StaffRequest
    const loggedInStaffId = staffReq.staff?.id || null

    const { empresaId, valor, vencimento, gatewayUrl } = req.body

    if (!empresaId || valor === undefined || !vencimento) {
        throw new AppError('Empresa, valor e data de vencimento são obrigatórios.', 400)
    }

    const createService = new CreateFaturaService(faturaRepository)
    const newFatura = await createService.execute({
        empresaId,
        valor: Number(valor),
        dataVencimento: new Date(vencimento),
        gatewayUrl: gatewayUrl || undefined,
        criadoPor: loggedInStaffId,
    })

    res.status(201).json(newFatura)
}

export const updateFaturaStatus = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params
    const { status } = req.body

    if (!id || typeof id !== 'string') {
        throw new AppError('ID da fatura é inválido ou ausente.', 400)
    }

    if (!status) {
        throw new AppError('O novo estado da fatura é obrigatório.', 400)
    }

    const staffReq = req as StaffRequest
    const loggedInStaffId = staffReq.staff?.id || null

    const updateService = new UpdateFaturaStatusService(faturaRepository)
    const updatedFatura = await updateService.execute(id, {
        status: status as FaturaStatus, // Fazemos o cast para garantir a tipagem do Prisma
        atualizadoPor: loggedInStaffId,
    })

    res.status(200).json(updatedFatura)
}

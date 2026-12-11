import type { Request, Response } from 'express'
import { AppError } from '../../../shared/errors/AppError.js'
import { PlanoRepository } from '../repositories/plano.repository.js'
import { CreatePlanoService } from '../services/create-plano.service.js'
import { ListPlanoService } from '../services/list-plano.service.js'
import { SoftDeletePlanoService } from '../services/soft-delete-plano.service.js'
import { UpdatePlanoService } from '../services/update-plano.service.js'

const planoRepository = new PlanoRepository()

export const listPlanos = async (_req: Request, res: Response): Promise<void> => {
    const listService = new ListPlanoService(planoRepository)
    const planos = await listService.execute()
    res.status(200).json(planos)
}

export const createPlano = async (req: Request, res: Response): Promise<void> => {
    const loggedInStaffId = req.staff?.id || null

    const { nome, maxUsuarios, valor } = req.body

    if (!nome || maxUsuarios === undefined || valor === undefined) {
        throw new AppError('Nome, limite de utilizadores e preço são obrigatórios.', 400)
    }

    const createService = new CreatePlanoService(planoRepository)
    const newPlano = await createService.execute({
        nome,
        maxUsuarios: Number(maxUsuarios),
        valor: Number(valor),
        criadoPor: loggedInStaffId,
    })

    res.status(201).json(newPlano)
}

export const updatePlano = async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id)
    if (!id || isNaN(id)) {
        throw new AppError('ID do plano inválido.', 400)
    }

    const loggedInStaffId = req.staff?.id || null

    const updateService = new UpdatePlanoService(planoRepository)
    const updatedPlano = await updateService.execute(id, {
        ...req.body,
        atualizadoPor: loggedInStaffId,
    })

    res.status(200).json(updatedPlano)
}

export const softDeletePlano = async (req: Request, res: Response): Promise<void> => {
    const id = Number(req.params.id)
    if (!id || isNaN(id)) {
        throw new AppError('ID do plano inválido.', 400)
    }

    const loggedInStaffId = req.staff?.id || null

    const deleteService = new SoftDeletePlanoService(planoRepository)
    await deleteService.execute(id, loggedInStaffId)

    res.status(200).json({ message: 'Plano inativado com sucesso.' })
}

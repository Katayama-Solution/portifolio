import type { Request, Response } from 'express'
import { AppError } from '../../../shared/errors/AppError.js'
import { ContratoRepository } from '../repositories/contrato.repository.js'
import { CreateContratoService } from '../services/create-contrato.service.js'
import { ListContratoService } from '../services/list-contrato.service.js'
import { SoftDeleteContratoService } from '../services/soft-delete-contrato.service.js'
import { UpdateContratoService } from '../services/update-contrato.service.js'

const contratoRepository = new ContratoRepository()

export const listContratos = async (_req: Request, res: Response): Promise<void> => {
    const listService = new ListContratoService(contratoRepository)
    const contratos = await listService.execute()

    res.status(200).json(contratos)
}

export const createContrato = async (req: Request, res: Response): Promise<void> => {
    const loggedInStaffId = req.staff?.id || null

    const { titulo, conteudo, versao } = req.body

    if (!titulo || !conteudo || !versao) {
        throw new AppError('Título, conteúdo e versão são obrigatórios.', 400)
    }

    const createService = new CreateContratoService(contratoRepository)
    const newContrato = await createService.execute({
        titulo,
        conteudo,
        versao,
        criadoPor: loggedInStaffId,
    })

    res.status(201).json(newContrato)
}

export const updateContrato = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params

    if (!id || typeof id !== 'string') {
        throw new AppError('ID do contrato é inválido ou ausente.', 400)
    }

    const loggedInStaffId = req.staff?.id || null

    const updateService = new UpdateContratoService(contratoRepository)
    const updatedContrato = await updateService.execute(id, {
        ...req.body,
        atualizadoPor: loggedInStaffId,
    })

    res.status(200).json(updatedContrato)
}

export const softDeleteContrato = async (req: Request, res: Response): Promise<void> => {
    const { id } = req.params

    if (!id || typeof id !== 'string') {
        throw new AppError('ID do contrato é inválido ou ausente.', 400)
    }

    const loggedInStaffId = req.staff?.id || null

    const deleteService = new SoftDeleteContratoService(contratoRepository)
    await deleteService.execute(id, loggedInStaffId)

    res.status(200).json({ message: 'Contrato inativado com sucesso.' })
}

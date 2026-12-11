import type { Request, Response } from 'express'
import db from '../../../config/db.js'
import logger from '../../../config/logger.js'
import { AppError } from '../../../shared/errors/AppError.js'

export class StatusController {
    async listInternos(req: Request, res: Response) {
        const empresaId = req.headers['x-workspace-id'] as string
        if (!empresaId) throw new AppError('Workspace não identificado.', 401)

        try {
            const status = await db.statusInterno.findMany({
                where: { empresaId, isActive: true },
                include: { statusExterno: true },
                orderBy: { ordem: 'asc' }, // ✨ Ordenando pela ordem!
            })
            return res.json(status)
        } catch (error) {
            logger.error('Erro ao listar status internos: %O', error)
            return res.status(500).json({ error: 'Erro ao buscar status.' })
        }
    }

    async listExternos(req: Request, res: Response) {
        const empresaId = req.headers['x-workspace-id'] as string
        if (!empresaId) throw new AppError('Workspace não identificado.', 401)

        try {
            let externos = await db.statusExterno.findMany({
                where: { empresaId }, // ✨ Agora filtra pela empresa
                orderBy: { criadoEm: 'asc' },
            })

            // Cria um kit básico caso a empresa seja nova e não tenha nenhum
            if (externos.length === 0) {
                await db.statusExterno.createMany({
                    data: [
                        { nome: 'ABERTO', empresaId },
                        { nome: 'EM ANDAMENTO', empresaId },
                        { nome: 'AGUARDANDO CLIENTE', empresaId },
                        { nome: 'RESOLVIDO', empresaId },
                    ],
                })
                externos = await db.statusExterno.findMany({
                    where: { empresaId },
                    orderBy: { criadoEm: 'asc' },
                })
            }

            return res.json(externos)
        } catch (error) {
            logger.error('Erro ao listar status externos: %O', error)
            return res.status(500).json({ error: 'Erro ao buscar status externos.' })
        }
    }

    async create(req: Request, res: Response) {
        const empresaId = req.headers['x-workspace-id'] as string
        const { nome, statusExternoNome } = req.body

        if (!empresaId) throw new AppError('Workspace não identificado.', 401)
        if (!nome) return res.status(400).json({ error: 'Nome do status interno é obrigatório.' })
        if (!statusExternoNome) return res.status(400).json({ error: 'Nome da visão do cliente é obrigatória.' })

        try {
            // 1. ✨ BUSCA OU CRIA o Status Externo para esta empresa
            // Usamos upsert ou uma lógica de find/create para garantir unicidade
            let statusExterno = await db.statusExterno.findFirst({
                where: {
                    nome: statusExternoNome.toUpperCase(),
                    empresaId,
                },
            })

            if (!statusExterno) {
                statusExterno = await db.statusExterno.create({
                    data: {
                        nome: statusExternoNome.toUpperCase(),
                        empresaId,
                    },
                })
            }

            // 2. Cálculo da ordem (mantemos sua lógica atual)
            const ultimoStatus = await db.statusInterno.findFirst({
                where: { empresaId },
                orderBy: { ordem: 'desc' },
            })
            const novaOrdem = ultimoStatus ? ultimoStatus.ordem + 1 : 0

            // 3. Cria o Status Interno vinculado ao Externo encontrado/criado
            const novoStatus = await db.statusInterno.create({
                data: {
                    nome,
                    empresaId,
                    statusExternoId: statusExterno.id, // ✨ ID dinâmico
                    ordem: novaOrdem,
                },
                include: { statusExterno: true },
            })

            return res.status(201).json(novoStatus)
        } catch (error) {
            logger.error('Erro ao criar status: %O', error)
            return res.status(500).json({ error: 'Erro ao criar o status.' })
        }
    }

    async reorder(req: Request, res: Response) {
        const empresaId = req.headers['x-workspace-id'] as string
        const { orderedIds } = req.body

        if (!empresaId) throw new AppError('Workspace não identificado.', 401)
        if (!orderedIds || !Array.isArray(orderedIds)) {
            return res.status(400).json({ error: 'Lista de IDs inválida.' })
        }

        try {
            const transacoes = orderedIds.map((id, index) => {
                // Atualizamos a coluna "ordem" com base na nova posição do array do Frontend
                return db.statusInterno.update({
                    where: { id },
                    data: { ordem: index },
                })
            })

            // Executa todos os updates de uma vez só
            await db.$transaction(transacoes)

            return res.status(204).send()
        } catch (error) {
            logger.error('Erro ao reordenar status internos: %O', error)
            return res.status(500).json({ error: 'Erro ao reordenar os status.' })
        }
    }

    async delete(req: Request, res: Response) {
        const empresaId = req.headers['x-workspace-id'] as string
        const id = req.params.id as string

        if (!empresaId) throw new AppError('Workspace não identificado.', 401)

        try {
            const ticketsVinculados = await db.ticket.count({
                where: { statusInternoId: id, empresaId },
            })

            if (ticketsVinculados > 0) {
                return res.status(400).json({
                    error: 'Não é possível excluir um status que possui tickets vinculados. Mova os tickets primeiro.',
                })
            }

            await db.statusInterno.delete({ where: { id } })
            return res.status(204).send()
        } catch (error) {
            logger.error('Erro ao deletar status interno: %O', error)
            return res.status(500).json({ error: 'Erro ao excluir o status.' })
        }
    }
}

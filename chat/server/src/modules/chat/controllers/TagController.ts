import type { Request, Response } from 'express'
import db from '../../../config/db.js'
import logger from '../../../config/logger.js'

export class TagController {
    // Listar todas as tags disponíveis da empresa
    async index(req: Request, res: Response) {
        const empresaId = req.headers['x-workspace-id']

        if (!empresaId || typeof empresaId !== 'string') {
            return res.status(400).json({ error: 'Workspace não identificado.' })
        }

        try {
            const tags = await db.tag.findMany({
                where: { empresaId, isActive: true },
                orderBy: { nome: 'asc' },
            })
            return res.json(tags)
        } catch (error) {
            logger.error('Erro ao listar tags: %O', error)
            return res.status(500).json({ error: 'Erro ao carregar tags' })
        }
    }

    // Criar uma nova tag personalizada para a empresa
    async store(req: Request, res: Response) {
        const { nome, cor } = req.body
        const empresaId = req.headers['x-workspace-id']

        if (!empresaId || typeof empresaId !== 'string') {
            return res.status(400).json({ error: 'Workspace não identificado.' })
        }

        try {
            const tag = await db.tag.create({
                data: {
                    nome,
                    cor: cor || '#3b82f6', // Azul padrão se não vier cor
                    empresaId,
                },
            })
            return res.status(201).json(tag)
        } catch (error) {
            logger.error('Erro ao criar tag: %O', error)
            return res.status(500).json({ error: 'Erro ao criar tag' })
        }
    }

    // Vincular uma tag a um Ticket específico
    async assignToTicket(req: Request, res: Response) {
        const { ticketId, tagId } = req.body
        const empresaId = req.headers['x-workspace-id']

        if (!empresaId || typeof empresaId !== 'string') {
            return res.status(400).json({ error: 'Workspace não identificado.' })
        }

        try {
            const ticket = await db.ticket.update({
                where: { id: ticketId, empresaId },
                data: {
                    tags: {
                        connect: { id: tagId },
                    },
                },
                include: { tags: true },
            })
            return res.json(ticket.tags)
        } catch (error) {
            logger.error('Erro ao vincular tag: %O', error)
            return res.status(500).json({ error: 'Erro ao vincular tag' })
        }
    }
}

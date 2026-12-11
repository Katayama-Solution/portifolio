import type { Request, Response } from 'express'
import db from '../../../config/db.js'
import logger from '../../../config/logger.js'
import { StatusAtendente } from '../../../generated/prisma/index.js'
import { io } from '../../../index.js'
import { AppError } from '../../../shared/errors/AppError.js'
import { UsuarioRepository } from '../repositories/usuario.repository.js'

const repo = new UsuarioRepository()

export const listUsuariosClientes = async (_req: Request, res: Response) => {
    const users = await repo.findAll()
    res.json(users)
}

export const toggleUsuarioStatus = async (req: Request, res: Response) => {
    const { id } = req.params
    const { active } = req.body

    if (!id || typeof id !== 'string') throw new AppError('ID do usuário inválido.', 400)

    const updated = await repo.toggleStatus(id, {
        active,
        atualizadoPor: req.staff?.id || null,
    })

    res.json(updated)
}

export const updateUsuarioStatus = async (req: Request, res: Response) => {
    // req.usuario vem do middleware authUsuario.ts
    const usuarioId = req.usuario?.id
    const empresaId = req.headers['x-workspace-id'] as string
    const { status } = req.body

    if (!usuarioId || !empresaId) {
        return res.status(401).json({ error: 'Não autorizado.' })
    }

    // Validação de segurança
    const validStatuses = Object.values(StatusAtendente)
    if (!validStatuses.includes(status)) {
        return res.status(400).json({ error: 'Status inválido fornecido.' })
    }

    try {
        const vinculo = await db.usuarioEmpresa.update({
            where: {
                usuarioId_empresaId: { usuarioId, empresaId },
            },
            data: { status },
            select: { id: true, status: true, usuarioId: true }, // Retorna só o necessário
        })

        // ✨ Emite para a sala da empresa que o status deste agente mudou
        // Isso será útil para o Dashboard de Gestão depois!
        io.to(`empresa_${empresaId}`).emit('status_atendente_alterado', {
            usuarioId,
            status,
        })

        return res.json(vinculo)
    } catch (error) {
        logger.error('Erro ao atualizar status do atendente: %O', error)
        return res.status(500).json({ error: 'Erro ao atualizar o status.' })
    }
}

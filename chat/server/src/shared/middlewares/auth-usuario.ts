import type { NextFunction, Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import db from '../../config/db.js'
import { AppError } from '../errors/AppError.js'
import type { TokenPayload } from '../types/token-payload.js'

export const authUsuario = async (req: Request, _res: Response, next: NextFunction) => {
    try {
        const authHeader = req.headers.authorization
        const empresaId = req.headers['x-workspace-id'] as string

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            throw new AppError('Acesso negado. Token não fornecido.', 401)
        }

        if (!empresaId) {
            throw new AppError('ID do Workspace não fornecido.', 401)
        }

        const token = authHeader.substring(7)
        const decoded = jwt.verify(token, process.env.JWT_SECRET!) as TokenPayload

        // Aqui você pode ser flexível: permitir que Staff acesse rotas de usuário
        // ou obrigar que isStaff seja false. Vamos deixar passar para facilitar testes.

        const vinculo = await db.usuarioEmpresa.findUnique({
            where: {
                usuarioId_empresaId: { usuarioId: decoded.id, empresaId },
            },
        })

        if (!vinculo || !vinculo.isActive) {
            throw new AppError('Você não tem permissão para acessar este Workspace.', 403)
        }

        // Preenche o req.usuario (conforme seu express.d.ts)
        req.usuario = {
            id: decoded.id,
            role: vinculo.role,
        }

        // Verificação de permissão para rotas sensíveis
        if (req.path.includes('widget-config') && vinculo.role !== 'ADMIN') {
            throw new AppError('Apenas administradores da empresa podem alterar o widget.', 403)
        }

        return next()
    } catch (error) {
        if (error instanceof AppError) return next(error)
        next(new AppError('Token inválido ou expirado.', 401))
    }
}

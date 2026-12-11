import type { NextFunction, Request, Response } from 'express'
import jwt from 'jsonwebtoken'
import db from '../../config/db.js'
import logger from '../../config/logger.js'
import { AppError } from '../errors/AppError.js'
import type { TokenPayload } from '../types/token-payload.js'

export const authStaff = async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
        const authHeader = req.headers.authorization

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            logger.warn('Tentativa de acesso sem token no HQ. IP: %s | Rota: %s', req.ip, req.originalUrl)
            // Agora usamos o AppError
            throw new AppError('Acesso negado. Token não fornecido.', 401)
        }

        const token = authHeader.substring(7)
        const decoded = jwt.verify(token, process.env.JWT_SECRET!) as TokenPayload

        // 2. Trava de segurança: Se NÃO for staff, barra com o log que vimos no terminal
        if (!decoded.isStaff) {
            logger.warn('Tentativa de acesso sem permissão no HQ. IP: %s | Rota: %s', req.ip, req.originalUrl)
            throw new AppError('Acesso negado. Privilégios insuficientes.', 403)
        }

        // 3. Validação no Banco
        const admin = await db.staff.findUnique({
            where: { id: decoded.id },
            select: { id: true, role: true, isActive: true },
        })

        if (!admin || !admin.isActive) {
            logger.warn('Admin inativo/inexistente bloqueado. AdminID: %s | IP: %s', decoded.id, req.ip)
            throw new AppError('Conta de administrador inativa ou não encontrada.', 403)
        }

        // 4. Injeta os dados na requisição
        req.staff = {
            id: admin.id,
            role: admin.role,
        }

        next()
    } catch (error) {
        if (error instanceof AppError) {
            return next(error)
        }

        // Caso contrário, é um erro de assinatura do JWT ou erro inesperado
        logger.error('Erro na validação do token do HQ: %O', error)
        next(new AppError('Token inválido ou expirado.', 401))
    }
}

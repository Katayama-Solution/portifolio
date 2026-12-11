import type { NextFunction, Request, Response } from 'express'
import logger from '../../config/logger.js'
import { AppError } from '../errors/AppError.js'

export function globalErrorHandler(err: Error, _req: Request, res: Response, _next: NextFunction) {
    // Se o erro foi instanciado pela nossa classe AppError
    if (err instanceof AppError) {
        return res.status(err.statusCode).json({
            success: false,
            error: err.message,
            code: err.errorCode,
        })
    }

    // Se for um erro inesperado (Bug, Queda de conexão, etc)
    logger.error('Unexpected Error: %O', err)

    return res.status(500).json({
        success: false,
        error: 'Erro interno do servidor. Tente novamente mais tarde.',
    })
}

import logger from '../../../config/logger.js'
import { AppError } from '../../../shared/errors/AppError.js'
import { ContratoRepository } from '../repositories/contrato.repository.js'

export class SoftDeleteContratoService {
    constructor(private contratoRepository: ContratoRepository) {}

    async execute(id: string, staffId: string | null) {
        const contrato = await this.contratoRepository.findById(id)

        if (!contrato) {
            throw new AppError('Contrato não encontrado.', 404)
        }

        if (!contrato.isActive) {
            throw new AppError('Este contrato já se encontra inativo.', 400)
        }

        await this.contratoRepository.softDelete(id, staffId)

        logger.info('Contrato inativado com sucesso. ID: %s (Deletado por: %s)', id, staffId)
    }
}

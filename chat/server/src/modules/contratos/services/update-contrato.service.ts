import logger from '../../../config/logger.js'
import { AppError } from '../../../shared/errors/AppError.js'
import { ContratoRepository } from '../repositories/contrato.repository.js'

export class UpdateContratoService {
    constructor(private contratoRepository: ContratoRepository) {}

    async execute(id: string, data: any) {
        const contrato = await this.contratoRepository.findById(id)
        if (!contrato) {
            throw new AppError('Contrato não encontrado.', 404)
        }

        const updatedContrato = await this.contratoRepository.update(id, data)

        logger.info(
            'Contrato atualizado com sucesso. ID: %s (Atualizado por: %s)',
            updatedContrato.id,
            data.atualizadoPor,
        )
        return updatedContrato
    }
}

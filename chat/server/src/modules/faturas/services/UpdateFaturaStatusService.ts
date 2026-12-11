import logger from '../../../config/logger.js'
import { AppError } from '../../../shared/errors/AppError.js'
import type { UpdateFaturaStatusDTO } from '../dtos/UpdateFaturaStatusDTO.js'
import { FaturaRepository } from '../repositories/FaturaRepository.js'

export class UpdateFaturaStatusService {
    constructor(private faturaRepository: FaturaRepository) {}

    async execute(id: string, data: UpdateFaturaStatusDTO) {
        const fatura = await this.faturaRepository.findById(id)

        if (!fatura) {
            throw new AppError('Fatura não encontrada.', 404)
        }

        const updatedFatura = await this.faturaRepository.updateStatus(id, data)

        logger.info(
            'Fatura ID %s atualizada para o estado: %s (Atualizada por: %s)',
            id,
            data.status,
            data.atualizadoPor,
        )

        return updatedFatura
    }
}

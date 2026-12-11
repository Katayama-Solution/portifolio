import logger from '../../../config/logger.js'
import { AppError } from '../../../shared/errors/AppError.js'
import type { UpdatePlanoDTO } from '../dtos/update-plano.dto.js'
import { PlanoRepository } from '../repositories/plano.repository.js'

export class UpdatePlanoService {
    constructor(private planoRepository: PlanoRepository) {}

    async execute(id: number, data: UpdatePlanoDTO) {
        const plano = await this.planoRepository.findById(id)

        if (!plano) {
            throw new AppError('Plano não encontrado.', 404)
        }

        const updatedPlano = await this.planoRepository.update(id, data)

        logger.info('Plano atualizado com sucesso. ID: %s (Atualizado por: %s)', updatedPlano.id, data.atualizadoPor)

        return updatedPlano
    }
}

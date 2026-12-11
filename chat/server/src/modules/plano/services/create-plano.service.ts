import logger from '../../../config/logger.js'
import type { CreatePlanoDTO } from '../dtos/create-plano.dto.js'
import { PlanoRepository } from '../repositories/plano.repository.js'

export class CreatePlanoService {
    constructor(private planoRepository: PlanoRepository) {}

    async execute(data: CreatePlanoDTO) {
        const newPlano = await this.planoRepository.create(data)

        logger.info(
            'Novo plano criado com sucesso. ID: %s | Nome: %s (Criado por: %s)',
            newPlano.id,
            newPlano.nome,
            data.criadoPor,
        )

        return newPlano
    }
}

import logger from '../../../config/logger.js'
import type { CreateFaturaDTO } from '../dtos/CreateFaturaDTO.js'
import { FaturaRepository } from '../repositories/FaturaRepository.js'

export class CreateFaturaService {
    constructor(private faturaRepository: FaturaRepository) {}

    async execute(data: CreateFaturaDTO) {
        const newFatura = await this.faturaRepository.create(data)

        logger.info(
            'Nova fatura manual criada para a empresa %s. Valor: %s (Criada por: %s)',
            newFatura.empresa.razaoSocial,
            data.valor,
            data.criadoPor,
        )

        return newFatura
    }
}

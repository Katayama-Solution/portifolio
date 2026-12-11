import logger from '../../../config/logger.js'
import { ContratoRepository } from '../repositories/contrato.repository.js'

export class CreateContratoService {
    constructor(private contratoRepository: ContratoRepository) {}

    async execute(data: any) {
        const newContrato = await this.contratoRepository.create(data)

        logger.info(
            'Novo modelo de contrato criado. ID: %s | Versão: %s (Criado por: %s)',
            newContrato.id,
            newContrato.versao,
            data.criadoPor,
        )

        return newContrato
    }
}

import logger from '../../../config/logger.js'
import { AppError } from '../../../shared/errors/AppError.js'
import { PlanoRepository } from '../repositories/plano.repository.js'

export class SoftDeletePlanoService {
    constructor(private planoRepository: PlanoRepository) {}

    async execute(id: number, staffId: string | null) {
        const plano = await this.planoRepository.findById(id)

        if (!plano) throw new AppError('Plano não encontrado.', 404)
        if (!plano.isActive) throw new AppError('Este plano já está inativo.', 400)

        // Aplicação da regra de negócio de restrição
        const empresasUsingPlano = await this.planoRepository.countEmpresasVinculadas(id)

        if (empresasUsingPlano > 0) {
            // Usamos o status 409 (Conflict) pois há uma restrição de relacionamento
            throw new AppError(
                `Não é possível inativar este plano pois existem ${empresasUsingPlano} empresas ativas vinculadas a ele.`,
                409,
            )
        }

        await this.planoRepository.softDelete(id, staffId)

        logger.info('Plano inativado com sucesso. ID: %s (Deletado por: %s)', id, staffId)
    }
}

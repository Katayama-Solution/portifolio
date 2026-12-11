import logger from '../../../config/logger.js'
import { AppError } from '../../../shared/errors/AppError.js'
import { StaffRepository } from '../repositories/staff.repository.js'

export class SoftDeleteStaffService {
    constructor(private staffRepository: StaffRepository) {}

    async execute(id: string, loggedInStaffId: string | null) {
        if (id === loggedInStaffId) {
            throw new AppError('Não é possível excluir a própria conta.', 403)
        }

        const staff = await this.staffRepository.findById(id)
        if (!staff) throw new AppError('Membro da equipe não encontrado.', 404)

        const emailInativado = `${staff.email}_deleted_${Date.now()}`
        await this.staffRepository.softDelete(id, emailInativado, loggedInStaffId)

        logger.info('Staff inativado com sucesso. ID: %s (Deletado por: %s)', id, loggedInStaffId)
    }
}

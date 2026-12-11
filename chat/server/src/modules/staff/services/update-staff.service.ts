import logger from '../../../config/logger.js'
import { AppError } from '../../../shared/errors/AppError.js'
import type { UpdateStaffDTO } from '../dtos/update-staff.dto.js'
import { StaffRepository } from '../repositories/staff.repository.js'

export class UpdateStaffService {
    constructor(private staffRepository: StaffRepository) {}

    async execute(id: string, data: UpdateStaffDTO) {
        const staff = await this.staffRepository.findById(id)
        if (!staff) throw new AppError('Membro não encontrado.', 404)

        if (data.email && data.email !== staff.email) {
            const emailExists = await this.staffRepository.findByEmail(data.email)
            if (emailExists) throw new AppError('Este e-mail já está em uso por outro membro.', 409)
        }

        const updatedStaff = await this.staffRepository.update(id, data)

        logger.info('Staff atualizado com sucesso: %s (Atualizado por: %s)', updatedStaff.email, data.atualizadoPor)
        return updatedStaff
    }
}

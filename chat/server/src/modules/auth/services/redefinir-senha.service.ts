import bcrypt from 'bcrypt'
import logger from '../../../config/logger.js'
import { AppError } from '../../../shared/errors/AppError.js'
import { StaffRepository } from '../../staff/repositories/staff.repository.js'
import { UsuarioRepository } from '../../usuarios/repositories/usuario.repository.js'
import type { RedefinirSenhaDTO } from '../dtos/redefinir-senha.dto.js'

export class RedefinirSenhaService {
    constructor(
        private staffRepository: StaffRepository,
        private usuarioRepository: UsuarioRepository,
    ) {}

    async execute({ token, novaSenha }: RedefinirSenhaDTO): Promise<void> {
        // 1. Tenta no Staff
        let user = await this.staffRepository.findByValidResetToken(token)
        let repository: any = this.staffRepository

        // 2. Se não for staff, tenta no Usuario
        if (!user) {
            user = await this.usuarioRepository.findByValidResetToken(token)
            repository = this.usuarioRepository
        }

        if (!user) {
            throw new AppError('Token inválido ou expirado.', 400)
        }

        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(novaSenha, salt)

        // 3. Atualiza no repositório correto
        await repository.update(user.id, {
            senha: hashedPassword,
            resetToken: null,
            resetTokenExpires: null,
            atualizadoPor: user.id,
        })

        logger.info('Senha de %s redefinida com sucesso.', user.email)
    }
}

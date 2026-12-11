import bcrypt from 'bcrypt'
import logger from '../../../config/logger.js'
import { AppError } from '../../../shared/errors/AppError.js'
import type { TokenPayload } from '../../../shared/types/token-payload.js'
import { StaffRepository } from '../../staff/repositories/staff.repository.js'
import { UsuarioRepository } from '../../usuarios/repositories/usuario.repository.js'
import type { LoginDTO } from '../dtos/login.dto.js'
import { mapUserToLoginResponse } from '../mappers/user.mapper.js'
import { TokenService } from '../services/token.service.js'

export class LoginService {
    constructor(
        private staffRepository: StaffRepository,
        private usuarioRepository: UsuarioRepository,
    ) {}

    async execute({ email, senha }: LoginDTO) {
        const jwtSecret = process.env.JWT_SECRET

        if (!jwtSecret) {
            logger.error('Falha crítica: JWT_SECRET não definido')
            throw new AppError('Erro interno de configuração.', 500)
        }

        const tokenService = new TokenService(jwtSecret)
        let tokenPayload: TokenPayload
        let token: string

        // 1. Tentar encontrar primeiro no Staff (HQ)
        const staff = await this.staffRepository.findByEmail(email)

        if (staff) {
            // Validação de senha para Staff
            const isPasswordValid = await bcrypt.compare(senha, staff.senha)
            if (!isPasswordValid) {
                logger.warn('Senha incorreta para Staff: %s', email)
                throw new AppError('Credenciais inválidas.', 401)
            }

            if (!staff.isActive) {
                throw new AppError('Conta inativa. Contate o suporte.', 403)
            }

            tokenPayload = { id: staff.id, isStaff: true }
            token = tokenService.generateToken(tokenPayload)

            logger.info('Login realizado com sucesso no HQ: %s', staff.email)

            return mapUserToLoginResponse(staff, token)
        }

        // 2. Se não encontrou Staff, tenta no Usuario (Desk)
        const usuario = await this.usuarioRepository.findByEmail(email)

        if (!usuario) {
            logger.warn('Tentativa de login: E-mail não encontrado: %s', email)
            throw new AppError('Credenciais inválidas.', 401)
        }

        // Validação de senha para Usuário
        const isUserPasswordValid = await bcrypt.compare(senha, usuario.senha)
        if (!isUserPasswordValid) {
            logger.warn('Senha incorreta para Usuário: %s', email)
            throw new AppError('Credenciais inválidas.', 401)
        }

        if (!usuario.isActive) {
            throw new AppError('Acesso desativado para este usuário.', 403)
        }

        // 3. Gera o Token para Usuário (Desk)
        tokenPayload = { id: usuario.id, isStaff: false }
        token = tokenService.generateToken(tokenPayload)

        logger.info('Login realizado com sucesso no Desk: %s', usuario.email)

        // 4. Retorna os dados com os vínculos (necessário para o SelectWorkspace)
        return mapUserToLoginResponse(usuario, token)
    }
}

import bcrypt from 'bcrypt'
import crypto from 'crypto'
import logger from '../../../config/logger.js'
import { AppError } from '../../../shared/errors/AppError.js'
import { sendEmail } from '../../../shared/services/mailService.js'
import type { CreateStaffDTO } from '../dtos/create-staff.dto.js'
import { StaffRepository } from '../repositories/staff.repository.js'

export class CreateStaffService {
    constructor(private staffRepository: StaffRepository) {}

    async execute(data: CreateStaffDTO) {
        const existingStaff = await this.staffRepository.findByEmail(data.email)
        if (existingStaff) {
            throw new AppError('Este e-mail já está em uso.', 409)
        }

        const randomTempPassword = crypto.randomBytes(20).toString('hex')
        const salt = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(randomTempPassword, salt)

        const resetToken = crypto.randomBytes(32).toString('hex')
        const resetTokenExpires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)

        const newStaff = await this.staffRepository.create({
            ...data,
            senha: hashedPassword,
            resetToken,
            resetTokenExpires,
            criadoEm: new Date(),
        })

        const hqUrl = process.env.FRONTEND_URL || 'http://localhost:5173'
        const setupUrl = `${hqUrl}/redefinir-senha?token=${resetToken}`

        const emailHtml = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2>Bem-vindo à equipa, ${data.nome}!</h2>
                <p>A sua conta para gerir o painel da Sede ConnectHQ foi criada.</p>
                <p>Clique no botão abaixo para definir a sua senha de acesso e entrar no sistema:</p>
                <a href="${setupUrl}" style="display: inline-block; padding: 12px 24px; background-color: #2563eb; color: white; text-decoration: none; border-radius: 6px; font-weight: bold; margin: 20px 0;">
                    Definir Senha e Entrar
                </a>
            </div>
        `

        sendEmail(data.email, 'Convite de Acesso - ConnectHQ', emailHtml).catch((err) => {
            logger.error('Falha ao enviar convite para o Staff %s: %O', data.email, err)
        })

        logger.info('Novo membro de staff criado. ID: %s (Criado por: %s)', newStaff.id, data.criadoPor)
        return newStaff
    }
}

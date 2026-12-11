import crypto from 'crypto'
import logger from '../../../config/logger.js'
import { AppError } from '../../../shared/errors/AppError.js'
import { sendEmail } from '../../../shared/services/mailService.js'
import { StaffRepository } from '../repositories/staff.repository.js'

export class ResendStaffEmailService {
    constructor(private staffRepository: StaffRepository) {}

    async execute(id: string) {
        const staff = await this.staffRepository.findById(id)
        if (!staff) throw new AppError('Membro não encontrado.', 404)

        const resetToken = crypto.randomBytes(32).toString('hex')
        const resetTokenExpires = new Date(Date.now() + 3600000)

        await this.staffRepository.updateToken(id, resetToken, resetTokenExpires)

        const hqUrl = process.env.FRONTEND_URL || 'http://localhost:5173'
        const resetUrl = `${hqUrl}/redefinir-senha?token=${resetToken}`

        const emailHtml = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                <h2>Recuperação de Senha</h2>
                <p>Olá, ${staff.nome}.</p>
                <p>Foi solicitado um novo link de acesso para a sua conta.</p>
                <a href="${resetUrl}" style="display: inline-block; padding: 10px 20px; background-color: #2563eb; color: white; text-decoration: none; border-radius: 5px; margin: 15px 0;">
                    Definir Nova Senha
                </a>
            </div>
        `

        const emailSent = await sendEmail(staff.email, 'Novo Link de Acesso - ConnectHQ', emailHtml)

        if (!emailSent) {
            throw new AppError('Falha ao enviar e-mail. Verifique as configurações SMTP.', 500)
        }

        logger.info('E-mail de recuperação forçado enviado para o staff ID %s', id)
    }
}

import crypto from 'crypto'
import db from '../../../config/db.js'
import logger from '../../../config/logger.js'
import { AppError } from '../../../shared/errors/AppError.js'
import { sendEmail } from '../../../shared/services/mailService.js'
import { EmpresaRepository } from '../repositories/empresa.repository.js'

export class ResendWelcomeEmailService {
    constructor(private empresaRepository: EmpresaRepository) {}

    async execute(empresaId: string): Promise<void> {
        // 1. Verificar se a empresa existe
        const empresa = await this.empresaRepository.findById(empresaId)
        if (!empresa) {
            throw new AppError('Empresa não encontrada.', 404)
        }

        // 2. Encontrar o administrador da empresa
        // Como o Repository já traz usuários no findById, podemos usar de lá ou buscar direto
        const admin = await db.usuario.findFirst({
            where: { empresaId, role: 'ADMIN', isActive: true },
        })

        if (!admin) {
            throw new AppError('Nenhum administrador ativo encontrado para esta empresa.', 404)
        }

        // 3. Gerar novo token de acesso
        const resetToken = crypto.randomBytes(32).toString('hex')
        const resetTokenExpires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 dias

        await db.usuario.update({
            where: { id: admin.id },
            data: { resetToken, resetTokenExpires },
        })

        // 4. Preparar e enviar o e-mail
        const deskUrl = process.env.DESK_URL || 'http://localhost:5174'
        const setupUrl = `${deskUrl}/criar-senha?token=${resetToken}`

        const emailHtml = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333;">
                <h2>Novo link de acesso, ${admin.nome}!</h2>
                <p>Foi solicitado o reenvio do seu link de acesso para o <strong>ConnectDesk</strong>.</p>
                <p>Clique no botão abaixo para definir sua senha e acessar a plataforma:</p>
                <div style="text-align: center; margin: 30px 0;">
                    <a href="${setupUrl}" style="background-color: #2563eb; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
                        Definir Senha e Aceder
                    </a>
                </div>
                <p style="font-size: 12px; color: #999;">Este link expira em 7 dias.</p>
            </div>
        `

        const emailSent = await sendEmail(admin.email, 'Novo Link de Acesso - ConnectDesk', emailHtml)

        if (!emailSent) {
            logger.error('Falha no SMTP ao tentar reenviar e-mail para %s', admin.email)
            throw new AppError('Falha ao enviar o e-mail. Verifique as configurações de SMTP.', 500)
        }

        logger.info('E-mail de boas-vindas reenviado para EmpresaID: %s', empresaId)
    }
}

// server/src/modules/usuarios/services/RecuperarSenhaService.ts
import crypto from 'crypto'
import logger from '../../../config/logger.js'
import { AppError } from '../../../shared/errors/AppError.js'
import { sendEmail } from '../../../shared/services/mailService.js'
import { StaffRepository } from '../../staff/repositories/staff.repository.js'
import { UsuarioRepository } from '../../usuarios/repositories/usuario.repository.js'

export class RecuperarSenhaService {
    constructor(
        private staffRepository: StaffRepository,
        private usuarioRepository: UsuarioRepository,
    ) {}

    async execute(email: string, origin: string): Promise<void> {
        // Buscamos em ambas as tabelas
        const staff = await this.staffRepository.findByEmail(email)
        const usuario = !staff ? await this.usuarioRepository.findByEmail(email) : null

        // Definimos o alvo e o repositório de forma dinâmica
        const targetUser = staff || usuario
        const repository: any = staff ? this.staffRepository : this.usuarioRepository

        // Se o e-mail não existir em nenhum lugar, encerra silenciosamente
        if (!targetUser) {
            logger.info('Tentativa de recuperação para e-mail inexistente: %s', email)
            return
        }

        // Geração do Token
        const resetToken = crypto.randomBytes(32).toString('hex')
        const resetTokenExpires = new Date(Date.now() + 3600000) // 1 hora

        // Salva o token no repositório identificado
        await repository.update(targetUser.id, {
            resetToken,
            resetTokenExpires,
        })

        // 5. Monta a URL correta baseada no contexto identificado
        // Definimos os contextos baseados em quem encontramos
        const contextName = staff ? 'Painel Administrativo (HQ)' : 'Painel de Atendimento (Desk)'
        const baseUrl = origin || (staff ? process.env.WEB_HQ_URL : process.env.WEB_DESK_URL)
        const isFirstAccess = !targetUser.senha
        const route = isFirstAccess ? 'criar-senha' : 'redefinir-senha'
        const resetUrl = `${baseUrl}/${route}?token=${resetToken}`

        const subject = isFirstAccess
            ? `Bem-vindo ao ConnectHQ - Defina sua senha`
            : `Recuperação de Senha - ${contextName}`

        const emailHtml = `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #333; border: 1px solid #eee; padding: 20px; border-radius: 10px;">
                <h2 style="color: #2563eb;">${isFirstAccess ? 'Bem-vindo!' : 'Recuperação de Senha'}</h2>
                <p>Olá, <strong>${targetUser.nome}</strong>.</p>
                <p>${
                    isFirstAccess
                        ? `Sua conta no <strong>${contextName}</strong> foi criada. Para começar, você precisa definir sua senha de acesso:`
                        : `Recebemos um pedido para redefinir a sua senha de acesso ao <strong>${contextName}</strong>.`
                }</p>
                <div style="text-align: center; margin: 30px 0;">
                    <a href="${resetUrl}" style="display: inline-block; padding: 12px 24px; background-color: #2563eb; color: white; text-decoration: none; border-radius: 6px; font-weight: bold;">
                        ${isFirstAccess ? 'Criar Minha Senha' : 'Redefinir Minha Senha'}
                    </a>
                </div>
                <p style="font-size: 12px; color: #666; border-top: 1px solid #eee; padding-top: 15px;">
                    Este link é válido por 1 hora. Se não foi você quem solicitou, ignore este e-mail.<br>
                    <strong>Equipe ConnectHQ</strong>
                </p>
            </div>
        `

        const emailSent = await sendEmail(targetUser.email, subject, emailHtml)

        if (!emailSent) {
            logger.error('Falha no envio de e-mail para %s', targetUser.email)
            throw new AppError('Falha ao enviar o e-mail.', 500)
        }

        logger.info('E-mail de %s enviado para: %s', route, targetUser.email)
    }
}

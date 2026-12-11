import nodemailer from 'nodemailer'
import logger from '../../config/logger.js'

/**
 * Serviço global de disparo de e-mails transacionais.
 * * @param to E-mail do destinatário
 * @param subject Assunto do e-mail
 * @param html Corpo do e-mail em formato HTML
 * @returns boolean indicando sucesso ou falha no envio
 */
export const sendEmail = async (to: string, subject: string, html: string): Promise<boolean> => {
    try {
        // Validação básica de segurança: Garantir que as variáveis de ambiente existam
        if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
            logger.error('Configurações de SMTP ausentes no arquivo .env')
            return false
        }

        const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT) || 587,
            secure: process.env.SMTP_SECURE === 'true', // true para porta 465, false para 587/25
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        })

        const mailOptions = {
            from: `"${process.env.MAIL_FROM_NAME || 'ConnectDesk'}" <${process.env.MAIL_FROM_ADDRESS || process.env.SMTP_USER}>`,
            to,
            subject,
            html,
        }

        const info = await transporter.sendMail(mailOptions)

        logger.info('E-mail enviado com sucesso para %s | MessageId: %s', to, info.messageId)
        return true
    } catch (error) {
        logger.error('Falha crítica ao tentar enviar e-mail para %s: %O', to, error)
        return false
    }
}

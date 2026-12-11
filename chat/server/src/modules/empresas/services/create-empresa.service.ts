import bcrypt from 'bcrypt'
import crypto from 'crypto'
import db from '../../../config/db.js'
import logger from '../../../config/logger.js'
import { AppError } from '../../../shared/errors/AppError.js'
import { sendEmail } from '../../../shared/services/mailService.js'
import type { CreateEmpresaDTO } from '../dtos/create-empresa.dto.js'
import { EmpresaRepository } from '../repositories/empresa.repository.js'

export class CreateEmpresaService {
    constructor(private empresaRepository: EmpresaRepository) {}

    async execute(data: CreateEmpresaDTO) {
        const slugExists = await this.empresaRepository.findBySlug(data.slug)
        if (slugExists) {
            throw new AppError('Este slug já está em uso por outra empresa.', 409)
        }

        if (data.cnpj) {
            const cnpjExists = await this.empresaRepository.findByCnpj(data.cnpj)
            if (cnpjExists) {
                throw new AppError('Este CNPJ já está cadastrado no sistema.', 409)
            }
        }

        const usuarioExistente = await db.usuario.findUnique({
            where: { email: data.emailResponsavel },
        })

        const isNewUser = !usuarioExistente

        let hashedPass: string | null = null
        let resetToken: string | null = null
        let expires: Date | null = null

        if (isNewUser) {
            const randomTempPassword = crypto.randomBytes(20).toString('hex')
            const salt = await bcrypt.genSalt(10)
            hashedPass = await bcrypt.hash(randomTempPassword, salt)
            resetToken = crypto.randomBytes(32).toString('hex')
            expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
        }

        const newEmpresa = await this.empresaRepository.create(data, {
            isNewUser,
            usuarioId: usuarioExistente?.id || null,
            hashedPass,
            resetToken,
            expires,
        })

        const deskUrl = process.env.DESK_URL || 'http://localhost:5174'

        if (isNewUser) {
            const setupUrl = `${deskUrl}/criar-senha?token=${resetToken}`
            const emailHtml = `
                <div style="font-family: sans-serif; max-width: 600px; color: #333;">
                    <h2>Bem-vindo à plataforma, ${data.nomeResponsavel}!</h2>
                    <p>A conta para a empresa <strong>${data.razaoSocial}</strong> foi criada.</p>
                    <p>Para definir sua senha de acesso, clique no botão abaixo:</p>
                    <a href="${setupUrl}" style="background: #2563eb; color: #fff; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
                        Definir Minha Senha
                    </a>
                </div>
            `
            sendEmail(data.emailResponsavel, 'Bem-vindo! Defina sua senha', emailHtml).catch((err) =>
                logger.error('Falha e-mail: %O', err),
            )
        } else {
            const loginUrl = `${deskUrl}/login`
            const emailHtml = `
                <div style="font-family: sans-serif; max-width: 600px; color: #333;">
                    <h2>Novo Workspace Adicionado!</h2>
                    <p>Olá, ${usuarioExistente.nome}!</p>
                    <p>A empresa <strong>${data.razaoSocial}</strong> foi adicionada à sua conta.</p>
                    <p>Pode aceder usando o seu e-mail e senha atuais:</p>
                    <a href="${loginUrl}" style="background: #10b981; color: #fff; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
                        Fazer Login
                    </a>
                </div>
            `
            sendEmail(data.emailResponsavel, 'Novo Workspace Criado', emailHtml).catch((err) =>
                logger.error('Falha e-mail: %O', err),
            )
        }

        return newEmpresa
    }
}

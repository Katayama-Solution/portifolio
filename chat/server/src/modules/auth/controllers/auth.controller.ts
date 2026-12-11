import type { Request, Response } from 'express'
import { AppError } from '../../../shared/errors/AppError.js'
import { StaffRepository } from '../../staff/repositories/staff.repository.js'
import { UsuarioRepository } from '../../usuarios/repositories/usuario.repository.js'
import { LoginService } from '../services/login.service.js'
import { RecuperarSenhaService } from '../services/recuperar-senha.service.js'
import { RedefinirSenhaService } from '../services/redefinir-senha.service.js'

// Instanciamos o repository apenas uma vez para o controller
const staffRepository = new StaffRepository()
const usuarioRepository = new UsuarioRepository()

export const login = async (req: Request, res: Response): Promise<void> => {
    const { email, senha } = req.body

    if (!email || !senha) {
        throw new AppError('Email e senha são obrigatórios.', 400)
    }

    if (typeof email !== 'string' || typeof senha !== 'string') {
        throw new AppError('Email e senha devem ser texto.', 400)
    }

    const loginService = new LoginService(staffRepository, usuarioRepository)
    const result = await loginService.execute({ email, senha })

    res.status(200).json(result)
}

export const recuperarSenha = async (req: Request, res: Response): Promise<void> => {
    const { email, origin } = req.body

    if (!email) {
        throw new AppError('O e-mail é obrigatório.', 400)
    }

    if (!origin) {
        throw new AppError('A origem é obrigatória.', 400)
    }

    if (typeof email !== 'string') {
        throw new AppError('O e-mail deve ser um texto válido.', 400)
    }

    const recuperarService = new RecuperarSenhaService(staffRepository, usuarioRepository)
    await recuperarService.execute(email, origin)

    res.status(200).json({ message: 'Se o e-mail existir, você receberá um link de recuperação em breve.' })
}

export const redefinirSenha = async (req: Request, res: Response): Promise<void> => {
    const { token, novaSenha } = req.body

    if (!token || !novaSenha || typeof token !== 'string' || typeof novaSenha !== 'string') {
        throw new AppError('Token e nova senha são obrigatórios.', 400)
    }

    const redefinirService = new RedefinirSenhaService(staffRepository, usuarioRepository)
    await redefinirService.execute({ token, novaSenha: novaSenha })

    res.status(200).json({ message: 'Senha redefinida com sucesso! Você já pode fazer login.' })
}

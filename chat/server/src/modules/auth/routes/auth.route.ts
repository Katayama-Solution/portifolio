import { Router } from 'express'
import { login, recuperarSenha, redefinirSenha } from '../controllers/auth.controller.js'

const authRouter = Router()

authRouter.post('/login', login)
authRouter.post('/recuperar-senha', recuperarSenha)
authRouter.post('/redefinir-senha', redefinirSenha)

export { authRouter }

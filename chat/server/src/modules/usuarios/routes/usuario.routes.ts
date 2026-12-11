import { Router } from 'express'
import { authStaff } from '../../../shared/middlewares/auth-staff.js'
import { authUsuario } from '../../../shared/middlewares/auth-usuario.js'
import { listUsuariosClientes, toggleUsuarioStatus, updateUsuarioStatus } from '../controllers/usuario.controller.js'

const usuarioRouter = Router()

usuarioRouter.get('/', authStaff, listUsuariosClientes)
usuarioRouter.patch('/:id/toggle-status', authStaff, toggleUsuarioStatus)
usuarioRouter.put('/status', authUsuario, updateUsuarioStatus)

export { usuarioRouter }

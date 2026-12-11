import { Router, type RequestHandler } from 'express'
import { authStaff } from '../../../shared/middlewares/auth-staff.js'
import { authUsuario } from '../../../shared/middlewares/auth-usuario.js'
import { EmpresaController } from '../controllers/empresa.controller.js'

const empresaRouter = Router()
const controller = new EmpresaController()

const requireStaff = authStaff as RequestHandler
const requireUser = authUsuario as RequestHandler

// ==========================================
// 1. ROTAS DO PAINEL DO CLIENTE (DESK / USUÁRIO)
// ✨ Devem vir primeiro para não serem confundidas com o /:id
// ==========================================
empresaRouter.put('/config-whatsapp', requireUser, (req, res) => controller.updateConfigWA(req, res))
empresaRouter.put('/widget-config', requireUser, (req, res) => controller.updateWidgetConfig(req, res))

// ==========================================
// 2. ROTAS DO BACKOFFICE (HQ / STAFF)
// ==========================================
empresaRouter.get('/', requireStaff, (req, res) => controller.listEmpresas(req, res))
empresaRouter.post('/', requireStaff, (req, res) => controller.createEmpresa(req, res))

// ✨ Esta rota /:id é "fominha", ela pega qualquer PUT que vier.
// Por isso ela fica por último.
empresaRouter.put('/:id', requireStaff, (req, res) => controller.updateEmpresa(req, res))

empresaRouter.delete('/:id', requireStaff, (req, res) => controller.softDeleteEmpresa(req, res))
empresaRouter.post('/:id/reenviar-email', requireStaff, (req, res) => controller.resendEmpresaEmail(req, res))

export { empresaRouter }

import { Router, type RequestHandler } from 'express'
import { authUsuario } from '../../../shared/middlewares/auth-usuario.js'
import { StatusController } from '../controllers/StatusController.js'

const ticketRouter = Router()
const statusController = new StatusController()

const requireUser = authUsuario as RequestHandler

// ==========================================
// ROTAS DE STATUS
// ==========================================
ticketRouter.get('/status-externos', requireUser, (req, res) => statusController.listExternos(req, res))
ticketRouter.get('/status', requireUser, (req, res) => statusController.listInternos(req, res))
ticketRouter.post('/status/reorder', requireUser, (req, res) => statusController.reorder(req, res))
ticketRouter.post('/status', requireUser, (req, res) => statusController.create(req, res))
ticketRouter.delete('/status/:id', requireUser, (req, res) => statusController.delete(req, res))

export { ticketRouter }

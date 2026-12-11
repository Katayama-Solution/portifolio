import { Router } from 'express'
import { authUsuario } from '../../../shared/middlewares/auth-usuario.js'
import { TagController } from '../controllers/TagController.js'

const tagRouter = Router()
const controller = new TagController()

tagRouter.use(authUsuario)

tagRouter.get('/', (req, res) => controller.index(req, res))
tagRouter.post('/', (req, res) => controller.store(req, res))
tagRouter.post('/assign', (req, res) => controller.assignToTicket(req, res))

export { tagRouter }

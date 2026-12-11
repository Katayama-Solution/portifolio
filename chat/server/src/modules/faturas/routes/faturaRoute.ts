import { Router } from 'express'
import { authStaff } from '../../../shared/middlewares/auth-staff.js'
import { createFatura, listFaturas, updateFaturaStatus } from '../controllers/faturaController.js'

const faturaRouter = Router()

faturaRouter.use(authStaff) // Aplica o middleware em todas as rotas abaixo de uma vez!

faturaRouter.get('/', listFaturas)
faturaRouter.post('/', createFatura)
faturaRouter.put('/:id/status', updateFaturaStatus)

export { faturaRouter }

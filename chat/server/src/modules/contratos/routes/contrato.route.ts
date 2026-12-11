import { Router } from 'express'
import { authStaff } from '../../../shared/middlewares/auth-staff.js'
import {
    createContrato,
    listContratos,
    softDeleteContrato,
    updateContrato,
} from '../controllers/contrato.controller.js'

const contratoRouter = Router()

contratoRouter.use(authStaff) // Aplica o middleware em todas as rotas abaixo de uma vez!

contratoRouter.get('/', listContratos)
contratoRouter.post('/', createContrato)
contratoRouter.put('/:id', updateContrato)
contratoRouter.delete('/:id', softDeleteContrato)

export { contratoRouter }

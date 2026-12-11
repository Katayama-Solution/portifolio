import { Router } from 'express'
import { authStaff } from '../../../shared/middlewares/auth-staff.js'
import { createPlano, listPlanos, softDeletePlano, updatePlano } from '../controllers/plano.controller.js'

const planoRouter = Router()

planoRouter.use(authStaff)

planoRouter.get('/', listPlanos)
planoRouter.post('/', createPlano)
planoRouter.put('/:id', updatePlano)
planoRouter.delete('/:id', softDeletePlano)

export { planoRouter }

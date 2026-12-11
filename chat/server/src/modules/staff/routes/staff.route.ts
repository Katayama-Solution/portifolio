import { Router } from 'express'
import { authStaff } from '../../../shared/middlewares/auth-staff.js'
import {
    createStaff,
    listStaff,
    resendStaffEmail,
    softDeleteStaff,
    updateStaff,
} from '../controllers/staff.controller.js'

const staffRouter = Router()

staffRouter.use(authStaff)

staffRouter.get('/', listStaff)
staffRouter.post('/', createStaff)
staffRouter.put('/:id', updateStaff)
staffRouter.delete('/:id', softDeleteStaff)
staffRouter.post('/:id/reenviar-email', resendStaffEmail)

export { staffRouter }

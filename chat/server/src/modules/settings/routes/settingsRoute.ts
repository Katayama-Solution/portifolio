import { Router } from 'express'
import { authStaff } from '../../../shared/middlewares/auth-staff.js'
import { getSettings, updateSettings } from '../controllers/settingsController.js'

const settingsRouter = Router()

settingsRouter.use(authStaff)

settingsRouter.get('/', getSettings)
settingsRouter.put('/', updateSettings)

export { settingsRouter }

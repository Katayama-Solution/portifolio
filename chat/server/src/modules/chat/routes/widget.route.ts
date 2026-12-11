import { Router } from 'express'
import { upload } from '../../../config/upload.js'
import { WidgetController } from '../controllers/WidgetController.js'

const widgetRouter = Router()
const controller = new WidgetController()

widgetRouter.get('/config/:publicToken', (req, res) => controller.getPublicConfig(req, res))
widgetRouter.post('/messages', (req, res) => controller.storeMessage(req, res))
widgetRouter.get('/messages', (req, res) => controller.getHistory(req, res))
widgetRouter.post('/media', upload.single('file'), (req, res) => controller.sendMedia(req, res))
widgetRouter.post('/finish', (req, res) => controller.finishChat(req, res))

export { widgetRouter }

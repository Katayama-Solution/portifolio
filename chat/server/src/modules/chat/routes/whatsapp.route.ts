import { Router } from 'express'
import { WhatsAppWebhook } from '../webhooks/WhatsAppWebhook.js'

const whatsappRouter = Router()
const webhook = new WhatsAppWebhook()

// Sem middlewares de autenticação
whatsappRouter.get('/webhook', (req, res) => webhook.verify(req, res))
whatsappRouter.post('/webhook', (req, res) => webhook.handler(req, res))

export { whatsappRouter }

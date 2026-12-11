import { Router } from 'express'
import { upload } from '../../../config/upload.js' // Lembre-se do multer se usar media
import { authUsuario } from '../../../shared/middlewares/auth-usuario.js'
import { MessageController } from '../controllers/MessageController.js'

const chatRouter = Router()
const controller = new MessageController()

chatRouter.use(authUsuario)

// ==========================================
// ROTAS DE MENSAGERIA E CONVERSAS
// ==========================================

// Lista as conversas da barra lateral (Tickets ativos com a última mensagem)
chatRouter.get('/', (req, res) => controller.index(req, res))

// Busca o histórico de mensagens de uma conversa específica
chatRouter.get('/:ticketId/messages', (req, res) => controller.getMessages(req, res))

// Envia uma mensagem de texto (Agente humano)
chatRouter.post('/', (req, res) => controller.store(req, res))

// Envia mídia (Arquivo/Foto) do Agente humano
chatRouter.post('/media', upload.single('file'), (req, res) => controller.sendMedia(req, res))

// ==========================================
// ROTAS DE INFRAESTRUTURA DO CHAT
// ==========================================

// ✨ Mudamos de '/status' para '/whatsapp-status' para não dar conflito com o módulo de tickets!
chatRouter.get('/whatsapp-status', (req, res) => controller.checkWAStatus(req, res))

export { chatRouter }

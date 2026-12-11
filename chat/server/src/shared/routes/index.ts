import { Router } from 'express'
import { chatRouter } from '../../modules/chat/routes/chat.route.js'
import { authRouter } from '../../modules/auth/routes/auth.route.js'
import { tagRouter } from '../../modules/chat/routes/tag.route.js'
import { whatsappRouter } from '../../modules/chat/routes/whatsapp.route.js'
import { contratoRouter } from '../../modules/contratos/routes/contrato.route.js'
import { dashboardRouter } from '../../modules/dashboard/routes/dashboard.route.js'
import { empresaRouter } from '../../modules/empresas/routes/empresa.route.js'
import { faturaRouter } from '../../modules/faturas/routes/faturaRoute.js'
import { planoRouter } from '../../modules/plano/routes/plano.route.js'
import { settingsRouter } from '../../modules/settings/routes/settingsRoute.js'
import { staffRouter } from '../../modules/staff/routes/staff.route.js'
import { usuarioRouter } from '../../modules/usuarios/routes/usuario.routes.js'
import { widgetRouter } from '../../modules/chat/routes/widget.route.js'
import { ticketRouter } from '../../modules/tickets/routes/ticket.routes.js'

const routes = Router()

// ==========================================
// ROTAS DE ATENDIMENTO (AGENTE)
// ==========================================
// Tudo que o atendente faz no painel (listagem, enviar msg). Ex: POST /api/chat
routes.use('/chat', chatRouter)

// Gestão de Tickets (Nossas Etapas e Status Internos/Externos)
routes.use('/tickets', ticketRouter)

// Gestão de Tags. Ex: GET /api/tags
routes.use('/tags', tagRouter)

// ==========================================
// ROTAS DE INTEGRAÇÃO EXTERNA (PÚBLICAS)
// ==========================================
// O Widget instalado no site do cliente. Ex: POST /api/widget/messages
routes.use('/widget', widgetRouter)

// O Webhook que a Meta chama quando alguém manda mensagem. Ex: POST /api/whatsapp/webhook
routes.use('/whatsapp', whatsappRouter)

// ==========================================
// ROTAS ADMINISTRATIVAS
// ==========================================
// Configurações da Empresa, WhatsApp, Widget, etc.
routes.use('/auth', authRouter)
routes.use('/contratos', contratoRouter)
routes.use('/dashboard', dashboardRouter)
routes.use('/empresas', empresaRouter)
routes.use('/faturas', faturaRouter)
routes.use('/planos', planoRouter)
routes.use('/settings', settingsRouter)
routes.use('/staff', staffRouter)
routes.use('/usuarios', usuarioRouter)

export { routes }

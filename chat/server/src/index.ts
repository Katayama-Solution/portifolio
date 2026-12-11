import cors from 'cors'
import 'dotenv/config'
import express, { type NextFunction, type Request, type Response } from 'express'
import { createServer } from 'http'
import path from 'path'
import { Server } from 'socket.io'
import logger from './config/logger.js'
import { globalErrorHandler } from './shared/middlewares/global-error-handler.js'
import { routes } from './shared/routes/index.js'
import db from './config/db.js'

// ==========================================
// CONFIGURAÇÕES
// ==========================================
const app = express()
const PORT = process.env.PORT || 3333

// ==========================================
// MIDDLEWARES GLOBAIS
// ==========================================
app.use(cors()) // Permite requisições do seu Frontend (Vite/React)
app.use(express.json()) // Permite que o Express entenda o req.body em formato JSON
app.use('/files', express.static(path.resolve('uploads'))) // Permite servir arquivos estáticos
app.use(express.static(path.resolve('public')))

// Log de requisições em desenvolvimento (Opcional, mas muito útil)
app.use((req: Request, _res: Response, next: NextFunction) => {
    logger.info('[%s] %s', req.method, req.originalUrl)
    next()
})

// ==========================================
// ROTAS
// ==========================================
// Todas as rotas do seu Backoffice interno ficarão isoladas neste prefixo
app.use('/api', routes)

// Rota de Healthcheck (Para monitoramento do servidor na nuvem)
app.get('/health', (_req: Request, res: Response) => {
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() })
})

// ==========================================
// TRATAMENTO DE ERROS GLOBAL
// ==========================================
// Se qualquer controller "quebrar", o Express joga o erro para cá em vez de derrubar o servidor
app.use(globalErrorHandler)

// ==========================================
// SERVIDOR WEB
// ==========================================
// 1. Criamos o servidor HTTP
const httpServer = createServer(app)

// 2. Inicializamos o Socket.io com CORS configurado
const io = new Server(httpServer, {
    cors: {
        origin: process.env.FRONTEND_URL || '*',
        methods: ['GET', 'POST'],
    },
})

// 3. Gerenciamento de Conexões e Salas (Multi-Tenant)
io.on('connection', async (socket) => {
    const { empresaId, publicToken } = socket.handshake.query
    let roomId = ''

    if (empresaId) {
        // Conexão do Atendente (Painel)
        roomId = `empresa_${empresaId}`
    } else if (publicToken) {
        // Conexão do Visitante (Widget) - Busca o ID real da empresa pelo token público
        const empresa = await db.empresa.findUnique({
            where: { publicToken: String(publicToken) },
            select: { id: true },
        })
        if (empresa) roomId = `empresa_${empresa.id}`
    }

    if (roomId) {
        socket.join(roomId)
        logger.info(`🔌 Cliente conectado à sala: ${roomId}`)
    }
})

// 4. Exportamos o 'io' para usar em outros services
export { io }

// ==========================================
// INICIALIZAÇÃO
// ==========================================
httpServer.listen(PORT, () => {
    logger.info(`🚀 Servidor e WebSocket rodando na porta ${PORT}`)
})

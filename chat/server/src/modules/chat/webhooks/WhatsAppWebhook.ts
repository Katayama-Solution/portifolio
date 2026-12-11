// server/src/modules/chat/webhooks/WhatsAppWebhook.ts
import type { Request, Response } from 'express'
import logger from '../../../config/logger.js'
import { HandleIncomingMessage } from '../services/HandleIncomingMessage.js'

export class WhatsAppWebhook {
    private handleIncomingMessage = new HandleIncomingMessage()

    /**
     * Validação do Webhook (GET) - Exigido pela Meta
     */
    async verify(req: Request, res: Response) {
        const mode = req.query['hub.mode']
        const token = req.query['hub.verify_token']
        const challenge = req.query['hub.challenge']

        const verifyToken = process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN || 'connect_hq_token'

        if (mode === 'subscribe' && token === verifyToken) {
            logger.info('✅ Webhook do WhatsApp verificado com sucesso.')
            return res.status(200).send(challenge)
        }

        return res.status(403).end()
    }

    /**
     * Recebimento de Mensagens (POST)
     */
    async handler(req: Request, res: Response) {
        // Resposta imediata para a Meta (evita retentativas desnecessárias de 20s)
        res.status(200).send('EVENT_RECEIVED')

        const { body } = req

        try {
            if (body.object !== 'whatsapp_business_account') return

            const entry = body.entry?.[0]
            const changes = entry?.changes?.[0]
            const value = changes?.value

            // Se for apenas status de leitura/entrega, ignoramos por enquanto
            if (!value?.messages) return

            // Delegamos toda a lógica que estava no seu router antigo para o Service
            await this.handleIncomingMessage.execute(value)
        } catch (error) {
            logger.error('❌ Erro no processamento do Webhook WhatsApp: %O', error)
        }
    }
}

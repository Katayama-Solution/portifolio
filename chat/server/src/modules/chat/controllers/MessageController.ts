import type { Request, Response } from 'express'
import db from '../../../config/db.js'
import logger from '../../../config/logger.js'
import { TipoRemetente } from '../../../generated/prisma/index.js'
import { io } from '../../../index.js'
import { StorageFactory } from '../../../shared/providers/StorageProvider/StorageFactory.js'
import { WhatsAppService } from '../services/WhatsAppService.js'

export class MessageController {
    private whatsappService = new WhatsAppService()

    /**
     * 1. Enviar Mensagem de Texto (Agente Humano)
     * POST /api/chat
     */
    async store(req: Request, res: Response) {
        const { conteudo, ticketId } = req.body
        const empresaId = req.headers['x-workspace-id'] as string

        if (!conteudo || !ticketId) {
            return res.status(400).json({ error: 'Dados incompletos.' })
        }

        try {
            // 1. Busca o ticket com as informações da empresa e contato
            const ticket = await db.ticket.findFirst({
                where: { id: ticketId, empresaId },
                include: {
                    contato: true,
                    empresa: true,
                },
            })

            if (!ticket) {
                return res.status(404).json({ error: 'Ticket não encontrado.' })
            }

            // 2. Salva a resposta do Atendente no Banco
            const novaMensagem = await db.mensagem.create({
                data: {
                    conteudo,
                    remetente: TipoRemetente.AGENTE,
                    ticketId,
                    tipo: 'text',
                },
                include: { anexos: true },
            })

            // 3. 🚀 Sincronização via Socket.io (ESSENCIAL PARA O WIDGET)
            // Isso envia a mensagem para a sala da empresa, onde o Widget está "ouvindo"
            io.to(`empresa_${empresaId}`).emit('nova_mensagem', novaMensagem)

            // 4. Lógica de Disparo por Canal
            if (ticket.canal === 'WHATSAPP' && ticket.contato.phone) {
                const { waToken, waPhoneId } = ticket.empresa

                if (waToken && waPhoneId) {
                    await this.whatsappService
                        .enviarTexto(waToken, waPhoneId, ticket.contato.phone, conteudo)
                        .catch((err) => logger.error('Erro ao disparar WhatsApp: %O', err))
                } else {
                    logger.warn('Ticket é WhatsApp mas empresa não tem chaves configuradas: %s', empresaId)
                }
            }
            // Se for canal WEB, a mensagem já foi enviada via Socket no passo 3.

            // 5. Atualiza o timestamp do ticket para ele subir na lista lateral
            await db.ticket.update({
                where: { id: ticketId },
                data: {
                    atualizadoEm: new Date(),
                    botAtendendo: false, // Atendente respondeu, desativa a IA
                },
            })

            return res.status(201).json(novaMensagem)
        } catch (error) {
            logger.error('Erro ao processar resposta do atendente: %O', error)
            return res.status(500).json({ error: 'Erro interno ao enviar mensagem' })
        }
    }

    /**
     * 2. Listar Tickets (Barra Lateral)
     * GET /api/chat
     */
    async index(req: Request, res: Response) {
        const rawEmpresaId = req.headers['x-workspace-id']

        if (!rawEmpresaId || typeof rawEmpresaId !== 'string') {
            return res.status(400).json({ error: 'Workspace não identificado.' })
        }

        const empresaId: string = rawEmpresaId

        try {
            const tickets = await db.ticket.findMany({
                where: { empresaId, isActive: true },
                include: {
                    contato: {
                        select: { nome: true, email: true },
                    },
                    mensagens: {
                        orderBy: { criadoEm: 'desc' },
                        take: 1,
                    },
                },
                orderBy: { atualizadoEm: 'desc' },
            })

            const formattedTickets = tickets.map((ticket) => ({
                id: ticket.id,
                contato: ticket.contato,
                ultimaMensagem: ticket.mensagens[0]?.conteudo || '',
                atualizadoEm: ticket.atualizadoEm,
            }))

            return res.json(formattedTickets)
        } catch (error) {
            logger.error('Erro ao listar tickets: %O', error)
            return res.status(500).json({ error: 'Erro ao carregar conversas' })
        }
    }

    /**
     * 3. Ver Histórico de Mensagens
     * GET /api/chat/:ticketId/messages
     */
    async getMessages(req: Request, res: Response) {
        const { ticketId: rawTicketId } = req.params
        const rawEmpresaId = req.headers['x-workspace-id']

        if (!rawEmpresaId || typeof rawEmpresaId !== 'string') {
            return res.status(400).json({ error: 'Workspace não identificado.' })
        }
        if (!rawTicketId || typeof rawTicketId !== 'string') {
            return res.status(400).json({ error: 'Ticket não identificado.' })
        }

        const empresaId: string = rawEmpresaId
        const ticketId: string = rawTicketId

        try {
            const messages = await db.mensagem.findMany({
                where: {
                    ticketId: ticketId,
                    ticket: { empresaId: empresaId },
                },
                include: { anexos: true }, // ESSENCIAL para o Frontend renderizar mídias
                orderBy: { criadoEm: 'asc' },
            })

            return res.json(messages)
        } catch (error) {
            logger.error('Erro ao buscar mensagens: %O', error)
            return res.status(500).json({ error: 'Erro ao carregar histórico' })
        }
    }

    /**
     * 4. Verificar Status da Conexão com a Meta
     * GET /api/chat/status
     */
    async checkWAStatus(req: Request, res: Response) {
        const rawEmpresaId = req.headers['x-workspace-id']

        if (!rawEmpresaId || typeof rawEmpresaId !== 'string') {
            return res.status(400).json({ error: 'Workspace não identificado.' })
        }

        const empresaId: string = rawEmpresaId

        try {
            const empresa = await db.empresa.findUnique({
                where: { id: empresaId },
                select: { waToken: true, waPhoneId: true },
            })

            if (!empresa?.waToken || !empresa?.waPhoneId) {
                return res.status(400).json({
                    status: 'DISCONNECTED',
                    error: 'Configurações de WhatsApp ausentes.',
                })
            }

            const result = await this.whatsappService.validarConexao(empresa.waToken, empresa.waPhoneId)

            return res.json(result)
        } catch (error) {
            logger.error('Erro ao verificar status do WhatsApp: %O', error)
            return res.status(500).json({ error: 'Erro interno ao validar conexão' })
        }
    }

    /**
     * 5. Enviar arquivo para o WhatsApp
     * POST /api/chat/media
     */
    async sendMedia(req: Request, res: Response) {
        const { ticketId } = req.body
        const file = req.file // Middleware Multer popula este campo
        const empresaId = req.headers['x-workspace-id'] as string

        if (!file || !ticketId) {
            return res.status(400).json({ error: 'Arquivo ou Ticket ausente.' })
        }

        try {
            const ticket = await db.ticket.findFirst({
                where: { id: ticketId, empresaId },
                include: { contato: true, empresa: true },
            })

            if (!ticket?.empresa.waToken || !ticket?.empresa.waPhoneId) {
                return res.status(400).json({ error: 'WhatsApp não configurado.' })
            }

            // 1. Busca a config global no banco (Tabela PlatformaConfig)
            const platformConfig = await db.platformaConfig.findUnique({ where: { id: 1 } })

            // 2. Cria o provedor via Factory
            const storageProvider = StorageFactory.create(
                platformConfig?.storageDriver || 'local',
                platformConfig?.storageConfig, // Passa o JSON do banco
            )

            // 3. Salva (O controller não sabe se é Local ou S3)
            const mediaUrl = await storageProvider.saveFile(req.file!)
            // 4. Upload para os servidores da Meta (Gera ID para o WhatsApp do cliente)
            const mediaId = await this.whatsappService.uploadMedia(
                ticket.empresa.waToken,
                ticket.empresa.waPhoneId,
                file.buffer,
                file.originalname,
                file.mimetype,
            )

            const type = file.mimetype.startsWith('image/') ? 'image' : 'document'

            // 5. Salva no Banco de Dados (Mensagem + Registro de Anexo)
            const novaMsg = await db.mensagem.create({
                data: {
                    conteudo: file!.originalname,
                    remetente: TipoRemetente.AGENTE,
                    ticketId,
                    tipo: type,
                    anexos: {
                        create: {
                            urlArquivo: mediaUrl,
                            nomeArquivo: file!.originalname,
                            tipoArquivo: file!.mimetype,
                            tamanhoBytes: file!.size,
                            mediaId: mediaId,
                        },
                    },
                },
                include: { anexos: true },
            })

            // 6. Envia efetivamente para o smartphone do cliente
            await this.whatsappService.enviarMedia(
                ticket.empresa.waToken,
                ticket.empresa.waPhoneId,
                ticket.contato.phone!,
                mediaId,
                type as 'image' | 'document',
                file!.originalname,
            )

            // 7. Notifica frontend via Socket
            io.to(`empresa_${empresaId}`).emit('nova_mensagem', novaMsg)

            return res.status(201).json(novaMsg)
        } catch (error) {
            logger.error('Erro no sendMedia: %O', error)
            return res.status(500).json({ error: 'Falha ao enviar arquivo.' })
        }
    }
}

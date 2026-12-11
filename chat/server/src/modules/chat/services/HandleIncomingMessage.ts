import db from '../../../config/db.js'
import logger from '../../../config/logger.js'
import { io } from '../../../index.js'
import { StorageFactory } from '../../../shared/providers/StorageProvider/StorageFactory.js'
import { ChatBotService } from './ChatBotService.js'
import { WhatsAppService } from './WhatsAppService.js'

export class HandleIncomingMessage {
    private chatBotService = new ChatBotService()
    private whatsappService = new WhatsAppService()

    async execute(value: any) {
        const message = value.messages[0]
        const contact = value.contacts?.[0]
        const phone = message.from
        const name = contact?.profile?.name || 'Cliente WhatsApp'
        const waPhoneId = value.metadata.phone_number_id

        try {
            // 1. Identificar Empresa e Configurações Globais (Storage)
            const empresa = await db.empresa.findFirst({
                where: { waPhoneId, isActive: true },
            })
            const platformConfig = await db.platformaConfig.findUnique({ where: { id: 1 } })

            if (!empresa || !platformConfig) {
                logger.error(`❌ Empresa ou Configuração não encontrada para o PhoneID: ${waPhoneId}`)
                return
            }

            // 2. Localizar ou Criar o Contato
            const contato = await db.contato.upsert({
                where: { phone_empresaId: { phone, empresaId: empresa.id } },
                update: { nome: name },
                create: { phone, nome: name, empresaId: empresa.id },
            })

            // 3. Localizar ou Criar Ticket Ativo
            let ticket = await db.ticket.findFirst({
                where: { contatoId: contato.id, empresaId: empresa.id, isActive: true },
            })

            if (!ticket) {
                const statusPadrao = await db.statusInterno.findFirst({
                    where: { empresaId: empresa.id },
                })

                ticket = await db.ticket.create({
                    data: {
                        protocolo: `TIC-${Date.now()}`,
                        contatoId: contato.id,
                        empresaId: empresa.id,
                        statusInternoId: statusPadrao?.id || '',
                        canal: 'WHATSAPP',
                    },
                })
                io.to(`empresa_${empresa.id}`).emit('novo_ticket', ticket)
            }

            // 4. Lógica de Mídia (Download se for imagem/documento/audio/video)
            let mediaData: any = null
            const isMedia = ['image', 'video', 'document', 'audio'].includes(message.type)

            if (isMedia && empresa.waToken) {
                try {
                    const mediaId = message[message.type].id
                    // Busca a URL na Meta
                    const metaMedia = await this.whatsappService.getMediaUrl(empresa.waToken, mediaId)
                    // Baixa o binário
                    const buffer = await this.whatsappService.downloadMedia(empresa.waToken, metaMedia.url)

                    // Prepara o arquivo para o Storage
                    const fileToSave = {
                        buffer,
                        originalname: message[message.type].filename || `wa_${mediaId}`,
                        mimetype: metaMedia.mime_type,
                        size: metaMedia.file_size,
                    } as any

                    const storageProvider = StorageFactory.create(
                        platformConfig.storageDriver,
                        platformConfig.storageConfig,
                    )
                    const urlArquivo = await storageProvider.saveFile(fileToSave)

                    mediaData = {
                        urlArquivo,
                        nomeArquivo: fileToSave.originalname,
                        tipoArquivo: fileToSave.mimetype,
                        tamanhoBytes: fileToSave.size,
                        mediaId: mediaId,
                    }
                } catch (err) {
                    logger.error('❌ Erro ao processar mídia do Webhook: %O', err)
                }
            }

            // 5. Definir conteúdo textual
            const textoMensagem = message.text?.body || message[message.type]?.caption || null

            // 6. Salvar Mensagem com Anexo
            const novaMsg = await db.mensagem.create({
                data: {
                    conteudo: textoMensagem,
                    remetente: 'CLIENTE',
                    ticketId: ticket.id,
                    tipo: message.type === 'text' ? 'text' : message.type,
                    externalId: message.id,
                    anexos: mediaData ? { create: mediaData } : undefined,
                },
                include: { anexos: true },
            })

            // 7. Atualizar Ticket e Notificar via Socket
            await db.ticket.update({
                where: { id: ticket.id },
                data: { atualizadoEm: new Date() },
            })

            io.to(`empresa_${empresa.id}`).emit('nova_mensagem', novaMsg)

            // 8. Chamar o Bot de IA se estiver ativo e houver texto
            if (ticket.botAtendendo && textoMensagem) {
                this.chatBotService
                    .responder(ticket.id, empresa.id, textoMensagem)
                    .catch((e) => logger.error('Erro no Bot: %O', e))
            }
        } catch (error) {
            logger.error('❌ Falha crítica no HandleIncomingMessage: %O', error)
        }
    }
}

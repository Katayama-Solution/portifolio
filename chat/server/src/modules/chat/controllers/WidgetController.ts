import type { Request, Response } from 'express'
import db from '../../../config/db.js'
import logger from '../../../config/logger.js'
import { TipoRemetente } from '../../../generated/prisma/index.js'
import { io } from '../../../index.js'
import { StorageFactory } from '../../../shared/providers/StorageProvider/StorageFactory.js'
import { sendEmail } from '../../../shared/services/mailService.js'

// server/src/modules/chat/controllers/WidgetController.ts

export class WidgetController {
    async storeMessage(req: Request, res: Response) {
        // ✨ Agora recebemos os dados de identificação do visitante
        const { conteudo, publicToken, nome, email, telefone } = req.body

        try {
            // 1. Validar a empresa pelo token público
            const empresa = await db.empresa.findUnique({ where: { publicToken } })
            if (!empresa) return res.status(404).json({ error: 'Empresa não encontrada.' })

            // 2. Localizar ou criar o Contato (usando e-mail como chave única por empresa)
            // Se o visitante mudar o nome mas manter o e-mail, o upsert atualiza o nome.
            const contato = await db.contato.upsert({
                where: {
                    email_empresaId: {
                        email: email.toLowerCase(),
                        empresaId: empresa.id,
                    },
                },
                update: { nome, phone: telefone },
                create: {
                    nome,
                    email: email.toLowerCase(),
                    phone: telefone,
                    empresaId: empresa.id,
                },
            })

            // 3. Localizar ou criar um Ticket Ativo para este contato
            let ticket = await db.ticket.findFirst({
                where: { contatoId: contato.id, empresaId: empresa.id, isActive: true },
            })

            const isNewTicket = !ticket // Marcamos se é novo

            if (isNewTicket) {
                const statusPadrao = await db.statusInterno.findFirst({
                    where: { empresaId: empresa.id },
                    orderBy: { criadoEm: 'asc' },
                })

                // Trava de Segurança: Se não tem status, não pode criar o ticket.
                if (!statusPadrao) {
                    logger.error('Empresa %s não possui Status Internos configurados.', empresa.id)
                    return res.status(500).json({ error: 'Erro de configuração da empresa. Contate o suporte.' })
                }

                ticket = await db.ticket.create({
                    data: {
                        protocolo: `WEB-${Date.now()}`,
                        contatoId: contato.id,
                        empresaId: empresa.id,
                        canal: 'WEB',
                        statusInternoId: statusPadrao.id,
                    },
                })
                // Notifica o painel que um novo ticket (e possivelmente novo contato) chegou
                io.to(`empresa_${empresa.id}`).emit('novo_ticket', ticket)

                const config = empresa.widgetConfig as any
                if (config?.menus?.length > 0) {
                    const menuTexto = `Olá ${nome}! Como podemos ajudar hoje? Escolha uma opção abaixo:`
                    await db.mensagem.create({
                        data: {
                            conteudo: menuTexto,
                            remetente: TipoRemetente.IA,
                            ticketId: ticket.id,
                        },
                    })
                    // Nota: O Socket vai emitir a 'nova_mensagem' do cliente abaixo.
                }
            }

            // 4. Salvar a mensagem
            const novaMensagem = await db.mensagem.create({
                data: {
                    conteudo,
                    remetente: TipoRemetente.CLIENTE,
                    ticketId: ticket!.id,
                    tipo: 'text',
                },
                include: { anexos: true },
            })

            // 5. Notifica o Atendente em tempo real
            io.to(`empresa_${empresa.id}`).emit('nova_mensagem', novaMensagem)

            return res.status(201).json(novaMensagem)
        } catch (error) {
            logger.error('Erro no Widget Message: %O', error)
            return res.status(500).json({ error: 'Erro ao processar mensagem.' })
        }
    }

    async getHistory(req: Request, res: Response) {
        const { publicToken, email } = req.query
        try {
            const empresa = await db.empresa.findUnique({ where: { publicToken: String(publicToken) } })
            if (!empresa) return res.status(404).json({ error: 'Empresa não encontrada.' })

            const contato = await db.contato.findUnique({
                where: { email_empresaId: { email: String(email).toLowerCase(), empresaId: empresa.id } },
            })

            // ✨ Se não tem contato, retornamos um objeto vazio de protocolo mas SUCESSO
            if (!contato) return res.json({ protocolo: 'Novo Atendimento', mensagens: [] })

            const ticket = await db.ticket.findFirst({
                where: { contatoId: contato.id, empresaId: empresa.id, isActive: true },
                include: {
                    mensagens: { orderBy: { criadoEm: 'asc' }, include: { anexos: true } },
                },
            })

            return res.json({
                protocolo: ticket?.protocolo || 'Novo Atendimento',
                mensagens: ticket?.mensagens || [],
            })
        } catch (error) {
            return res.status(500).json({ error: 'Erro ao carregar.' })
        }
    }

    async getPublicConfig(req: Request, res: Response) {
        const publicToken = req.params.publicToken as string

        try {
            const empresa = await db.empresa.findUnique({
                where: { publicToken },
                select: {
                    nomeFantasia: true,
                    logoUrl: true,
                    widgetConfig: true,
                },
            })

            if (!empresa) return res.status(404).json({ error: 'Não encontrado' })
            return res.json(empresa)
        } catch (error) {
            return res.status(500).json({ error: 'Erro interno' })
        }
    }

    async sendMedia(req: Request, res: Response) {
        const file = req.file
        const publicToken = req.body.publicToken as string
        const { nome, email, telefone } = req.body

        if (!file || !publicToken) return res.status(400).json({ error: 'Arquivo ou token ausente.' })

        try {
            const empresa = await db.empresa.findUnique({ where: { publicToken } })
            if (!empresa) return res.status(404).json({ error: 'Empresa não encontrada.' })

            const contato = await db.contato.upsert({
                where: { email_empresaId: { email: String(email).toLowerCase(), empresaId: empresa.id } },
                update: { nome, phone: telefone },
                create: { nome, email: String(email).toLowerCase(), phone: telefone, empresaId: empresa.id },
            })

            let ticket = await db.ticket.findFirst({
                where: { contatoId: contato.id, empresaId: empresa.id, isActive: true },
            })

            if (!ticket) {
                const statusPadrao = await db.statusInterno.findFirst({
                    where: { empresaId: empresa.id },
                    orderBy: { criadoEm: 'asc' },
                })
                if (!statusPadrao) throw new Error('Status Interno não configurado.')

                ticket = await db.ticket.create({
                    data: {
                        protocolo: `WEB-${Date.now()}`,
                        contatoId: contato.id,
                        empresaId: empresa.id,
                        canal: 'WEB',
                        statusInternoId: statusPadrao.id,
                    },
                })
                io.to(`empresa_${empresa.id}`).emit('novo_ticket', ticket)
            }

            const platformConfig = await db.platformaConfig.findUnique({ where: { id: 1 } })
            const storageProvider = StorageFactory.create(
                platformConfig?.storageDriver || 'local',
                platformConfig?.storageConfig as any,
            )
            const mediaUrl = await storageProvider.saveFile(file)
            const type = file.mimetype.startsWith('image/') ? 'image' : 'document'

            const novaMsg = await db.mensagem.create({
                data: {
                    conteudo: file.originalname,
                    remetente: TipoRemetente.CLIENTE,
                    ticketId: ticket.id,
                    tipo: type as any,
                    anexos: {
                        create: {
                            urlArquivo: mediaUrl,
                            nomeArquivo: file.originalname,
                            tipoArquivo: file.mimetype,
                            tamanhoBytes: file.size,
                        },
                    },
                },
                include: { anexos: true },
            })

            io.to(`empresa_${empresa.id}`).emit('nova_mensagem', novaMsg)
            return res.status(201).json(novaMsg)
        } catch (error) {
            logger.error('Erro no Widget sendMedia: %O', error)
            return res.status(500).json({ error: 'Falha ao enviar arquivo.' })
        }
    }

    // Encerrar atendimento e enviar cópia por e-mail
    async finishChat(req: Request, res: Response) {
        const { publicToken, email, sendCopy } = req.body

        try {
            const empresa = await db.empresa.findUnique({ where: { publicToken } })
            if (!empresa) return res.status(404).json({ error: 'Empresa não encontrada.' })

            const contato = await db.contato.findUnique({
                where: { email_empresaId: { email: email.toLowerCase(), empresaId: empresa.id } },
            })

            if (!contato) return res.status(404).json({ error: 'Contato não encontrado.' })

            const ticket = await db.ticket.findFirst({
                where: { contatoId: contato.id, empresaId: empresa.id, isActive: true },
                include: { mensagens: { orderBy: { criadoEm: 'asc' } } },
            })

            if (!ticket) return res.status(404).json({ error: 'Nenhum atendimento ativo.' })

            // 1. Enviar cópia por e-mail se solicitado
            if (sendCopy && ticket.mensagens.length > 0) {
                const htmlMensagens = ticket.mensagens
                    .map(
                        (m) =>
                            `<p><strong>${m.remetente}:</strong> ${m.conteudo || '[Arquivo]'}<br>
                     <small>${m.criadoEm.toLocaleString()}</small></p>`,
                    )
                    .join('<hr>')

                const bodyHtml = `
                    <h2>Cópia do seu Atendimento - ${empresa.nomeFantasia}</h2>
                    <p><strong>Protocolo:</strong> ${ticket.protocolo}</p>
                    <div style="padding: 20px; border: 1px solid #eee;">${htmlMensagens}</div>
                `
                await sendEmail(email, `Histórico de Atendimento: ${ticket.protocolo}`, bodyHtml)
            }

            // 2. Encerrar o ticket (Desativar)
            await db.ticket.update({
                where: { id: ticket.id },
                data: { isActive: false, resolvidoEm: new Date() },
            })

            // Notifica o atendente que o chat sumiu
            io.to(`empresa_${empresa.id}`).emit('ticket_encerrado', ticket.id)

            return res.json({ message: 'Encerrado com sucesso.' })
        } catch (error) {
            logger.error('Erro ao encerrar chat: %O', error)
            return res.status(500).json({ error: 'Erro ao encerrar atendimento.' })
        }
    }
}

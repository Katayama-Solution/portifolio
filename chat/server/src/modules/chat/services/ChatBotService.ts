import db from '../../../config/db.js'
import { TipoRemetente } from '../../../generated/prisma/index.js'
import { io } from '../../../index.js'
import { IAProvider } from '../../../shared/providers/IAProvider.js'

const iaProvider = new IAProvider()

export class ChatBotService {
    async responder(ticketId: string, empresaId: string, mensagemCliente: string) {
        // 1. Busca os dados da empresa para dar contexto à IA
        const empresa = await db.empresa.findUnique({ where: { id: empresaId } })

        // 2. O "Cérebro": Definimos as regras de ouro do atendimento
        const promptSistema = `
            Você é o assistente virtual atencioso e educado da empresa "${empresa?.razaoSocial}".

            DIRETRIZES DE ESTILO:
            - Use um tom acolhedor, profissional e prestativo.
            - Sempre comece com uma saudação gentil se for o início da conversa.
            - Chame o cliente pelo nome, se disponível.
            - Use emojis de forma moderada para parecer amigável (ex: 😊, 👍, 🚀).

            REGRAS DE NEGÓCIO:
            - Se o cliente perguntar algo que você não tem certeza, diga: "Sinto muito, não tenho essa informação agora, mas vou verificar com nossa equipe humana para te responder corretamente."
            - Se o cliente demonstrar irritação, seja ainda mais empático e peça desculpas pelo transtorno.
            - Se o cliente pedir para "falar com um atendente" ou "falar com humano", responda: "Com certeza! Estou transferindo você para um de nossos especialistas agora. Por favor, aguarde um instante."

            IMPORTANTE: Responda de forma concisa (máximo 3 parágrafos).
        `

        try {
            // 3. Chama o IAProvider (Gemini) passando o prompt e a mensagem
            const respostaIA = await iaProvider.gerarResposta(promptSistema, mensagemCliente)

            // 4. Salva no banco com o TipoRemetente.IA
            const msg = await db.mensagem.create({
                data: {
                    conteudo: respostaIA,
                    remetente: TipoRemetente.IA,
                    ticketId,
                },
            })

            // 5. Avisa o web-desk via Socket
            io.to(`empresa_${empresaId}`).emit('ia_respondeu', msg)

            // Lógica de Transferência: Se a IA prometeu transferir, desativamos o bot no banco
            if (
                respostaIA.toLowerCase().includes('transferindo') ||
                respostaIA.toLowerCase().includes('especialista')
            ) {
                await db.ticket.update({
                    where: { id: ticketId },
                    data: { botAtendendo: false },
                })
                console.log(`🔄 Ticket ${ticketId} transferido para humano.`)
            }
        } catch (error) {
            console.error('Erro ao chamar Gemini:', error)
        }
    }
}

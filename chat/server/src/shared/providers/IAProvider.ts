import { GoogleGenerativeAI } from '@google/generative-ai'

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!)

export class IAProvider {
    async gerarResposta(promptSistema: string, mensagemUsuario: string) {
        const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })

        // Configuramos o comportamento do bot
        const chat = model.startChat({
            history: [
                {
                    role: 'user',
                    parts: [{ text: promptSistema }],
                },
                {
                    role: 'model',
                    parts: [{ text: 'Entendido. Serei o assistente virtual com base nessas regras.' }],
                },
            ],
        })

        const result = await chat.sendMessage(mensagemUsuario)
        return result.response.text()
    }
}

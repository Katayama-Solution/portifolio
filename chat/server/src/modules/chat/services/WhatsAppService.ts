import axios from 'axios'
import FormData from 'form-data'
import logger from '../../../config/logger.js'

export class WhatsAppService {
    // Agora o método recebe as chaves da empresa específica
    async enviarTexto(waToken: string, waPhoneId: string, remoteJid: string, texto: string) {
        try {
            const version = 'v21.0'
            const url = `https://graph.facebook.com/${version}/${waPhoneId}/messages`
            const phone = remoteJid.replace(/\D/g, '')

            await axios.post(
                url,
                {
                    messaging_product: 'whatsapp',
                    recipient_type: 'individual',
                    to: phone,
                    type: 'text',
                    text: { preview_url: true, body: texto },
                },
                {
                    headers: {
                        Authorization: `Bearer ${waToken}`,
                        'Content-Type': 'application/json',
                    },
                },
            )

            logger.info(`WhatsApp Oficial: Mensagem enviada para ${phone}`)
        } catch (error: any) {
            const errorData = error.response?.data?.error?.message || error.message
            logger.error(`Erro na API da Meta: %O`, errorData)
            throw new Error('Falha ao enviar mensagem via WhatsApp Oficial.')
        }
    }

    async uploadMedia(waToken: string, waPhoneId: string, fileBuffer: Buffer, fileName: string, mimeType: string) {
        try {
            const url = `https://graph.facebook.com/v21.0/${waPhoneId}/media`

            const form = new FormData()
            form.append('messaging_product', 'whatsapp')
            form.append('file', fileBuffer, { filename: fileName, contentType: mimeType })

            const response = await axios.post(url, form, {
                headers: {
                    ...form.getHeaders(),
                    Authorization: `Bearer ${waToken}`,
                },
            })

            return response.data.id // Retorna o media_id da Meta
        } catch (error: any) {
            logger.error('Erro no upload de mídia para Meta: %O', error.response?.data || error.message)
            throw new Error('Falha ao processar arquivo no WhatsApp.')
        }
    }

    async enviarMedia(
        waToken: string,
        waPhoneId: string,
        remoteJid: string,
        mediaId: string,
        type: 'image' | 'document' | 'audio' | 'video',
        caption?: string,
    ) {
        try {
            const url = `https://graph.facebook.com/v21.0/${waPhoneId}/messages`
            const phone = remoteJid.replace(/\D/g, '')

            const mediaPayload: any = { id: mediaId }
            if (caption && (type === 'image' || type === 'document')) {
                mediaPayload.caption = caption
            }

            await axios.post(
                url,
                {
                    messaging_product: 'whatsapp',
                    recipient_type: 'individual',
                    to: phone,
                    type: type,
                    [type]: mediaPayload,
                },
                {
                    headers: { Authorization: `Bearer ${waToken}` },
                },
            )
        } catch (error: any) {
            logger.error('Erro ao enviar mídia via Meta: %O', error.response?.data || error.message)
        }
    }

    async validarConexao(waToken: string, waPhoneId: string) {
        try {
            const version = 'v21.0'
            const url = `https://graph.facebook.com/${version}/${waPhoneId}`

            // Fazemos um GET simples para ver se a Meta reconhece as chaves
            const response = await axios.get(url, {
                headers: { Authorization: `Bearer ${waToken}` },
            })

            // Se retornar o nome de exibição ou o número, está ativo!
            return {
                status: 'CONNECTED',
                verifiedName: response.data.verified_name,
                displayPhoneNumber: response.data.display_phone_number,
            }
        } catch (error: any) {
            logger.error('Falha na validação do Token Meta: %O', error.response?.data || error.message)
            return {
                status: 'DISCONNECTED',
                error: error.response?.data?.error?.message || 'Token inválido',
            }
        }
    }

    /**
     * Busca a URL e informações de uma mídia enviada pelo cliente
     */
    async getMediaUrl(token: string, mediaId: string) {
        const response = await axios.get(`https://graph.facebook.com/v21.0/${mediaId}`, {
            headers: { Authorization: `Bearer ${token}` },
        })
        return response.data // Retorna { url, mime_type, file_size, etc }
    }

    /**
     * Faz o download do binário da Meta
     */
    async downloadMedia(token: string, url: string): Promise<Buffer> {
        const response = await axios.get(url, {
            headers: { Authorization: `Bearer ${token}` },
            responseType: 'arraybuffer',
        })
        return Buffer.from(response.data, 'binary')
    }
}

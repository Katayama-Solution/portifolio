// web-desk/src/hooks/useChat.ts
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { useAuth } from '../contexts/AuthContext'
import { useSocket } from '../contexts/SocketContext'
import { api } from '../lib/api'
import type { Message } from '../types/chat'

export function useChat(ticketId?: string) {
    const { socket, isConnected } = useSocket()
    const { currentWorkspace } = useAuth()
    const [messages, setMessages] = useState<Message[]>([])

    useEffect(() => {
        if (!socket || !isConnected) return

        // Escuta novas mensagens que chegam do Servidor
        // (O som e o toast já estão sendo resolvidos lá no SocketContext)
        socket.on('nova_mensagem', (data: Message) => {
            // Só adiciona à tela de chat se a mensagem pertencer ao ticket visualizado
            if (data.ticketId === ticketId) {
                setMessages((prev) => {
                    // Impede renderização duplicada
                    if (prev.some((m) => m.id === data.id)) return prev
                    return [...prev, data]
                })
            }
        })

        // Escuta quando a IA responde
        socket.on('ia_respondeu', (data: Message) => {
            if (data.ticketId === ticketId) {
                setMessages((prev) => {
                    if (prev.some((m) => m.id === data.id)) return prev
                    return [...prev, data]
                })
            }
        })

        return () => {
            socket.off('nova_mensagem')
            socket.off('ia_respondeu')
        }
    }, [socket, isConnected, ticketId])

    const sendMessage = async (conteudo: string) => {
        if (!ticketId || !currentWorkspace) return

        try {
            await api.post('/chat', {
                // Certifique-se que o endpoint aqui é '/chat' ou '/tickets/messages' de acordo com sua API
                conteudo,
                ticketId,
            })
        } catch (err: unknown) {
            const error = err as { response?: { data?: { error?: string } } }
            toast.error(error.response?.data?.error || 'Erro ao enviar mensagem. Tente novamente.')
        }
    }

    return { messages, setMessages, sendMessage }
}

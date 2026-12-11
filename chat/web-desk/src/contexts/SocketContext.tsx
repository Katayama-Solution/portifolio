// web-desk/src/contexts/SocketContext.tsx
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { io, type Socket } from 'socket.io-client'
import { toast } from 'sonner' // ✨ Importar o toast
import { useAuth } from './AuthContext'

interface SocketContextData {
    socket: Socket | null
    isConnected: boolean
}

const SocketContext = createContext({} as SocketContextData)

export function SocketProvider({ children }: { children: ReactNode }) {
    const [socket, setSocket] = useState<Socket | null>(null)
    const [isConnected, setIsConnected] = useState(false)
    const { currentWorkspace, isAuthenticated } = useAuth()

    useEffect(() => {
        // Só conecta se estiver autenticado e com um workspace selecionado
        if (isAuthenticated && currentWorkspace) {
            const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3333'

            const newSocket = io(SOCKET_URL, {
                query: {
                    empresaId: currentWorkspace.id,
                },
                transports: ['websocket'],
                autoConnect: true,
            })

            newSocket.on('connect', () => setIsConnected(true))
            newSocket.on('disconnect', () => setIsConnected(false))

            // ✨ EVENTO GLOBAL: NOVA MENSAGEM
            newSocket.on('nova_mensagem', (data: any) => {
                // Só emite som e toast se for mensagem do cliente (não queremos som quando nós mesmos digitamos)
                if (data.remetente === 'CLIENTE') {
                    // Tocar som
                    const audio = new Audio('/notification.mp3')
                    audio.play().catch((e) => console.error('Erro ao tocar som:', e))

                    // Mostrar Toast. (Se você estiver na página de chat do ticket atual, pode não querer o toast,
                    // mas num sistema global é melhor ter sempre ou gerenciar isso depois verificando a URL atual).
                    toast.info('Nova Mensagem', {
                        description: data.conteudo || 'Arquivo recebido.',
                        duration: 4000,
                    })
                }
            })

            // ✨ EVENTO GLOBAL: NOVO TICKET
            newSocket.on('novo_ticket', () => {
                const audio = new Audio('/notification.mp3')
                audio.play().catch(() => {})
                toast.success('Novo atendimento na fila!')
            })

            setSocket(newSocket)

            // Cleanup: Fecha a conexão e remove os listeners ao deslogar ou trocar de workspace
            return () => {
                newSocket.off('nova_mensagem')
                newSocket.off('novo_ticket')
                newSocket.disconnect()
                setSocket(null)
                setIsConnected(false)
            }
        }
    }, [isAuthenticated, currentWorkspace])

    return <SocketContext.Provider value={{ socket, isConnected }}>{children}</SocketContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSocket() {
    return useContext(SocketContext)
}

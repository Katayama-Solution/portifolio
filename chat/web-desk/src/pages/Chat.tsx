import { FileIcon, Loader2, MessageSquareCode, MoreVertical, Search, User } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { MessageInput } from '../components/MessageInput'
import { useChat } from '../hooks/useChat'
import { api } from '../lib/api'
import type { Anexo, Message } from '../types/chat'

interface TicketSummary {
    id: string
    contato: { nome: string; email: string }
    ultimaMensagem: string | null
    atualizadoEm: string
}

export function Chat() {
    const [tickets, setTickets] = useState<TicketSummary[]>([])
    const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null)
    const [isLoadingTickets, setIsLoadingTickets] = useState(true)

    // Hook customizado para gerenciar o Socket e as mensagens
    const { messages, setMessages } = useChat(selectedTicketId || undefined)

    const messagesEndRef = useRef<HTMLDivElement>(null)

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }

    useEffect(() => {
        scrollToBottom()
    }, [messages])

    // Carrega a lista de tickets (conversas) iniciais
    useEffect(() => {
        async function loadTickets() {
            try {
                const res = await api.get('/chat')
                setTickets(res.data)
            } catch (error) {
                console.error('Erro ao carregar tickets:', error)
                toast.error('Não foi possível carregar as conversas.')
            } finally {
                setIsLoadingTickets(false)
            }
        }
        loadTickets()
    }, [])

    // Carrega o histórico de mensagens ao selecionar um ticket
    useEffect(() => {
        if (selectedTicketId) {
            api.get(`/chat/${selectedTicketId}/messages`)
                .then((res) => {
                    setMessages(res.data)
                })
                .catch((err) => {
                    console.error('Erro ao buscar histórico', err)
                })
        }
    }, [selectedTicketId, setMessages])

    const selectedTicket = tickets.find((t) => t.id === selectedTicketId)

    return (
        <div className="flex h-[calc(100vh-64px)] overflow-hidden bg-white dark:bg-gray-950">
            {/* COLUNA 1: Lista de Conversas */}
            <aside className="flex w-80 flex-col border-r border-gray-200 dark:border-gray-800">
                <div className="p-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                        <input
                            type="text"
                            placeholder="Buscar conversas..."
                            className="w-full rounded-lg border border-gray-200 bg-gray-50 py-2 pl-9 pr-4 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                        />
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto">
                    {isLoadingTickets ? (
                        <div className="flex justify-center p-8">
                            <Loader2 className="animate-spin text-blue-600" />
                        </div>
                    ) : (
                        tickets.map((ticket) => (
                            <button
                                key={ticket.id}
                                onClick={() => setSelectedTicketId(ticket.id)}
                                className={`flex w-full items-center gap-3 border-b border-gray-50 p-4 transition-colors hover:bg-gray-50 dark:border-gray-800/50 dark:hover:bg-gray-900/50 ${selectedTicketId === ticket.id ? 'bg-blue-50/50 dark:bg-blue-900/10 border-r-2 border-r-blue-600' : ''}`}
                            >
                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-600 dark:bg-blue-900/30">
                                    <User size={20} />
                                </div>
                                <div className="flex flex-1 flex-col items-start overflow-hidden text-sm">
                                    <div className="flex w-full justify-between">
                                        <span className="font-bold text-gray-900 dark:text-white truncate">
                                            {ticket.contato.nome}
                                        </span>
                                        <span className="text-[10px] text-gray-400 shrink-0">
                                            {new Date(ticket.atualizadoEm).toLocaleTimeString([], {
                                                hour: '2-digit',
                                                minute: '2-digit',
                                            })}
                                        </span>
                                    </div>
                                    <p className="truncate text-gray-500 dark:text-gray-400 text-xs">
                                        {ticket.ultimaMensagem || 'Iniciar conversa...'}
                                    </p>
                                </div>
                            </button>
                        ))
                    )}
                </div>
            </aside>

            {/* COLUNA 2: Janela de Chat */}
            {selectedTicketId ? (
                <section className="flex flex-1 flex-col bg-gray-50 dark:bg-gray-900/20">
                    <header className="flex h-16 items-center justify-between border-b border-gray-200 bg-white px-6 dark:border-gray-800 dark:bg-gray-950">
                        <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30">
                                <User size={16} />
                            </div>
                            <div>
                                <h3 className="text-sm font-bold dark:text-white">{selectedTicket?.contato.nome}</h3>
                                <div className="flex items-center gap-1 text-[10px] text-emerald-500 font-medium">
                                    <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                    Atendimento Ativo
                                </div>
                            </div>
                        </div>
                        <button className="text-gray-400 hover:text-gray-600">
                            <MoreVertical size={20} />
                        </button>
                    </header>

                    {/* RENDERIZAÇÃO DAS MENSAGENS */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-4">
                        {messages.map((msg: Message) => {
                            const isMine = msg.remetente === 'AGENTE' || msg.remetente === 'IA'
                            return (
                                <div key={msg.id} className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                                    <div
                                        className={`max-w-[70%] rounded-2xl p-3 text-sm shadow-sm ${
                                            isMine
                                                ? 'bg-blue-600 text-white rounded-tr-none'
                                                : 'bg-white dark:bg-gray-800 dark:text-gray-200 border border-gray-100 dark:border-gray-700 rounded-tl-none'
                                        }`}
                                    >
                                        {/* Renderização de Anexos */}
                                        {msg.anexos && msg.anexos.length > 0 && (
                                            <div className="flex flex-col gap-2 mb-2">
                                                {msg.anexos.map((anexo: Anexo) => (
                                                    <div key={anexo.id}>
                                                        {anexo.tipoArquivo.startsWith('image/') ? (
                                                            // Preview para Imagens
                                                            <div className="overflow-hidden rounded-lg border border-black/5 bg-gray-100 dark:bg-gray-800">
                                                                <img
                                                                    src={anexo.urlArquivo}
                                                                    alt={anexo.nomeArquivo}
                                                                    className="max-h-60 w-full object-cover cursor-pointer hover:opacity-95 transition-opacity"
                                                                    onClick={() =>
                                                                        window.open(anexo.urlArquivo, '_blank')
                                                                    }
                                                                />
                                                            </div>
                                                        ) : (
                                                            // Fallback Genérico para Documentos e Outros Arquivos
                                                            <div
                                                                className={`flex items-center gap-3 p-3 rounded-xl border ${
                                                                    isMine
                                                                        ? 'bg-blue-700/50 border-blue-400/30 text-white'
                                                                        : 'bg-gray-100 dark:bg-gray-800 border-gray-200 dark:border-gray-700'
                                                                }`}
                                                            >
                                                                <div
                                                                    className={`p-2 rounded-lg ${isMine ? 'bg-blue-600' : 'bg-white dark:bg-gray-700'} shadow-sm`}
                                                                >
                                                                    <FileIcon
                                                                        size={20}
                                                                        className={
                                                                            isMine ? 'text-blue-100' : 'text-blue-600'
                                                                        }
                                                                    />
                                                                </div>

                                                                <div className="flex-1 overflow-hidden flex flex-col">
                                                                    <span className="text-[11px] font-bold truncate leading-tight">
                                                                        {anexo.nomeArquivo}
                                                                    </span>
                                                                    <span
                                                                        className={`text-[9px] uppercase font-medium opacity-70`}
                                                                    >
                                                                        {anexo.tipoArquivo.split('/')[1] || 'ARQUIVO'} •{' '}
                                                                        {(anexo.tamanhoBytes / 1024).toFixed(0)} KB
                                                                    </span>
                                                                    <a
                                                                        href={anexo.urlArquivo}
                                                                        target="_blank"
                                                                        rel="noreferrer"
                                                                        className={`mt-1 text-[10px] font-bold underline decoration-2 underline-offset-2 hover:opacity-80 transition-opacity ${
                                                                            isMine
                                                                                ? 'text-white'
                                                                                : 'text-blue-600 dark:text-blue-400'
                                                                        }`}
                                                                    >
                                                                        Fazer Download
                                                                    </a>
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {/* Texto da Mensagem */}
                                        {msg.conteudo && <p className="whitespace-pre-wrap">{msg.conteudo}</p>}

                                        <div
                                            className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${isMine ? 'text-blue-100' : 'text-gray-400'}`}
                                        >
                                            {msg.remetente === 'IA' && (
                                                <span className="font-bold bg-blue-500/50 px-1 rounded">IA</span>
                                            )}
                                            {new Date(msg.criadoEm).toLocaleTimeString([], {
                                                hour: '2-digit',
                                                minute: '2-digit',
                                            })}
                                        </div>
                                    </div>
                                </div>
                            )
                        })}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Componente de Entrada com suporte a Mídia */}
                    <MessageInput
                        ticketId={selectedTicketId}
                        onMessageSent={(novaMsg) => {
                            setMessages((prev) => {
                                // ✨ VERIFICAÇÃO: Só adiciona se o ID ainda não estiver na lista
                                // Isso evita que o Socket e o retorno da API dupliquem a mensagem
                                const jaExiste = prev.some((m) => m.id === novaMsg.id)
                                if (jaExiste) return prev
                                return [...prev, novaMsg]
                            })

                            setTickets((prev) =>
                                prev.map((t) =>
                                    t.id === selectedTicketId
                                        ? {
                                              ...t,
                                              ultimaMensagem: novaMsg.conteudo ?? 'Arquivo',
                                              atualizadoEm: novaMsg.criadoEm,
                                          }
                                        : t,
                                ),
                            )
                        }}
                    />
                </section>
            ) : (
                <div className="flex-1 flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-900/20 text-gray-400">
                    <MessageSquareCode size={64} className="mb-4 opacity-20" />
                    <p>Selecione uma conversa para iniciar o atendimento</p>
                </div>
            )}

            {/* COLUNA 3: Detalhes do Cliente */}
            {selectedTicketId && (
                <aside className="hidden w-72 flex-col border-l border-gray-200 bg-white p-6 dark:border-gray-800 lg:flex">
                    <div className="text-center pb-6 border-b border-gray-100 dark:border-gray-800">
                        <div className="mx-auto mb-3 flex h-20 w-20 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-900 shadow-inner">
                            <User size={40} />
                        </div>
                        <h2 className="text-lg font-bold dark:text-white truncate">{selectedTicket?.contato.nome}</h2>
                        <p className="text-xs text-gray-500 truncate">{selectedTicket?.contato.email}</p>
                    </div>
                </aside>
            )}
        </div>
    )
}

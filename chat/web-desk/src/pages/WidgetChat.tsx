// web-desk/src/pages/WidgetChat.tsx
import {
    FileText,
    Loader2,
    MessageCircle,
    MoreVertical,
    Paperclip,
    Send,
    TicketPlus,
    User,
    XCircle,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { io } from 'socket.io-client';
import { toast } from 'sonner'; // ✨ Importação necessária para o toast
import { api } from '../lib/api';
import type { Message } from '../types/chat';

export function WidgetChat() {
    const [searchParams] = useSearchParams()
    const token = searchParams.get('token')
    const [protocolo, setProtocolo] = useState<string | null>(null)
    const [showFinishModal, setShowFinishModal] = useState(false)
    const [isFinishing, setIsFinishing] = useState(false)
    const [isMenuOpen, setIsMenuOpen] = useState(false)
    const menuRef = useRef<HTMLDivElement>(null)

    const [config, setConfig] = useState({
        primaryColor: '#2563eb',
        greeting: 'Olá! 👋',
        nomeFantasia: 'Suporte',
        menus: [] as { label: string }[],
    })

    const activeColor = config.primaryColor

    const [messages, setMessages] = useState<Message[]>([])
    const [input, setInput] = useState('')
    const [isUploading, setIsUploading] = useState(false)
    const messagesEndRef = useRef<HTMLDivElement>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const [isIdentified, setIsIdentified] = useState(() => {
        if (!token) return false
        return !!localStorage.getItem(`@ConnectDesk:visitor:${token}`)
    })

    const [visitorData, setVisitorData] = useState(() => {
        if (!token) return { nome: '', email: '', telefone: '' }
        const saved = localStorage.getItem(`@ConnectDesk:visitor:${token}`)
        return saved ? JSON.parse(saved) : { nome: '', email: '', telefone: '' }
    })

    // 1. Busca configurações da Empresa
    useEffect(() => {
        if (token) {
            api.get(`/widget/config/${token}`)
                .then((res) => {
                    const { widgetConfig, nomeFantasia } = res.data
                    setConfig({
                        primaryColor: widgetConfig?.primaryColor || '#2563eb',
                        greeting: widgetConfig?.greeting || 'Olá! 👋',
                        nomeFantasia: nomeFantasia || 'Suporte',
                        menus: widgetConfig?.menus || [],
                    })
                })
                .catch((err) => console.error('Erro ao carregar config do widget', err))
        }
    }, [token])

    // 2. Conexão Socket
    useEffect(() => {
        if (!token || token === 'undefined' || token === 'null') return

        const newSocket = io(import.meta.env.VITE_SOCKET_URL, {
            query: { publicToken: token },
            transports: ['websocket'],
        })

        newSocket.on('nova_mensagem', (msg: Message) => {
            setMessages((prev) => {
                if (prev.some((m) => m.id === msg.id)) return prev
                return [...prev, msg]
            })
        })

        return () => {
            newSocket.disconnect()
        }
    }, [token])

    // 3. Histórico e Protocolo
    useEffect(() => {
        async function loadHistory() {
            if (isIdentified && token && visitorData.email) {
                try {
                    const res = await api.get('/widget/messages', {
                        params: { publicToken: token, email: visitorData.email },
                    })
                    // ✨ Agora o backend devolve um objeto com mensagens e protocolo
                    setMessages(res.data.mensagens || [])
                    setProtocolo(res.data.protocolo)
                } catch (err) {
                    console.error('Erro ao carregar histórico:', err)
                }
            }
        }
        loadHistory()
    }, [isIdentified, token, visitorData.email])

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    async function handleMenuClick(label: string) {
        if (!token) return
        const payload = {
            conteudo: label,
            publicToken: token,
            ...visitorData,
        }
        try {
            const res = await api.post('/widget/messages', payload)
            setMessages((prev) => [...prev, res.data])
            // Ao clicar, o protocolo será gerado no backend, então forçamos um refresh do histórico
            //loadHistory()
        } catch (error) {
            console.error('Erro ao selecionar menu:', error)
        }
    }

    // ✨ Efeito para fechar o menu de 3 pontinhos se o usuário clicar fora dele
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            console.log('[DEBUG] Mousedown disparado. Alvo clicado:', event.target)

            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                console.log('[DEBUG] Clique foi FORA do menuRef. Fechando o menu...')
                setIsMenuOpen(false)
            } else {
                console.log('[DEBUG] Clique foi DENTRO do menuRef. Mantendo como está.')
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    // ✨ Efeito extra só para monitorar a variável isMenuOpen
    useEffect(() => {
        console.log('[DEBUG] Estado isMenuOpen mudou para:', isMenuOpen)
    }, [isMenuOpen])

    async function handleSendMessage(e: React.FormEvent) {
        e.preventDefault()
        if (!input.trim() || !token) return

        const payload = {
            conteudo: input,
            publicToken: token,
            ...visitorData,
        }

        try {
            await api.post('/widget/messages', payload)
            //setMessages((prev) => [...prev, res.data])
            setInput('')
        } catch (error) {
            console.error('Erro ao enviar:', error)
        }
    }

    async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0]
        if (!file || !token) return

        setIsUploading(true)
        const formData = new FormData()
        formData.append('file', file)
        formData.append('publicToken', token)
        formData.append('nome', visitorData.nome)
        formData.append('email', visitorData.email)
        formData.append('telefone', visitorData.telefone)

        try {
            await api.post('/widget/media', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            })
        } catch (error) {
            console.error('Erro ao enviar arquivo:', error)
            alert('Falha ao enviar o arquivo.')
        } finally {
            setIsUploading(false)
            if (fileInputRef.current) fileInputRef.current.value = ''
        }
    }

    async function handleFinishChat(enviarEmail: boolean) {
        setIsFinishing(true)
        try {
            await api.post('/widget/finish', {
                publicToken: token,
                email: visitorData.email,
                sendCopy: enviarEmail,
            })
            toast.success('Atendimento encerrado!')
            localStorage.removeItem(`@ConnectDesk:visitor:${token}`)
            window.location.reload()
        } catch {
            toast.error('Erro ao encerrar.')
        } finally {
            setIsFinishing(false)
        }
    }

    if (!token || token === 'undefined' || token === 'null') {
        return (
            <div className="flex h-screen items-center justify-center bg-gray-50 text-center p-6">
                <h3 className="font-bold text-red-500">Erro de Integração</h3>
            </div>
        )
    }

    if (!isIdentified) {
        return (
            <div className="flex h-screen flex-col bg-gray-50 p-6 font-sans">
                <div className="my-auto w-full space-y-6 rounded-2xl bg-white p-8 shadow-xl border border-gray-100">
                    <div className="text-center space-y-2">
                        <div
                            className="mx-auto flex h-12 w-12 items-center justify-center rounded-full text-white shadow-lg"
                            style={{ backgroundColor: activeColor }}
                        >
                            <MessageCircle size={24} />
                        </div>
                        <h2 className="text-xl font-bold text-gray-800">{config.greeting}</h2>
                        <p className="text-sm text-gray-500">Preencha os dados abaixo.</p>
                    </div>

                    <div className="space-y-4">
                        <input
                            placeholder="Seu Nome completo"
                            className="w-full rounded-xl border border-gray-200 bg-gray-50 p-3 text-sm outline-none focus:ring-2"
                            style={{ '--tw-ring-color': activeColor + '33' } as React.CSSProperties}
                            onChange={(e) => setVisitorData({ ...visitorData, nome: e.target.value })}
                        />
                        <input
                            placeholder="E-mail principal"
                            type="email"
                            className="w-full rounded-xl border border-gray-200 bg-gray-50 p-3 text-sm outline-none focus:ring-2"
                            style={{ '--tw-ring-color': activeColor + '33' } as React.CSSProperties}
                            onChange={(e) => setVisitorData({ ...visitorData, email: e.target.value })}
                        />
                    </div>

                    <button
                        onClick={() => visitorData.nome && visitorData.email && setIsIdentified(true)}
                        className="w-full rounded-xl py-3 text-sm font-bold text-white shadow-md"
                        style={{ backgroundColor: activeColor }}
                    >
                        Começar Conversa
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div className="flex h-screen flex-col bg-white font-sans relative">
            <header
                className="flex items-center justify-between p-4 text-white shadow-lg relative z-20"
                style={{ backgroundColor: activeColor }}
            >
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 ring-2 ring-white/10">
                        <User size={20} />
                    </div>
                    <div>
                        <h3 className="text-sm font-bold leading-tight">{config.nomeFantasia}</h3>
                        <div className="flex items-center gap-1.5 opacity-90">
                            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                            <span className="text-[10px] font-medium">Online</span>
                        </div>
                    </div>
                </div>

                {/* ✨ MENU DE 3 PONTINHOS ✨ */}
                <div className="relative z-50" ref={menuRef}>
                    <button
                        type="button"
                        id="teste"
                        onClick={(e) => {
                            e.preventDefault()
                            e.stopPropagation()
                            alert('O botão está vivo e clicável!') // 🚨 O TESTE DE FOGO
                            setIsMenuOpen((prev) => !prev)
                        }}
                        className="p-2 rounded-full bg-black/20 hover:bg-black/40 transition-colors cursor-pointer relative z-50"
                        aria-label="Opções do chat"
                    >
                        <MoreVertical size={20} className="pointer-events-none" />
                    </button>

                    {isMenuOpen && (
                        <div
                            className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-2xl border border-gray-200 z-50 overflow-hidden text-gray-700"
                            style={{ display: 'block' }} // Forçando display block para garantir
                        >
                            <button
                                onClick={() => {
                                    setIsMenuOpen(false)
                                    setShowFinishModal(true)
                                }}
                                className="w-full flex items-center gap-3 px-4 py-3 text-sm hover:bg-red-50 transition-colors text-red-600 font-medium border-b border-gray-50"
                            >
                                <XCircle size={16} />
                                Encerrar Conversa
                            </button>

                            <button
                                onClick={() => {
                                    setIsMenuOpen(false)
                                    toast.info('Funcionalidade em desenvolvimento')
                                }}
                                className="w-full flex items-center gap-3 px-4 py-3 text-sm hover:bg-gray-50 transition-colors"
                            >
                                <TicketPlus size={16} className="text-gray-400" />
                                Abrir Chamado (Ticket)
                            </button>
                        </div>
                    )}
                </div>
            </header>

            <div className="bg-gray-100 px-4 py-1 text-[10px] text-gray-500 flex justify-between border-b border-gray-200">
                <span>
                    Protocolo: <strong>{protocolo || 'Gerando...'}</strong>
                </span>
            </div>

            <div className="flex-1 overflow-y-auto bg-gray-50 p-4 space-y-4">
                {messages.map((msg, i) => {
                    const isClient = msg.remetente === 'CLIENTE'
                    const hasAnexo = msg.anexos && msg.anexos.length > 0
                    const anexo = hasAnexo ? msg.anexos![0] : null
                    const isImage = anexo?.tipoArquivo.startsWith('image/')

                    return (
                        <div key={i} className={`flex ${isClient ? 'justify-end' : 'justify-start'}`}>
                            <div
                                className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                                    isClient
                                        ? 'text-white rounded-tr-none'
                                        : 'bg-white text-gray-800 border border-gray-200 rounded-tl-none'
                                }`}
                                style={isClient ? { backgroundColor: activeColor } : {}}
                            >
                                {!isClient && (
                                    <span className="block text-[9px] font-bold uppercase tracking-wide opacity-50 mb-1">
                                        {msg.remetente === 'IA' ? '🤖 Assistente' : '👤 Atendente'}
                                    </span>
                                )}

                                {hasAnexo && anexo ? (
                                    isImage ? (
                                        <div className="space-y-2">
                                            <a href={anexo.urlArquivo} target="_blank" rel="noopener noreferrer">
                                                <img
                                                    src={anexo.urlArquivo}
                                                    alt="Anexo"
                                                    className="rounded-lg max-h-48 w-auto object-cover"
                                                />
                                            </a>
                                            {msg.conteudo && <p className="text-xs opacity-90">{msg.conteudo}</p>}
                                        </div>
                                    ) : (
                                        <a
                                            href={anexo.urlArquivo}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-2 bg-black/10 p-2 rounded-lg"
                                        >
                                            <FileText size={20} />
                                            <span className="text-xs truncate max-w-37.5">{anexo.nomeArquivo}</span>
                                        </a>
                                    )
                                ) : (
                                    <p className="whitespace-pre-wrap">{msg.conteudo}</p>
                                )}
                            </div>
                        </div>
                    )
                })}
                {/* ✨ RENDERIZAÇÃO DO MENU DE OPÇÕES ✨ */}
                {/* Exibimos o menu apenas se for o início da conversa (ex: menos de 2 mensagens) */}
                {messages.length === 0 && config.menus.length > 0 && (
                    <div className="flex flex-col gap-2 p-2">
                        <p className="text-[10px] text-gray-400 font-bold uppercase">Sugestões:</p>
                        <div className="flex flex-wrap gap-2">
                            {config.menus.map((m, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => handleMenuClick(m.label)}
                                    className="bg-white border px-3 py-1.5 rounded-full text-xs font-medium shadow-sm hover:bg-gray-50 transition-colors"
                                    style={{ borderColor: activeColor + '44', color: activeColor }}
                                >
                                    {m.label}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSendMessage} className="border-t bg-white p-4">
                <div
                    className="flex items-center gap-2 rounded-2xl bg-gray-100 px-3 py-2 focus-within:bg-white focus-within:ring-2 transition-all"
                    style={{ '--tw-ring-color': activeColor + '33' } as React.CSSProperties}
                >
                    <input
                        type="file"
                        ref={fileInputRef}
                        onChange={handleFileSelect}
                        className="hidden"
                        accept="image/*,.pdf,.doc,.docx"
                    />
                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUploading || isFinishing}
                        className="p-1.5 text-gray-400 hover:text-gray-600 disabled:opacity-50"
                    >
                        {isUploading ? <Loader2 size={18} className="animate-spin" /> : <Paperclip size={18} />}
                    </button>
                    <input
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder="Escreva sua dúvida..."
                        disabled={isFinishing}
                        className="flex-1 bg-transparent text-sm outline-none text-gray-700 w-full"
                    />
                    <button
                        type="submit"
                        disabled={!input.trim() || isFinishing}
                        className="p-1.5 transition-transform active:scale-90"
                        style={{ color: input.trim() ? activeColor : '#9ca3af' }}
                    >
                        <Send size={20} />
                    </button>
                </div>
            </form>

            {/* --- Modal de Encerramento --- */}
            {showFinishModal && (
                <div className="absolute inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6">
                    <div className="bg-white rounded-2xl p-6 w-full max-w-xs text-center space-y-4 shadow-2xl">
                        <h3 className="font-bold text-gray-900">Encerrar Atendimento?</h3>
                        <p className="text-xs text-gray-500">Deseja receber uma cópia desta conversa no seu e-mail?</p>
                        <div className="flex flex-col gap-2">
                            <button
                                onClick={() => handleFinishChat(true)}
                                disabled={isFinishing}
                                className="bg-blue-600 text-white py-2.5 rounded-xl text-sm font-bold hover:bg-blue-700 disabled:opacity-50"
                            >
                                {isFinishing ? (
                                    <Loader2 className="animate-spin mx-auto" size={18} />
                                ) : (
                                    'Sim, enviar e-mail'
                                )}
                            </button>
                            <button
                                onClick={() => handleFinishChat(false)}
                                disabled={isFinishing}
                                className="bg-gray-100 text-gray-700 py-2.5 rounded-xl text-sm font-bold hover:bg-gray-200"
                            >
                                Não, apenas encerrar
                            </button>
                            <button
                                onClick={() => setShowFinishModal(false)}
                                disabled={isFinishing}
                                className="text-gray-400 text-[11px] pt-2 hover:text-gray-600"
                            >
                                Voltar ao chat
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

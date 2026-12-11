// web-desk/src/layouts/AppLayout.tsx
import {
    ChevronDown,
    Globe,
    LayoutDashboard,
    Loader2,
    LogOut,
    Menu,
    MessageCircle,
    MessageSquare,
    MessageSquareCode,
    Settings,
    Users,
    X,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useAuth } from '../contexts/AuthContext'
import { useSocket } from '../contexts/SocketContext'
import { api } from '../lib/api'
import type { Message } from '../types/chat'

// ✨ Mapeamento dos Status do Atendente
const STATUS_OPTIONS = {
    OFFLINE: { label: 'Offline', color: 'bg-gray-400', desc: 'Não recebe novos tickets' },
    ONLINE: { label: 'Online', color: 'bg-blue-500', desc: 'No painel (Ocupado)' },
    DISPONIVEL: { label: 'Disponível', color: 'bg-green-500', desc: 'Pronto para atender' },
    OCUPADO: { label: 'Ocupado', color: 'bg-amber-500', desc: 'Pausado/Ausente' },
    ATENDIMENTO: { label: 'Em Atendimento', color: 'bg-purple-500', desc: 'Focado em um chat' },
}

type StatusType = keyof typeof STATUS_OPTIONS

export function AppLayout() {
    const { logout, user, currentWorkspace } = useAuth()
    const navigate = useNavigate()
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
    const [isProfileOpen, setIsProfileOpen] = useState(false)
    const profileRef = useRef<HTMLDivElement>(null)
    const { socket } = useSocket()

    // ✨ Estados para controle de status do atendente
    const [currentStatus, setCurrentStatus] = useState<StatusType>('OFFLINE')
    const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false)
    const [isStatusLoading, setIsStatusLoading] = useState(false)
    const statusDropdownRef = useRef<HTMLDivElement>(null)

    const getInitials = (name: string) => {
        if (!name) return 'US'
        return name
            .split(' ')
            .map((n) => n[0])
            .slice(0, 2)
            .join('')
            .toUpperCase()
    }

    // ✨ Função para alterar o status na API
    const handleChangeStatus = async (newStatus: StatusType) => {
        if (newStatus === currentStatus) return

        setIsStatusLoading(true)
        try {
            await api.put('/usuarios/status', { status: newStatus })
            setCurrentStatus(newStatus)
            toast.success(`Status alterado para ${STATUS_OPTIONS[newStatus].label}`)
            setIsStatusDropdownOpen(false)
        } catch (error) {
            toast.error('Erro ao alterar status. Tente novamente.')
            console.error(error)
        } finally {
            setIsStatusLoading(false)
        }
    }

    // Efeito para fechar os modais ao clicar fora
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
                setIsProfileOpen(false)
            }
            if (statusDropdownRef.current && !statusDropdownRef.current.contains(event.target as Node)) {
                setIsStatusDropdownOpen(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    // Efeito para Notificações Globais
    useEffect(() => {
        if (!socket) return

        const audio = new Audio('/notification.mp3')
        audio.volume = 0.4

        const handleNovaMensagem = (msg: Message) => {
            if (msg.remetente === 'CLIENTE') {
                audio.play().catch((e) => console.log('Áudio bloqueado pelo navegador', e))

                const textoParaMostrar = msg.conteudo || '📎 Arquivo recebido'

                toast(`Nova mensagem recebida!`, {
                    description:
                        textoParaMostrar.length > 30 ? `${textoParaMostrar.substring(0, 30)}...` : textoParaMostrar,
                    action: {
                        label: 'Ver Chat',
                        onClick: () => navigate('/chat'),
                    },
                    duration: 5000,
                })
            }
        }

        socket.on('nova_mensagem', handleNovaMensagem)

        return () => {
            socket.off('nova_mensagem', handleNovaMensagem)
        }
    }, [socket, navigate])

    function handleLogout() {
        logout()
        navigate('/login')
    }

    const navLinkClass = ({ isActive }: { isActive: boolean }) =>
        `flex items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all duration-200 ${
            isActive
                ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/30'
                : 'text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800/50 hover:text-gray-900 dark:hover:text-gray-200'
        }`

    return (
        <div className="flex min-h-screen bg-gray-50 font-sans transition-colors duration-300 dark:bg-gray-950">
            {/* Overlay Mobile */}
            {isMobileMenuOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
                    onClick={() => setIsMobileMenuOpen(false)}
                />
            )}

            {/* Sidebar especializada para Atendimento */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-gray-200 bg-white transition-transform duration-300 ease-in-out dark:border-gray-800 dark:bg-gray-900 md:relative md:translate-x-0 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}
            >
                <div className="flex h-16 items-center justify-between border-b border-gray-100 px-6 dark:border-gray-800">
                    <h1 className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-blue-600 dark:text-white">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white shadow-md shadow-blue-500/20">
                            <MessageSquareCode size={20} />
                        </div>
                        ConnectDesk
                    </h1>
                    <button onClick={() => setIsMobileMenuOpen(false)} className="md:hidden text-gray-400">
                        <X size={20} />
                    </button>
                </div>

                {/* Info do Workspace Atual */}
                <div className="px-4 py-3">
                    <div className="rounded-xl bg-blue-50/50 p-3 dark:bg-blue-900/10 border border-blue-100/50 dark:border-blue-800/30 transition-colors">
                        <p className="text-[10px] font-black uppercase tracking-widest text-blue-400 mb-1">
                            Empresa Ativa
                        </p>
                        <p className="truncate text-sm font-bold text-gray-700 dark:text-gray-200">
                            {currentWorkspace?.razaoSocial || 'Nenhum Workspace'}
                        </p>
                    </div>
                </div>

                <nav className="flex flex-1 flex-col gap-1.5 overflow-y-auto p-4 pt-0">
                    <NavLink to="/" end className={navLinkClass} onClick={() => setIsMobileMenuOpen(false)}>
                        <LayoutDashboard size={18} />
                        <span className="text-sm font-semibold">Dashboard</span>
                    </NavLink>

                    <NavLink to="/chat" className={navLinkClass} onClick={() => setIsMobileMenuOpen(false)}>
                        <MessageCircle size={18} />
                        <span className="text-sm font-semibold">Chat ao Vivo</span>
                    </NavLink>

                    <NavLink to="/tickets" className={navLinkClass} onClick={() => setIsMobileMenuOpen(false)}>
                        <MessageSquare size={18} />
                        <span className="text-sm font-semibold">Histórico</span>
                    </NavLink>

                    <NavLink to="/contatos" className={navLinkClass} onClick={() => setIsMobileMenuOpen(false)}>
                        <Users size={18} />
                        <span className="text-sm font-semibold">Contatos</span>
                    </NavLink>

                    <NavLink to="/integracao" className={navLinkClass} onClick={() => setIsMobileMenuOpen(false)}>
                        <Globe size={18} />
                        <span className="text-sm font-semibold">Canais (Widget)</span>
                    </NavLink>
                </nav>

                {/* O link de Configurações que estava aqui foi movido para o perfil! */}
            </aside>

            {/* Main Content */}
            <main className="flex flex-1 flex-col overflow-hidden">
                <header className="flex h-16 items-center justify-between border-b border-gray-200 bg-white/80 px-4 backdrop-blur-md dark:border-gray-800 dark:bg-gray-900/80 sm:px-8">
                    <button onClick={() => setIsMobileMenuOpen(true)} className="text-gray-500 md:hidden p-2">
                        <Menu size={24} />
                    </button>

                    <div className="ml-auto flex items-center gap-4">
                        {/* ✨ NOVO SELETOR DE STATUS AQUI NO HEADER ✨ */}
                        <div className="relative" ref={statusDropdownRef}>
                            <button
                                onClick={() => setIsStatusDropdownOpen(!isStatusDropdownOpen)}
                                disabled={isStatusLoading}
                                className="flex items-center gap-2 bg-gray-50 border border-gray-200 hover:bg-gray-100 px-3 py-1.5 rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                            >
                                {isStatusLoading ? (
                                    <Loader2 size={14} className="animate-spin text-gray-400" />
                                ) : (
                                    <span
                                        className={`h-2.5 w-2.5 rounded-full shadow-sm ${STATUS_OPTIONS[currentStatus].color} ${currentStatus === 'DISPONIVEL' || currentStatus === 'ONLINE' ? 'animate-pulse' : ''}`}
                                    />
                                )}
                                <span className="hidden sm:block text-sm font-bold text-gray-700">
                                    {STATUS_OPTIONS[currentStatus].label}
                                </span>
                                <ChevronDown size={14} className="text-gray-400" />
                            </button>

                            {/* Dropdown de Status */}
                            {isStatusDropdownOpen && (
                                <div className="absolute right-0 top-10 w-56 rounded-2xl border border-gray-200 bg-white p-2 shadow-2xl dark:border-gray-800 dark:bg-gray-900 z-50 animate-in fade-in zoom-in-95 duration-200">
                                    <div className="px-3 py-2 border-b border-gray-50 dark:border-gray-800/50 mb-1">
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                                            Seu Status
                                        </p>
                                    </div>
                                    <div className="flex flex-col gap-1">
                                        {(Object.keys(STATUS_OPTIONS) as StatusType[]).map((statusKey) => (
                                            <button
                                                key={statusKey}
                                                onClick={() => handleChangeStatus(statusKey)}
                                                className={`w-full text-left flex items-start gap-3 px-3 py-2 rounded-xl transition-colors ${currentStatus === statusKey ? 'bg-blue-50 dark:bg-blue-900/20' : 'hover:bg-gray-50 dark:hover:bg-gray-800/50'}`}
                                            >
                                                <span
                                                    className={`h-2.5 w-2.5 rounded-full mt-1.5 shrink-0 shadow-sm ${STATUS_OPTIONS[statusKey].color}`}
                                                />
                                                <div className="flex flex-col">
                                                    <span
                                                        className={`text-sm font-bold ${currentStatus === statusKey ? 'text-blue-700 dark:text-blue-400' : 'text-gray-700 dark:text-gray-300'}`}
                                                    >
                                                        {STATUS_OPTIONS[statusKey].label}
                                                    </span>
                                                    <span className="text-[10px] text-gray-400 leading-tight">
                                                        {STATUS_OPTIONS[statusKey].desc}
                                                    </span>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="h-8 w-px bg-gray-200 dark:bg-gray-700"></div>

                        {/* Perfil do Usuário */}
                        <div className="relative" ref={profileRef}>
                            <button
                                onClick={() => setIsProfileOpen(!isProfileOpen)}
                                className="group flex items-center gap-3 rounded-full border border-gray-200 bg-white p-1 pr-3 transition-all hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800"
                            >
                                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-linear-to-br from-blue-500 to-blue-700 text-[11px] font-black text-white shadow-sm ring-2 ring-white dark:ring-gray-900">
                                    {getInitials(user?.nome || '')}
                                </div>
                                <div className="hidden text-left sm:block">
                                    <p className="text-xs font-bold text-gray-900 dark:text-white leading-tight">
                                        {user?.nome?.split(' ')[0] || 'Atendente'}
                                    </p>
                                    <p className="text-[10px] text-gray-400 font-medium">
                                        {currentWorkspace?.role || 'AGENTE'}
                                    </p>
                                </div>
                                <ChevronDown
                                    size={14}
                                    className={`text-gray-400 transition-transform duration-300 ${isProfileOpen ? 'rotate-180' : ''}`}
                                />
                            </button>

                            {/* Dropdown do Perfil */}
                            {isProfileOpen && (
                                <div className="absolute right-0 mt-3 w-64 rounded-2xl border border-gray-200 bg-white p-2 shadow-2xl dark:border-gray-800 dark:bg-gray-900 z-50 animate-in fade-in zoom-in-95 duration-200">
                                    <div className="px-3 py-3 border-b border-gray-50 dark:border-gray-800/50 mb-1">
                                        <p className="truncate text-sm font-bold text-gray-900 dark:text-white">
                                            {user?.nome}
                                        </p>
                                        <p className="truncate text-[11px] text-gray-500">{user?.email}</p>
                                    </div>

                                    {/* ✨ Link para Configurações (Apenas Admins poderiam ver, se quiser validar) */}
                                    <div className="py-1">
                                        <button
                                            onClick={() => {
                                                navigate('/configuracoes')
                                                setIsProfileOpen(false)
                                            }}
                                            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:text-gray-300 dark:hover:bg-gray-800/50 transition-all"
                                        >
                                            <Settings size={16} />
                                            Ajustes do Workspace
                                        </button>
                                    </div>

                                    <div className="border-t border-gray-50 dark:border-gray-800/50 mt-1 pt-1">
                                        <button
                                            onClick={handleLogout}
                                            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-all"
                                        >
                                            <LogOut size={16} />
                                            Sair do Painel
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                <div className="flex-1 overflow-y-auto">
                    {/* Aqui renderizam as páginas internas */}
                    <Outlet />
                </div>
            </main>
        </div>
    )
}

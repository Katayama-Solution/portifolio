// src/components/AppLayout.tsx
import {
    Banknote,
    Building2,
    ChevronDown,
    FileText,
    LayoutDashboard,
    LogOut,
    Menu,
    MessageSquareCode,
    Package,
    Settings,
    ShieldCheck,
    UserCheck,
    User as UserIcon,
    X,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export function AppLayout() {
    const { logout, staff } = useAuth()
    const navigate = useNavigate()
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
    const [isProfileOpen, setIsProfileOpen] = useState(false)
    const profileRef = useRef<HTMLDivElement>(null)

    const getInitials = (name: string) => {
        return name
            .split(' ')
            .map((n) => n[0])
            .slice(0, 2)
            .join('')
            .toUpperCase()
    }

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
                setIsProfileOpen(false)
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    useEffect(() => {
        const savedTheme = localStorage.getItem('@ConnectHQ:theme')
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
        if (savedTheme === 'dark' || (!savedTheme && prefersDark)) {
            document.documentElement.classList.add('dark')
        } else {
            document.documentElement.classList.remove('dark')
        }
    }, [])

    function handleLogout() {
        logout()
        navigate('/login')
    }

    const navLinkClass = ({ isActive }: { isActive: boolean }) =>
        `flex items-center gap-3 rounded-lg px-3 py-2 text-left transition-all duration-200 ${
            isActive
                ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20'
                : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800/50 hover:text-gray-900 dark:hover:text-gray-200'
        }`

    return (
        <div className="flex min-h-screen bg-gray-50 font-sans transition-colors duration-300 dark:bg-gray-950">
            {isMobileMenuOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm transition-opacity md:hidden"
                    onClick={() => setIsMobileMenuOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-gray-200 bg-white transition-transform duration-300 ease-in-out dark:border-gray-800 dark:bg-gray-900 md:relative md:translate-x-0 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}
            >
                <div className="flex h-16 items-center justify-between border-b border-gray-100 px-6 dark:border-gray-800">
                    <h1 className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-blue-600 dark:text-white">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white">
                            <MessageSquareCode size={20} />
                        </div>
                        ConnectHQ
                    </h1>
                    <button
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="rounded-md p-1 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 md:hidden"
                    >
                        <X className="h-6 w-6" />
                    </button>
                </div>

                <nav className="flex flex-1 flex-col gap-1.5 overflow-y-auto p-4">
                    <NavLink to="/" end className={navLinkClass} onClick={() => setIsMobileMenuOpen(false)}>
                        <LayoutDashboard size={18} />
                        <span className="text-sm font-semibold">Dashboard</span>
                    </NavLink>
                    <NavLink to="/empresas" className={navLinkClass} onClick={() => setIsMobileMenuOpen(false)}>
                        <Building2 size={18} />
                        <span className="text-sm font-semibold">Empresas</span>
                    </NavLink>
                    <NavLink to="/usuarios" className={navLinkClass} onClick={() => setIsMobileMenuOpen(false)}>
                        <UserCheck size={18} />
                        <span className="text-sm font-semibold">Usuários</span>
                    </NavLink>
                    <NavLink to="/faturas" className={navLinkClass} onClick={() => setIsMobileMenuOpen(false)}>
                        <Banknote size={18} />
                        <span className="text-sm font-semibold">Faturas</span>
                    </NavLink>
                    <NavLink to="/planos" className={navLinkClass} onClick={() => setIsMobileMenuOpen(false)}>
                        <Package size={18} />
                        <span className="text-sm font-semibold">Planos</span>
                    </NavLink>
                    <NavLink to="/contratos" className={navLinkClass} onClick={() => setIsMobileMenuOpen(false)}>
                        <FileText size={18} />
                        <span className="text-sm font-semibold">Contratos</span>
                    </NavLink>
                    <NavLink to="/staff" className={navLinkClass} onClick={() => setIsMobileMenuOpen(false)}>
                        <ShieldCheck size={18} />
                        <span className="text-sm font-semibold">Staff</span>
                    </NavLink>
                </nav>
            </aside>

            {/* Área Principal */}
            <main className="flex flex-1 flex-col overflow-hidden">
                <header className="flex h-16 items-center justify-between border-b border-gray-200 bg-white/80 px-4 backdrop-blur-md dark:border-gray-800 dark:bg-gray-900/80 sm:px-8">
                    <button
                        onClick={() => setIsMobileMenuOpen(true)}
                        className="text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white md:hidden"
                    >
                        <Menu className="h-6 w-6" />
                    </button>

                    <div className="ml-auto flex items-center">
                        {/* ✅ PERFIL REESTILIZADO */}
                        <div className="relative" ref={profileRef}>
                            <button
                                onClick={() => setIsProfileOpen(!isProfileOpen)}
                                className="group flex items-center gap-3 rounded-full border border-gray-200 bg-white p-1 pr-3 transition-all hover:border-blue-300 hover:bg-blue-50/30 dark:border-gray-700 dark:bg-gray-800 dark:hover:border-gray-500"
                            >
                                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-linear-to-br from-blue-500 to-blue-700 text-[11px] font-black text-white shadow-sm ring-2 ring-white transition-transform group-hover:scale-105 dark:ring-gray-900">
                                    {staff?.nome ? getInitials(staff.nome) : 'HQ'}
                                </div>
                                <div className="hidden text-left sm:block">
                                    <p className="text-xs font-bold leading-tight text-gray-900 dark:text-white">
                                        {staff?.nome?.split(' ')[0] || 'Admin'}
                                    </p>
                                    <p className="text-[10px] font-medium leading-tight text-gray-400">
                                        {staff?.role || 'Staff'}
                                    </p>
                                </div>
                                <ChevronDown
                                    className={`h-3.5 w-3.5 text-gray-400 transition-transform duration-300 ${isProfileOpen ? 'rotate-180' : ''}`}
                                />
                            </button>

                            {/* Menu Dropdown Refinado */}
                            {isProfileOpen && (
                                <div className="absolute right-0 mt-3 w-64 origin-top-right rounded-2xl border border-gray-200 bg-white p-2 shadow-2xl shadow-blue-500/10 dark:border-gray-800 dark:bg-gray-900 z-60">
                                    {/* Cabeçalho do Dropdown */}
                                    <div className="flex items-center gap-3 px-3 py-3 border-b border-gray-50 dark:border-gray-800/50 mb-1">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400">
                                            <UserIcon size={20} />
                                        </div>
                                        <div className="flex flex-col overflow-hidden">
                                            <p className="truncate text-sm font-bold text-gray-900 dark:text-white">
                                                {staff?.nome}
                                            </p>
                                            <p className="truncate text-[11px] text-gray-500">{staff?.email}</p>
                                        </div>
                                    </div>

                                    <div className="space-y-0.5">
                                        <NavLink
                                            to="/configuracoes"
                                            onClick={() => setIsProfileOpen(false)}
                                            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-gray-600 transition-all hover:bg-blue-50 hover:text-blue-600 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-white"
                                        >
                                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-50 dark:bg-gray-800">
                                                <Settings size={16} />
                                            </div>
                                            Configurações
                                        </NavLink>

                                        <button
                                            onClick={handleLogout}
                                            className="group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-500 transition-all hover:bg-red-50 dark:hover:bg-red-950/30"
                                        >
                                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 transition-colors group-hover:bg-red-100 dark:bg-red-950/50">
                                                <LogOut size={16} />
                                            </div>
                                            Sair do Sistema
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                <div className="flex-1 overflow-y-auto p-4 sm:p-8">
                    <Outlet />
                </div>
            </main>
        </div>
    )
}

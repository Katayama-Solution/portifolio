import { Building, Info, Loader2, Search, ShieldAlert, ShieldCheck, Users } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Modal } from '../components/Modal'
import { api } from '../lib/api'

interface Usuario {
    id: string
    nome: string
    email: string
    isActive: boolean
    vinculos: Array<{
        role: string
        isActive: boolean
        empresa: { razaoSocial: string; slug: string }
    }>
}

export function Usuarios() {
    const [usuarios, setUsuarios] = useState<Usuario[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedUser, setSelectedUser] = useState<Usuario | null>(null)

    const fetchData = useCallback(async () => {
        setIsLoading(true)
        try {
            const res = await api.get('/usuarios')
            setUsuarios(res.data)
        } catch {
            toast.error('Erro ao carrergar usuários usuarios.')
        } finally {
            setIsLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchData()
    }, [fetchData])

    async function handleToggleStatus(id: string, current: boolean) {
        try {
            await api.patch(`/usuarios/${id}/toggle-status`, { active: !current })
            setUsuarios((prev) => prev.map((u) => (u.id === id ? { ...u, isActive: !current } : u)))
            toast.success('Status atualizado com sucesso!')
        } catch {
            toast.error('Erro ao atualizar status.')
        }
    }

    const filtered = usuarios.filter(
        (u) =>
            u.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
            u.email.toLowerCase().includes(searchTerm.toLowerCase()),
    )

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold dark:text-white">Usuários</h2>
                <p className="text-sm text-gray-500">Gestão de acessos de parceiros e empresários.</p>
            </div>

            <div className="relative max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                    className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 dark:bg-gray-900 dark:border-gray-700 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/20"
                    placeholder="Buscar por nome ou e-mail..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {isLoading ? (
                    <Loader2 className="animate-spin text-blue-600" />
                ) : (
                    filtered.map((user) => (
                        <div
                            key={user.id}
                            className="p-5 rounded-xl border border-gray-200 bg-white dark:bg-gray-900 dark:border-gray-800 shadow-sm flex flex-col justify-between"
                        >
                            <div className="flex justify-between">
                                <div className="flex gap-3">
                                    <div className="h-10 w-10 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600">
                                        <Users size={20} />
                                    </div>
                                    <div>
                                        <h3 className="font-bold dark:text-white line-clamp-1">{user.nome}</h3>
                                        <p className="text-xs text-gray-500">{user.email}</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleToggleStatus(user.id, user.isActive)}
                                    title={user.isActive ? 'Bloquear Acesso' : 'Ativar Acesso'}
                                    className={`p-2 rounded-lg transition-colors ${user.isActive ? 'text-emerald-600 hover:bg-emerald-50' : 'text-red-600 hover:bg-red-50'}`}
                                >
                                    {user.isActive ? <ShieldCheck /> : <ShieldAlert />}
                                </button>
                            </div>

                            <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 flex justify-between items-center">
                                <span className="text-xs text-gray-400">{user.vinculos.length} Workspace(s)</span>
                                <button
                                    onClick={() => setSelectedUser(user)}
                                    className="flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline"
                                >
                                    <Info size={14} /> Detalhes
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Modal de Detalhes dos Workspaces */}
            <Modal
                isOpen={!!selectedUser}
                onClose={() => setSelectedUser(null)}
                title={`Workspaces de ${selectedUser?.nome}`}
            >
                <div className="space-y-3">
                    {selectedUser?.vinculos.map((v, i) => (
                        <div
                            key={i}
                            className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50"
                        >
                            <div className="flex items-center gap-3">
                                <Building size={18} className="text-gray-400" />
                                <div>
                                    <p className="text-sm font-bold dark:text-white">{v.empresa.razaoSocial}</p>
                                    <p className="text-[10px] text-gray-500">/{v.empresa.slug}</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className="text-[10px] px-2 py-0.5 rounded bg-blue-100 text-blue-700 font-bold uppercase">
                                    {v.role}
                                </span>
                                {!v.isActive && (
                                    <span className="text-[10px] px-2 py-0.5 rounded bg-red-100 text-red-700 font-bold uppercase">
                                        Inativo
                                    </span>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </Modal>
        </div>
    )
}

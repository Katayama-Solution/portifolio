import { Building2, ChevronRight, LogOut, MessageSquareCode } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

interface EmpresaVinculo {
    id: string
    razaoSocial: string
    slug: string
    role: string
}

export function SelectWorkspace() {
    const { user, selectWorkspace, logout } = useAuth()
    const navigate = useNavigate()

    // Se por algum motivo não houver usuário (ex: refresh manual sem persistência pronta), volta pro login
    if (!user) {
        navigate('/login')
        return null
    }

    function handleSelect(workspace: EmpresaVinculo) {
        selectWorkspace(workspace)
        navigate('/') // Vai para o dashboard da empresa escolhida
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4 dark:bg-gray-950">
            <div className="w-full max-w-2xl space-y-8">
                <div className="text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-500/30">
                        <MessageSquareCode size={28} />
                    </div>
                    <h2 className="mt-6 text-3xl font-extrabold text-gray-900 dark:text-white">
                        Selecione o Workspace
                    </h2>
                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                        Olá, {user.nome.split(' ')[0]}! Em qual empresa deseja trabalhar agora?
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {user.vinculos.map((workspace) => (
                        <button
                            key={workspace.id}
                            onClick={() => handleSelect(workspace)}
                            className="group relative flex flex-col items-start rounded-2xl border border-gray-200 bg-white p-6 text-left transition-all hover:border-blue-500 hover:shadow-lg dark:border-gray-800 dark:bg-gray-900 dark:hover:border-blue-500"
                        >
                            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600 transition-colors group-hover:bg-blue-600 group-hover:text-white dark:bg-blue-900/20">
                                <Building2 size={24} />
                            </div>

                            <h3 className="font-bold text-gray-900 dark:text-white">{workspace.razaoSocial}</h3>
                            <p className="text-xs text-gray-500 uppercase tracking-wider mt-1">{workspace.role}</p>

                            <div className="absolute bottom-6 right-6 text-gray-300 transition-transform group-hover:translate-x-1 group-hover:text-blue-500">
                                <ChevronRight size={20} />
                            </div>
                        </button>
                    ))}
                </div>

                <div className="text-center">
                    <button
                        onClick={logout}
                        className="inline-flex items-center gap-2 text-sm font-medium text-gray-400 hover:text-red-500 transition-colors"
                    >
                        <LogOut size={16} />
                        Sair e entrar com outra conta
                    </button>
                </div>
            </div>
        </div>
    )
}

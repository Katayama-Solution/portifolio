import axios from 'axios'
import { Eye, EyeOff, Loader2, Lock, LogIn, Mail } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useAuth } from '../contexts/AuthContext'
import { api } from '../lib/api'

export function Login() {
    const [email, setEmail] = useState('')
    const [senha, setSenha] = useState('')
    const [showSenha, setShowSenha] = useState(false)
    const [isLoading, setIsLoading] = useState(false)

    const navigate = useNavigate()
    const { login } = useAuth()

    useEffect(() => {
        // Se houver uma flag de sessão expirada no localStorage, mostra o aviso e remove a flag
        const isSessionExpired = localStorage.getItem('@ConnectHQ:sessionExpired')

        if (isSessionExpired) {
            toast.error('A sua sessão expirou. Por favor, faça login novamente.')
            localStorage.removeItem('@ConnectHQ:sessionExpired')
        }
    }, [])

    async function handleLogin(e: React.FormEvent) {
        e.preventDefault()
        setIsLoading(true)

        try {
            const response = await api.post('/auth/login', { email, senha })

            const { token, user } = response.data

            if (!token || !user) {
                toast.error('Erro: Dados não retornados pela API.')
                return
            }

            // Verificação de Segurança Opcional: Garante que só Staff pode logar no HQ
            if (!user.isStaff) {
                toast.error('Acesso negado. Apenas administradores do sistema podem acessar este painel.')
                return
            }

            // O contexto do web-hq recebe o "user" (que contém { id, nome, isStaff: true... })
            login(token, user)

            navigate('/')
        } catch (err) {
            if (axios.isAxiosError(err)) {
                toast.error(err.response?.data?.error || 'Erro ao realizar login.')
            } else {
                toast.error('Ocorreu um erro inesperado.')
            }
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-100 px-4 py-12 font-sans transition-colors duration-300 dark:bg-gray-950 sm:px-6 lg:px-8">
            <div className="w-full max-w-md space-y-8 rounded-2xl bg-white p-6 shadow-xl ring-1 ring-gray-900/5 transition-colors duration-300 dark:bg-gray-900 dark:ring-white/10 sm:p-10">
                <div className="text-center">
                    <h2 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">ConnectHQ</h2>
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">Acesse sua conta para continuar</p>
                </div>

                <form onSubmit={handleLogin} className="mt-8 space-y-6">
                    <div className="space-y-4">
                        {/* Campo: E-mail */}
                        <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                E-mail
                            </label>
                            <div className="relative">
                                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                    <Mail className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                                </div>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    placeholder="seu@connecthq.com.br"
                                    className="block w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-3 text-gray-900 placeholder-gray-400 transition-all focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:placeholder-gray-500 dark:focus:border-blue-500 dark:focus:ring-blue-500 sm:text-sm"
                                />
                            </div>
                        </div>

                        {/* Campo: Senha */}
                        <div>
                            <div className="flex items-center justify-between mb-1">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Senha
                                </label>
                                {/* Link Esqueci a senha posicionado ao lado do Label */}
                                <Link
                                    to="/esqueci-a-senha"
                                    className="text-xs font-medium text-blue-600 transition-colors hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
                                >
                                    Esqueceu a senha?
                                </Link>
                            </div>

                            <div className="relative">
                                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                                    <Lock className="h-5 w-5 text-gray-400 dark:text-gray-500" />
                                </div>
                                <input
                                    type={showSenha ? 'text' : 'password'}
                                    value={senha}
                                    onChange={(e) => setSenha(e.target.value)}
                                    required
                                    placeholder="••••••••"
                                    className="block w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-10 pr-10 text-gray-900 placeholder-gray-400 transition-all focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:placeholder-gray-500 dark:focus:border-blue-500 dark:focus:ring-blue-500 sm:text-sm"
                                />
                                {/* Botão do Olhinho - Garanti o z-index e posicionamento centralizado verticalmente */}
                                <button
                                    type="button"
                                    onClick={() => setShowSenha(!showSenha)}
                                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 focus:outline-none"
                                >
                                    {showSenha ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                                </button>
                            </div>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-70 dark:bg-blue-500 dark:hover:bg-blue-400"
                    >
                        {isLoading ? (
                            <>
                                <Loader2 className="h-5 w-5 animate-spin" />
                                Entrando...
                            </>
                        ) : (
                            <>
                                <LogIn className="h-5 w-5" />
                                Entrar
                            </>
                        )}
                    </button>
                </form>
            </div>
        </div>
    )
}

import { Eye, EyeOff, Loader2, Lock, LogIn, Mail, MessageSquareCode } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useAuth } from '../contexts/AuthContext'
import { api } from '../lib/api'

export function Login() {
    const [email, setEmail] = useState('')
    const [senha, setSenha] = useState('')
    const [showSenha, setShowSenha] = useState(false) // Estado para o olhinho
    const [isLoading, setIsLoading] = useState(false)

    const { login } = useAuth()
    const navigate = useNavigate()

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        setIsLoading(true)

        try {
            const response = await api.post('/auth/login', { email, senha })
            const { token, user } = response.data

            login(token, user)
            toast.success(`Bem-vindo de volta, ${user.nome}!`)

            if (user.vinculos.length > 1) {
                navigate('/selecionar-workspace')
            } else {
                navigate('/')
            }
        } catch (err: unknown) {
            const error = err as { response?: { data?: { error?: string } } }
            toast.error(error.response?.data?.error || 'Falha na autenticação. Verifique seus dados.')
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4 dark:bg-gray-950 transition-colors duration-300">
            <div className="w-full max-w-md space-y-8 rounded-2xl bg-white p-8 shadow-xl dark:bg-gray-900 border border-gray-100 dark:border-gray-800 transition-colors duration-300">
                <div className="text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-500/30">
                        <MessageSquareCode size={28} />
                    </div>
                    <h2 className="mt-6 text-3xl font-extrabold text-gray-900 dark:text-white">ConnectDesk</h2>
                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">Painel de Atendimento ao Cliente</p>
                </div>

                <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
                    <div className="space-y-4">
                        {/* Campo: E-mail */}
                        <div>
                            <label className="text-xs font-bold uppercase tracking-wider text-gray-400 ml-1">
                                E-mail
                            </label>
                            <div className="relative mt-1">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                <input
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="block w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-10 pr-4 text-sm outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:focus:border-blue-500"
                                    placeholder="seu@email.com"
                                />
                            </div>
                        </div>

                        {/* Campo: Senha */}
                        <div>
                            <div className="flex items-center justify-between mb-1">
                                <label className="text-xs font-bold uppercase tracking-wider text-gray-400 ml-1">
                                    Senha
                                </label>
                                <Link
                                    to="/esqueci-a-senha"
                                    className="text-xs font-bold text-blue-600 hover:text-blue-500 dark:text-blue-400 transition-colors"
                                >
                                    Esqueceu a senha?
                                </Link>
                            </div>
                            <div className="relative mt-1">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                                <input
                                    type={showSenha ? 'text' : 'password'}
                                    required
                                    value={senha}
                                    onChange={(e) => setSenha(e.target.value)}
                                    className="block w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-10 pr-10 text-sm outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:focus:border-blue-500"
                                    placeholder="••••••••"
                                />
                                {/* Botão do Olhinho */}
                                <button
                                    type="button"
                                    onClick={() => setShowSenha(!showSenha)}
                                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 focus:outline-none"
                                >
                                    {showSenha ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="group relative flex w-full justify-center rounded-xl bg-blue-600 py-3 text-sm font-bold text-white transition-all hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-500/30 disabled:opacity-70 shadow-lg shadow-blue-500/20"
                    >
                        {isLoading ? (
                            <Loader2 className="h-5 w-5 animate-spin" />
                        ) : (
                            <div className="flex items-center gap-2">
                                <LogIn size={18} />
                                Entrar no Painel
                            </div>
                        )}
                    </button>
                </form>

                <p className="text-center text-xs text-gray-400">© 2026 ConnectHQ. Todos os direitos reservados.</p>
            </div>
        </div>
    )
}

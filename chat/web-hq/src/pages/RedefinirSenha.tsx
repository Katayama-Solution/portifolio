import axios from 'axios'
import { Eye, EyeOff, Loader2, Lock, MessageSquareCode } from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { api } from '../lib/api'

export function RedefinirSenha() {
    const [searchParams] = useSearchParams()
    const token = searchParams.get('token')
    const navigate = useNavigate()

    const [senha, setSenha] = useState('')
    const [confirmSenha, setConfirmSenha] = useState('')
    const [showSenha, setShowSenha] = useState(false)
    const [isLoading, setIsLoading] = useState(false)
    const [isSuccess, setIsSuccess] = useState(false)

    // Se o utilizador aceder à página sem um token na URL, mostramos um erro
    if (!token) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 dark:bg-gray-950">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Link Inválido</h2>
                    <p className="mt-2 text-gray-600 dark:text-gray-400">O token de recuperação não foi encontrado.</p>
                    <Link to="/login" className="mt-4 inline-block text-blue-600 hover:underline dark:text-blue-400">
                        Voltar para o Login
                    </Link>
                </div>
            </div>
        )
    }

    async function handleReset(e: React.FormEvent) {
        e.preventDefault()

        if (senha !== confirmSenha) {
            toast.error('As senhas não coincidem.')
            return
        }

        if (senha.length < 6) {
            toast.error('A senha deve ter pelo menos 6 caracteres.')
            return
        }

        setIsLoading(true)

        try {
            await api.post('/auth/redefinir-senha', { token, novaSenha: senha })
            setIsSuccess(true)
            toast.success('Senha atualizada com sucesso!')

            // Redireciona para o login após 3 segundos
            setTimeout(() => {
                navigate('/login')
            }, 3000)
        } catch (error) {
            if (axios.isAxiosError(error)) {
                toast.error(error.response?.data?.error || 'Erro ao redefinir a senha.')
            } else {
                toast.error('Ocorreu um erro inesperado.')
            }
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 transition-colors duration-300 dark:bg-gray-950 sm:px-6 lg:px-8">
            <div className="w-full max-w-md space-y-8">
                <div className="text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg">
                        <MessageSquareCode className="h-8 w-8" />
                    </div>
                    <h2 className="mt-6 text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                        Criar Nova Senha
                    </h2>
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                        Digite a sua nova senha de acesso abaixo
                    </p>
                </div>

                <div className="mt-8 rounded-2xl bg-white px-6 py-8 shadow-xl shadow-gray-200/50 dark:bg-gray-900 dark:shadow-none sm:px-10">
                    {isSuccess ? (
                        <div className="text-center">
                            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/30">
                                <Lock className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                            </div>
                            <h3 className="text-lg font-medium text-gray-900 dark:text-white">Senha Redefinida!</h3>
                            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                                A sua senha foi atualizada com sucesso. A redirecionar para o login...
                            </p>
                        </div>
                    ) : (
                        <form className="space-y-6" onSubmit={handleReset}>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Nova Senha
                                </label>
                                <div className="relative mt-1">
                                    <input
                                        type={showSenha ? 'text' : 'password'}
                                        required
                                        value={senha}
                                        onChange={(e) => setSenha(e.target.value)}
                                        className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 pr-10 text-sm outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-1 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:focus:border-blue-500"
                                        placeholder="••••••••"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowSenha(!showSenha)}
                                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                                    >
                                        {showSenha ? (
                                            <EyeOff className="h-5 w-5 cursor-pointer" />
                                        ) : (
                                            <Eye className="h-5 w-5 cursor-pointer" />
                                        )}
                                    </button>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Confirmar Nova Senha
                                </label>
                                <div className="relative mt-1">
                                    <input
                                        type={showSenha ? 'text' : 'password'}
                                        required
                                        value={confirmSenha}
                                        onChange={(e) => setConfirmSenha(e.target.value)}
                                        className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 pr-10 text-sm outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-1 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:focus:border-blue-500"
                                        placeholder="••••••••"
                                    />
                                </div>
                            </div>

                            <div>
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="flex w-full justify-center rounded-lg bg-blue-600 p-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-70"
                                >
                                    {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Salvar e Entrar'}
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    )
}

import axios from 'axios'
import { CheckCircle2, Eye, EyeOff, Loader2, Lock, MessageSquareCode } from 'lucide-react'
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

    if (!token) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4 dark:bg-gray-950">
                <div className="w-full max-w-md text-center space-y-4 rounded-2xl bg-white p-8 shadow-xl dark:bg-gray-900 border border-gray-800">
                    <h2 className="text-2xl font-bold text-red-500">Link Inválido</h2>
                    <p className="text-gray-500">O token de recuperação expirou ou é inexistente.</p>
                    <Link to="/login" className="block text-blue-600 font-bold hover:underline">
                        Voltar para o Login
                    </Link>
                </div>
            </div>
        )
    }

    async function handleReset(e: React.FormEvent) {
        e.preventDefault()
        if (senha !== confirmSenha) return toast.error('As senhas não coincidem.')
        if (senha.length < 6) return toast.error('Mínimo de 6 caracteres.')

        setIsLoading(true)
        try {
            await api.post('/auth/redefinir-senha', { token, novaSenha: senha })
            setIsSuccess(true)
            toast.success('Senha atualizada com sucesso!')
            setTimeout(() => navigate('/login'), 3000)
        } catch (error) {
            const errorMsg = axios.isAxiosError(error) ? error.response?.data?.error : 'Erro inesperado.'
            toast.error(errorMsg)
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4 dark:bg-gray-950">
            <div className="w-full max-w-md space-y-8 rounded-2xl bg-white p-8 shadow-xl dark:bg-gray-900 border border-gray-100 dark:border-gray-800">
                <div className="text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white">
                        <MessageSquareCode size={28} />
                    </div>
                    <h2 className="mt-6 text-3xl font-extrabold text-gray-900 dark:text-white">Nova Senha</h2>
                    <p className="mt-2 text-sm text-gray-500">Crie uma senha forte para sua segurança</p>
                </div>

                {isSuccess ? (
                    <div className="text-center space-y-4 py-4">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/30">
                            <CheckCircle2 className="h-10 w-10 text-emerald-600" />
                        </div>
                        <h3 className="text-xl font-bold dark:text-white">Tudo pronto!</h3>
                        <p className="text-sm text-gray-500">
                            Sua senha foi redefinida. Você será redirecionado para o login em instantes.
                        </p>
                    </div>
                ) : (
                    <form className="space-y-6" onSubmit={handleReset}>
                        <div className="space-y-4">
                            <div className="relative">
                                <label className="text-xs font-bold uppercase tracking-wider text-gray-400 ml-1">
                                    Nova Senha
                                </label>
                                <div className="relative mt-1">
                                    <Lock
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                        size={18}
                                    />
                                    <input
                                        type={showSenha ? 'text' : 'password'}
                                        required
                                        value={senha}
                                        onChange={(e) => setSenha(e.target.value)}
                                        className="block w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-10 pr-10 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                                        placeholder="••••••••"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowSenha(!showSenha)}
                                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                                    >
                                        {showSenha ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                </div>
                            </div>

                            <div className="relative">
                                <label className="text-xs font-bold uppercase tracking-wider text-gray-400 ml-1">
                                    Confirmar Senha
                                </label>
                                <div className="relative mt-1">
                                    <Lock
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                        size={18}
                                    />
                                    <input
                                        type={showSenha ? 'text' : 'password'}
                                        required
                                        value={confirmSenha}
                                        onChange={(e) => setConfirmSenha(e.target.value)}
                                        className="block w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                                        placeholder="••••••••"
                                    />
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full flex justify-center rounded-xl bg-blue-600 py-3 text-sm font-bold text-white shadow-lg hover:bg-blue-700 transition-all"
                        >
                            {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Salvar Nova Senha'}
                        </button>
                    </form>
                )}
            </div>
        </div>
    )
}

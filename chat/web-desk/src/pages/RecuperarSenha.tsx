import axios from 'axios'
import { ArrowLeft, Loader2, Mail, MessageSquareCode } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { api } from '../lib/api'

export function RecuperarSenha() {
    const [email, setEmail] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [isSent, setIsSent] = useState(false)

    async function handleRecover(e: React.FormEvent) {
        e.preventDefault()
        setIsLoading(true)

        try {
            // Enviamos a origem para o backend saber que o link deve ir para a porta 5173
            await api.post('/auth/recuperar-senha', {
                email,
                origin: window.location.origin,
            })
            setIsSent(true)
            toast.success('Solicitação enviada com sucesso!')
        } catch (error) {
            if (axios.isAxiosError(error)) {
                toast.error(error.response?.data?.error || 'Erro ao solicitar recuperação.')
            } else {
                toast.error('Ocorreu um erro inesperado.')
            }
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4 transition-colors duration-300 dark:bg-gray-950">
            <div className="w-full max-w-md space-y-8 rounded-2xl bg-white p-8 shadow-xl dark:bg-gray-900 border border-gray-100 dark:border-gray-800">
                <div className="text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-500/30">
                        <MessageSquareCode size={28} />
                    </div>
                    <h2 className="mt-6 text-3xl font-extrabold text-gray-900 dark:text-white">Recuperar Senha</h2>
                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                        {isSent ? 'Verifique o seu e-mail para continuar' : 'Digite o seu e-mail para receber o link'}
                    </p>
                </div>

                {isSent ? (
                    <div className="text-center space-y-6">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/30">
                            <Mail className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                            Se o e-mail <strong>{email}</strong> estiver cadastrado no <strong>ConnectDesk</strong>,
                            você receberá um link em instantes.
                        </p>
                        <Link
                            to="/login"
                            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3 text-sm font-bold text-white transition-all hover:bg-blue-700"
                        >
                            <ArrowLeft size={18} /> Voltar para o Login
                        </Link>
                    </div>
                ) : (
                    <form className="mt-8 space-y-6" onSubmit={handleRecover}>
                        <div className="relative">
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
                                    className="block w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-10 pr-4 text-sm outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                                    placeholder="seu@email.com"
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full flex justify-center rounded-xl bg-blue-600 py-3 text-sm font-bold text-white shadow-lg hover:bg-blue-700 disabled:opacity-70 transition-all"
                        >
                            {isLoading ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Enviar Link de Recuperação'}
                        </button>

                        <div className="text-center">
                            <Link
                                to="/login"
                                className="text-sm font-bold text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 inline-flex items-center gap-2"
                            >
                                <ArrowLeft size={16} /> Voltar
                            </Link>
                        </div>
                    </form>
                )}
            </div>
        </div>
    )
}

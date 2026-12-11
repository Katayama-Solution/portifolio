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
        <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4 transition-colors duration-300 dark:bg-gray-950 sm:px-6 lg:px-8">
            <div className="w-full max-w-md space-y-8">
                <div className="text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg">
                        <MessageSquareCode className="h-8 w-8" />
                    </div>
                    <h2 className="mt-6 text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                        Recuperar Senha
                    </h2>
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                        Informe o seu e-mail para receber as instruções
                    </p>
                </div>

                <div className="mt-8 rounded-2xl bg-white px-6 py-8 shadow-xl shadow-gray-200/50 dark:bg-gray-900 dark:shadow-none sm:px-10">
                    {isSent ? (
                        <div className="text-center">
                            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-900/30">
                                <Mail className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                            </div>
                            <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                                Verifique a sua caixa de entrada
                            </h3>
                            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                                Se o e-mail <strong>{email}</strong> estiver registado, receberá um link para criar uma
                                nova senha.
                            </p>
                            <Link
                                to="/login"
                                className="mt-6 inline-flex w-full items-center justify-center rounded-lg bg-blue-600 p-3 text-sm font-semibold text-white transition-all hover:bg-blue-500"
                            >
                                Voltar para o Login
                            </Link>
                        </div>
                    ) : (
                        <form className="space-y-6" onSubmit={handleRecover}>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    E-mail corporativo
                                </label>
                                <div className="mt-1">
                                    <input
                                        type="email"
                                        required
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-3 text-sm outline-none transition-all focus:border-blue-500 focus:bg-white focus:ring-1 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:focus:border-blue-500"
                                        placeholder="admin@connecthq.com"
                                    />
                                </div>
                            </div>

                            <div>
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className="flex w-full justify-center rounded-lg bg-blue-600 p-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-blue-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:opacity-70"
                                >
                                    {isLoading ? (
                                        <Loader2 className="h-5 w-5 animate-spin" />
                                    ) : (
                                        'Enviar Link de Recuperação'
                                    )}
                                </button>
                            </div>

                            <div className="text-center">
                                <Link
                                    to="/login"
                                    className="inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition-colors hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
                                >
                                    <ArrowLeft className="h-4 w-4" /> Voltar
                                </Link>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    )
}

import axios from 'axios'
import { Lock, LogIn, Mail } from 'lucide-react'
import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
const LoginPage = () => {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const navigate = useNavigate()

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault()
        try {
            const response = await axios.post('http://localhost:3000/api/login', {
                email,
                password,
            })
            toast.success(`Bem-vindo de volta, ${response.data.user.name}!`)
            localStorage.setItem('token', response.data.token)
            localStorage.setItem('user', JSON.stringify(response.data.user))
            navigate('/chat')
        } catch (error) {
            toast.error('Ops! Verifique as suas credenciais.')
        }
    }

    return (
        <div className="flex min-h-full items-center justify-center p-4">
            <div className="w-full max-w-md space-y-8 rounded-2xl bg-sidebar p-8 shadow-2xl ring-1 ring-white/10">
                <div className="text-center">
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/20 text-primary">
                        <LogIn size={28} />
                    </div>
                    <h2 className="mt-6 text-3xl font-bold tracking-tight text-white">NexusChat</h2>
                    <p className="mt-2 text-sm text-slate-400">Entre para conectar-se com o mundo</p>
                </div>

                <form className="mt-8 space-y-6" onSubmit={handleLogin}>
                    <div className="space-y-4">
                        <div className="relative">
                            <Mail className="absolute top-3 left-3 text-slate-500" size={20} />
                            <input
                                type="email"
                                required
                                className="w-full rounded-lg bg-bg-dark border-none py-3 pl-10 pr-4 text-white placeholder-slate-500 focus:ring-2 focus:ring-primary outline-none transition-all"
                                placeholder="Seu e-mail"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                        <div className="relative">
                            <Lock className="absolute top-3 left-3 text-slate-500" size={20} />
                            <input
                                type="password"
                                required
                                className="w-full rounded-lg bg-bg-dark border-none py-3 pl-10 pr-4 text-white placeholder-slate-500 focus:ring-2 focus:ring-primary outline-none transition-all"
                                placeholder="Sua senha"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="group relative flex w-full justify-center rounded-lg bg-primary py-3 px-4 text-sm font-semibold text-white hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-bg-dark transition-all active:scale-95"
                    >
                        Acessar Conta
                    </button>
                </form>

                <p className="text-center text-sm text-slate-400">
                    Não tem uma conta?{' '}
                    <Link
                        to="/register"
                        className="font-medium text-primary hover:text-primary-hover transition-colors"
                    >
                        Cadastre-se agora
                    </Link>
                </p>
            </div>
        </div>
    )
}

export default LoginPage

import { Building2, Loader2, Package, ShieldCheck, Users } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { api } from '../lib/api'

interface DashboardData {
    metrics: {
        totalEmpresas: number
        totalUsuarios: number
        totalPlanos: number
        totalStaff: number
    }
    recentEmpresas: Array<{
        id: string
        razaoSocial: string
        slug: string
        criadoEm: string
        plano: { nome: string }
    }>
}

export function Dashboard() {
    const [data, setData] = useState<DashboardData | null>(null)
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        async function fetchDashboard() {
            try {
                const response = await api.get('/dashboard/platform')
                setData(response.data)
            } catch (error) {
                toast.error('Não foi possível carregar as métricas do painel.')
                console.error(error)
            } finally {
                setIsLoading(false)
            }
        }
        fetchDashboard()
    }, [])

    if (isLoading) {
        return (
            <div className="flex h-full items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            </div>
        )
    }

    if (!data) return null

    const statCards = [
        {
            title: 'Empresas Ativas',
            value: data.metrics.totalEmpresas, // Corrigido
            icon: Building2,
            color: 'bg-blue-500',
            lightColor: 'bg-blue-50 dark:bg-blue-900/20',
            textColor: 'text-blue-600 dark:text-blue-400',
        },
        {
            title: 'Utilizadores Totais',
            value: data.metrics.totalUsuarios, // Corrigido
            icon: Users,
            color: 'bg-emerald-500',
            lightColor: 'bg-emerald-50 dark:bg-emerald-900/20',
            textColor: 'text-emerald-600 dark:text-emerald-400',
        },
        {
            title: 'Planos Ativos',
            value: data.metrics.totalPlanos, // Corrigido
            icon: Package,
            color: 'bg-purple-500',
            lightColor: 'bg-purple-50 dark:bg-purple-900/20',
            textColor: 'text-purple-600 dark:text-purple-400',
        },
        {
            title: 'Equipa HQ',
            value: data.metrics.totalStaff, // Corrigido
            icon: ShieldCheck,
            color: 'bg-amber-500',
            lightColor: 'bg-amber-50 dark:bg-amber-900/20',
            textColor: 'text-amber-600 dark:text-amber-400',
        },
    ]

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">Visão Geral</h2>
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Acompanhe as métricas principais do ConnectHQ.
                </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {statCards.map((card) => (
                    <div
                        key={card.title}
                        className="overflow-hidden rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition-all hover:shadow-md dark:border-gray-800 dark:bg-gray-900"
                    >
                        <div className="flex items-center gap-4">
                            <div
                                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg ${card.lightColor} ${card.textColor}`}
                            >
                                <card.icon className="h-6 w-6" />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{card.title}</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">{card.value}</p>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="mt-8 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
                <div className="border-b border-gray-200 bg-gray-50 px-6 py-4 dark:border-gray-800 dark:bg-gray-950/50">
                    <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                        Últimas Empresas Adicionadas
                    </h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-gray-600 dark:text-gray-300">
                        <thead className="border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
                            <tr>
                                <th className="px-6 py-3 font-medium text-gray-500 dark:text-gray-400">Empresa</th>
                                <th className="px-6 py-3 font-medium text-gray-500 dark:text-gray-400">Plano</th>
                                <th className="px-6 py-3 font-medium text-gray-500 dark:text-gray-400">
                                    Data de Entrada
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                            {/* CORREÇÃO DO ERRO .length: Usar recentEmpresas em vez de recentTenants */}
                            {data.recentEmpresas.length === 0 ? (
                                <tr>
                                    <td colSpan={3} className="px-6 py-8 text-center text-gray-500">
                                        Nenhuma empresa registada ainda.
                                    </td>
                                </tr>
                            ) : (
                                data.recentEmpresas.map((empresa) => (
                                    <tr
                                        key={empresa.id}
                                        className="transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/50"
                                    >
                                        <td className="px-6 py-4">
                                            <div className="font-medium text-gray-900 dark:text-white">
                                                {empresa.razaoSocial}
                                            </div>
                                            <div className="text-xs text-gray-500">/{empresa.slug}</div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="inline-flex items-center rounded-md bg-gray-100 px-2 py-1 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                                                {empresa.plano.nome}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            {new Date(empresa.criadoEm).toLocaleDateString('pt-BR')}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}

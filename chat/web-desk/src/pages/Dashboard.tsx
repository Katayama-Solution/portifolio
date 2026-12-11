import { CheckCircle2, Clock, MessageSquare, TrendingUp, UserCheck, Zap } from 'lucide-react'
import { useEffect, useState } from 'react'
import { api } from '../lib/api'

// Interface batendo com o retorno do getChatMetricsByEmpresa
interface DashboardStats {
    totalTickets: number
    ticketsAbertos: number
    ticketsEmAtendimento: number
    ticketsResolvidos: number
    tempoMedioResposta: string
}

export function Dashboard() {
    const [stats, setStats] = useState<DashboardStats | null>(null)
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        async function loadStats() {
            try {
                // Rota especializada para o contexto do atendente/empresa
                const res = await api.get('/dashboard/desk')
                setStats(res.data)
            } catch (error) {
                console.error('Erro ao carregar estatísticas do desk:', error)
            } finally {
                setIsLoading(false)
            }
        }
        loadStats()
    }, [])

    const cards = [
        {
            title: 'Conversas Totais',
            value: stats?.totalTickets || 0,
            icon: MessageSquare,
            color: 'text-blue-600',
            bg: 'bg-blue-100 dark:bg-blue-900/30',
        },
        {
            title: 'Aguardando',
            value: stats?.ticketsAbertos || 0,
            icon: Clock,
            color: 'text-orange-600',
            bg: 'bg-orange-100 dark:bg-orange-900/30',
        },
        {
            title: 'Em Atendimento',
            value: stats?.ticketsEmAtendimento || 0,
            icon: UserCheck,
            color: 'text-purple-600',
            bg: 'bg-purple-100 dark:bg-purple-900/30',
        },
        {
            title: 'Finalizados',
            value: stats?.ticketsResolvidos || 0,
            icon: CheckCircle2,
            color: 'text-emerald-600',
            bg: 'bg-emerald-100 dark:bg-emerald-900/30',
        },
    ]

    return (
        <div className="p-8 space-y-8">
            <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Painel Operacional</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400">Métricas de atendimento da sua empresa.</p>
            </div>

            {/* Grid de Stats */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {cards.map((card, index) => (
                    <div
                        key={index}
                        className="bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 p-6 rounded-2xl shadow-sm"
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                    {card.title}
                                </p>
                                <h3 className="text-2xl font-bold mt-2 text-gray-900 dark:text-white">
                                    {isLoading ? (
                                        <div className="h-8 w-12 bg-gray-200 dark:bg-gray-800 animate-pulse rounded" />
                                    ) : (
                                        card.value
                                    )}
                                </h3>
                            </div>
                            <div className={`p-3 rounded-xl ${card.bg} ${card.color}`}>
                                <card.icon size={24} />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Gráfico de Atividade (Placeholder visual por enquanto) */}
                <div className="lg:col-span-2 bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
                    <h3 className="text-lg font-bold mb-6 flex items-center gap-2 dark:text-white">
                        <TrendingUp size={20} className="text-blue-500" />
                        Fluxo de Mensagens (24h)
                    </h3>
                    <div className="h-64 flex items-end justify-between gap-1">
                        {/* Renderizando barras dinâmicas falsas enquanto não temos o endpoint de série temporal */}
                        {[30, 45, 60, 20, 80, 95, 40, 60, 50, 70, 40, 35].map((h, i) => (
                            <div
                                key={i}
                                className="w-full bg-blue-600/20 dark:bg-blue-600/10 rounded-t hover:bg-blue-600 transition-all duration-300 cursor-help"
                                style={{ height: `${h}%` }}
                                title={`Volume: ${h}`}
                            />
                        ))}
                    </div>
                </div>

                {/* Card de IA / Performance */}
                <div className="bg-white dark:bg-gray-950 border border-gray-200 dark:border-gray-800 rounded-2xl p-6">
                    <h3 className="text-lg font-bold mb-6 flex items-center gap-2 dark:text-white">
                        <Zap size={20} className="text-amber-500" />
                        Eficiência da IA
                    </h3>
                    <div className="space-y-6">
                        <div className="p-4 bg-gray-50 dark:bg-gray-900 rounded-xl border border-gray-100 dark:border-gray-800">
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-sm font-medium dark:text-gray-300">Tempo Médio de Resposta</span>
                                <span className="text-sm font-bold text-blue-600">
                                    {stats?.tempoMedioResposta || '--'}
                                </span>
                            </div>
                            <div className="w-full bg-gray-200 dark:bg-gray-700 h-1.5 rounded-full overflow-hidden">
                                <div className="bg-blue-600 h-full w-[75%]" />
                            </div>
                        </div>

                        <p className="text-xs text-gray-500 text-center italic">
                            Dados baseados nos últimos 7 dias de operação.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}

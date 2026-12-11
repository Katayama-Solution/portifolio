import axios from 'axios'
import { Banknote, CheckCircle, ExternalLink, Loader2, Plus, Search, XCircle } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Modal } from '../components/Modal'
import { api } from '../lib/api'
import type { PaginatedResponse } from '../types/pagination'

interface Fatura {
    id: string
    valor: number
    status: 'ABERTA' | 'PAGA' | 'FALHOU' | 'CANCELADA'
    dataVencimento: string
    pagoEm: string | null
    gatewayUrl: string | null
    empresa: { razaoSocial: string; slug: string }
}

interface EmpresaOption {
    id: string
    razaoSocial: string
    isActive?: boolean // Adicionado isActive para o filtro
}

export function Faturas() {
    const [faturas, setFaturas] = useState<Fatura[]>([])
    const [empresas, setEmpresas] = useState<EmpresaOption[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')

    // Modal de Criação Manual
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
    const [isCreating, setIsCreating] = useState(false)
    const [newEmpresaId, setNewEmpresaId] = useState('')
    const [newValor, setNewValor] = useState('')
    const [newDataVencimento, setNewDataVencimento] = useState('')
    const [newGatewayUrl, setNewGatewayUrl] = useState('')

    // Substitua o seu useEffect por este bloco:
    const fetchData = useCallback(async () => {
        setIsLoading(true)
        try {
            // Buscamos as faturas e as empresas (que agora vêm paginadas)
            const [faturasRes, empresasRes] = await Promise.all([
                api.get<Fatura[]>('/faturas'),
                api.get<PaginatedResponse<EmpresaOption>>('/empresas', {
                    params: { limit: 1000 }, // Pegamos uma lista maior para o dropdown
                }),
            ])

            setFaturas(faturasRes.data)

            // ✅ AJUSTE AQUI: Acessamos empresasRes.data.data por causa da paginação
            const listaEmpresas = empresasRes.data.data

            const activeEmpresas = listaEmpresas.filter((emp) => emp.isActive !== false)
            setEmpresas(activeEmpresas)

            if (activeEmpresas.length > 0) {
                setNewEmpresaId(activeEmpresas[0].id)
            }
        } catch (error) {
            console.error('Erro detalhado: %O', error)
            toast.error('Erro ao carregar os dados financeiros.')
        } finally {
            setIsLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchData()
    }, [fetchData])

    const filteredFaturas = faturas.filter((fatura) =>
        fatura.empresa.razaoSocial.toLowerCase().includes(searchTerm.toLowerCase()),
    )

    async function handleCreateFatura(e: React.FormEvent) {
        e.preventDefault()
        setIsCreating(true)
        try {
            const response = await api.post('/faturas', {
                empresaId: newEmpresaId,
                valor: Number(newValor),
                vencimento: newDataVencimento, // CORREÇÃO: O backend espera "vencimento" e não "dataVencimento"
                gatewayUrl: newGatewayUrl,
            })
            setFaturas((state) => [response.data, ...state])
            setNewValor('')
            setNewDataVencimento('')
            setNewGatewayUrl('')
            setIsCreateModalOpen(false)
            toast.success('Cobrança manual gerada com sucesso!')
        } catch (error) {
            if (axios.isAxiosError(error)) {
                toast.error(error.response?.data?.error || 'Erro ao gerar fatura.')
            } else {
                toast.error('Ocorreu um erro inesperado.')
            }
        } finally {
            setIsCreating(false)
        }
    }

    async function changeStatus(id: string, newStatus: string) {
        try {
            const response = await api.patch(`/faturas/${id}/status`, { status: newStatus })
            setFaturas((state) => state.map((inv) => (inv.id === id ? response.data : inv)))
            toast.success('Estado da fatura atualizado.')
        } catch {
            toast.error('Não foi possível atualizar a fatura.')
        }
    }

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'PAGA':
                return (
                    <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-medium text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400">
                        Pago
                    </span>
                )
            case 'ABERTA':
                return (
                    <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">
                        Pendente
                    </span>
                )
            case 'FALHOU':
                return (
                    <span className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-medium text-red-800 dark:bg-red-900/30 dark:text-red-400">
                        Atrasado/Falha
                    </span>
                )
            case 'CANCELADA':
                return (
                    <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-800 dark:bg-gray-800 dark:text-gray-400">
                        Cancelado
                    </span>
                )
            default:
                return null
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">Faturamento</h2>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Acompanhe recebimentos e gire cobranças manuais.
                    </p>
                </div>

                <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-500"
                >
                    <Plus className="h-5 w-5" />
                    Nova Cobrança
                </button>
            </div>

            <div className="relative flex w-full max-w-sm items-center">
                <Search className="absolute left-3 h-5 w-5 text-gray-400" />
                <input
                    type="text"
                    placeholder="Procurar por cliente..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-4 text-sm outline-none transition-all focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                />
            </div>

            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-150 text-left text-sm text-gray-600 dark:text-gray-300">
                        <thead className="border-b border-gray-200 bg-gray-50 text-gray-900 dark:border-gray-800 dark:bg-gray-950/50 dark:text-gray-200">
                            <tr>
                                <th className="px-6 py-4 font-medium">Cliente</th>
                                <th className="px-6 py-4 font-medium">Valor</th>
                                <th className="px-6 py-4 font-medium">Vencimento</th>
                                <th className="px-6 py-4 font-medium">Estado</th>
                                <th className="px-6 py-4 text-right font-medium">Ações Rápida</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center">
                                        <Loader2 className="mx-auto h-8 w-8 animate-spin text-blue-600" />
                                    </td>
                                </tr>
                            ) : filteredFaturas.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-gray-500">
                                        Nenhuma fatura registada.
                                    </td>
                                </tr>
                            ) : (
                                filteredFaturas.map((fatura) => (
                                    <tr
                                        key={fatura.id}
                                        className="transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/50"
                                    >
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400">
                                                    <Banknote className="h-5 w-5" />
                                                </div>
                                                <div className="font-semibold text-gray-900 dark:text-white">
                                                    {fatura.empresa.razaoSocial}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                                            R$ {fatura.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                        </td>
                                        <td className="px-6 py-4">
                                            {new Date(fatura.dataVencimento).toLocaleDateString('pt-BR')}
                                            {fatura.pagoEm && (
                                                <div className="text-xs text-emerald-600 mt-1">
                                                    Pago em: {new Date(fatura.pagoEm).toLocaleDateString('pt-BR')}
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">{getStatusBadge(fatura.status)}</td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                {fatura.gatewayUrl && (
                                                    <a
                                                        href={fatura.gatewayUrl}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="rounded-md p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-900 dark:hover:bg-gray-800 dark:hover:text-white"
                                                        title="Abrir Link do Boleto"
                                                    >
                                                        <ExternalLink className="h-4 w-4" />
                                                    </a>
                                                )}
                                                {fatura.status === 'ABERTA' && (
                                                    <>
                                                        <button
                                                            onClick={() => changeStatus(fatura.id, 'PAGA')}
                                                            className="rounded-md p-2 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-900/30"
                                                            title="Marcar como Pago"
                                                        >
                                                            <CheckCircle className="h-4 w-4" />
                                                        </button>
                                                        <button
                                                            onClick={() => changeStatus(fatura.id, 'CANCELADA')}
                                                            className="rounded-md p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30"
                                                            title="Cancelar Cobrança"
                                                        >
                                                            <XCircle className="h-4 w-4" />
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal de Criação */}
            <Modal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} title="Gerar Cobrança Manual">
                <form onSubmit={handleCreateFatura} className="space-y-4">
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Cliente (Empresa)
                        </label>
                        <select
                            required
                            value={newEmpresaId}
                            onChange={(e) => setNewEmpresaId(e.target.value)}
                            className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                        >
                            {empresas.map((t) => (
                                <option key={t.id} value={t.id}>
                                    {t.razaoSocial}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Valor (R$)
                            </label>
                            <input
                                type="number"
                                required
                                step="0.01"
                                min="0"
                                value={newValor}
                                onChange={(e) => setNewValor(e.target.value)}
                                className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Vencimento
                            </label>
                            <input
                                type="date"
                                required
                                value={newDataVencimento}
                                onChange={(e) => setNewDataVencimento(e.target.value)}
                                className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Link de Pagamento (Gateway - Opcional)
                        </label>
                        <input
                            type="url"
                            placeholder="https://..."
                            value={newGatewayUrl}
                            onChange={(e) => setNewGatewayUrl(e.target.value)}
                            className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                        />
                    </div>
                    <div className="mt-6 flex gap-3">
                        <button
                            type="button"
                            onClick={() => setIsCreateModalOpen(false)}
                            className="w-full rounded-lg border border-gray-300 bg-white py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={isCreating}
                            className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-70"
                        >
                            {isCreating ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Gerar Fatura
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    )
}

import { ArrowDown, ArrowUp, Loader2, Plus, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { api } from '../lib/api'

interface StatusInterno {
    id: string
    nome: string
    criadoEm: string
    ordem: number
    statusExterno: {
        id: string
        nome: string
    }
}

export function StatusSettings() {
    const [statusList, setStatusList] = useState<StatusInterno[]>([])

    const [novoStatusNome, setNovoStatusNome] = useState('')
    const [novoStatusExternoNome, setNovoStatusExternoNome] = useState('')
    const [isLoading, setIsLoading] = useState(true)
    const [isSaving, setIsSaving] = useState(false)
    const [isReordering, setIsReordering] = useState(false)

    useEffect(() => {
        loadData()
    }, [])

    async function loadData() {
        try {
            const res = await api.get('/tickets/status')
            setStatusList(res.data)
        } catch (error) {
            toast.error('Erro ao carregar as configurações de status.')
            console.error(error)
        } finally {
            setIsLoading(false)
        }
    }

    const handleAddStatus = async (e: React.FormEvent) => {
        e.preventDefault()
        // ✨ Validação: ambos os nomes são obrigatórios
        if (!novoStatusNome.trim() || !novoStatusExternoNome.trim()) {
            toast.error('Preencha o nome interno e o nome para o cliente.')
            return
        }

        setIsSaving(true)
        try {
            const payload = {
                nome: novoStatusNome,
                statusExternoNome: novoStatusExternoNome,
            }

            const res = await api.post('/tickets/status', payload)

            setStatusList([...statusList, res.data])
            setNovoStatusNome('')
            setNovoStatusExternoNome('') // Limpa o input
            toast.success('Etapa de atendimento criada!')
        } catch {
            toast.error('Erro ao criar a nova etapa.')
        } finally {
            setIsSaving(false)
        }
    }

    const handleDelete = async (id: string) => {
        if (!window.confirm('Tem certeza que deseja excluir esta etapa?')) return

        try {
            await api.delete(`/tickets/status/${id}`)
            setStatusList(statusList.filter((s) => s.id !== id))
            toast.success('Etapa removida do fluxo.')
        } catch (error) {
            const err = error as { response?: { data?: { error?: string } } }
            toast.error(err.response?.data?.error || 'Erro ao excluir a etapa.')
        }
    }

    const moveStatus = async (index: number, direction: 'up' | 'down') => {
        if (isReordering) return
        const newIndex = direction === 'up' ? index - 1 : index + 1
        if (newIndex < 0 || newIndex >= statusList.length) return

        setIsReordering(true)
        const newList = [...statusList]
        const itemToMove = newList[index]
        newList[index] = newList[newIndex]
        newList[newIndex] = itemToMove

        setStatusList(newList)

        try {
            const orderedIds = newList.map((s) => s.id)
            await api.post('/tickets/status/reorder', { orderedIds })
        } catch {
            toast.error('Erro ao salvar a nova ordem.')
            loadData()
        } finally {
            setIsReordering(false)
        }
    }

    const getStatusColor = (index: number, total: number) => {
        if (total <= 1) return 'bg-blue-500'
        if (index === 0) return 'bg-blue-500'
        if (index === total - 1) return 'bg-emerald-500'
        return 'bg-amber-500'
    }

    if (isLoading) {
        return (
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200 flex justify-center items-center h-64">
                <Loader2 className="animate-spin text-blue-600" size={32} />
            </div>
        )
    }

    return (
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200 font-sans">
            <h2 className="text-xl font-bold mb-2 text-gray-900">Fluxo de Atendimento (Status)</h2>
            <p className="text-gray-500 mb-8 text-sm">
                Personalize as colunas do seu painel. O nome externo é o que o cliente verá no acompanhamento do ticket.
            </p>

            <div className="max-w-4xl">
                <form
                    onSubmit={handleAddStatus}
                    className="grid grid-cols-1 md:grid-cols-7 gap-4 mb-10 p-5 bg-gray-50 rounded-2xl border border-gray-100"
                >
                    <div className="md:col-span-3">
                        <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1.5 ml-1">
                            Nome Interno (Equipe)
                        </label>
                        <input
                            value={novoStatusNome}
                            onChange={(e) => setNovoStatusNome(e.target.value)}
                            placeholder="Ex: Triagem Inicial"
                            className="w-full rounded-xl border border-gray-200 bg-white p-3 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all shadow-sm"
                        />
                    </div>

                    <div className="md:col-span-3">
                        <label className="block text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1.5 ml-1">
                            Nome Externo (Cliente vê)
                        </label>
                        <input
                            value={novoStatusExternoNome}
                            onChange={(e) => setNovoStatusExternoNome(e.target.value)}
                            placeholder="Ex: Recebido"
                            className="w-full rounded-xl border border-gray-200 bg-white p-3 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all shadow-sm"
                        />
                    </div>

                    <div className="md:col-span-1 flex items-end">
                        <button
                            type="submit"
                            disabled={!novoStatusNome.trim() || !novoStatusExternoNome.trim() || isSaving}
                            className="w-full h-11.5 flex items-center justify-center gap-2 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-sm"
                        >
                            {isSaving ? <Loader2 size={18} className="animate-spin" /> : <Plus size={18} />}
                        </button>
                    </div>
                </form>

                <div className="border border-gray-200 rounded-xl overflow-hidden shadow-sm relative">
                    {isReordering && (
                        <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] z-10 flex items-center justify-center">
                            <Loader2 className="animate-spin text-blue-600" size={24} />
                        </div>
                    )}

                    <table className="w-full text-left text-sm text-gray-600">
                        <thead className="bg-gray-50 border-b border-gray-200 text-gray-500">
                            <tr>
                                <th className="p-4 font-bold w-12 text-center">Ordem</th>
                                <th className="p-4 font-bold">Nome Interno</th>
                                <th className="p-4 font-bold border-l border-gray-100">Visão do Cliente</th>
                                <th className="p-4 font-bold w-16 text-center">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {statusList.map((status, index) => (
                                <tr key={status.id} className="hover:bg-gray-50 transition-colors group">
                                    <td className="p-4 align-middle">
                                        <div className="flex flex-col items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button
                                                onClick={() => moveStatus(index, 'up')}
                                                disabled={index === 0}
                                                className="p-1 rounded bg-gray-200 hover:bg-gray-300 disabled:opacity-30 transition-colors text-gray-700"
                                            >
                                                <ArrowUp size={12} strokeWidth={3} />
                                            </button>
                                            <button
                                                onClick={() => moveStatus(index, 'down')}
                                                disabled={index === statusList.length - 1}
                                                className="p-1 rounded bg-gray-200 hover:bg-gray-300 disabled:opacity-30 transition-colors text-gray-700"
                                            >
                                                <ArrowDown size={12} strokeWidth={3} />
                                            </button>
                                        </div>
                                    </td>

                                    <td className="p-4 align-middle">
                                        <div className="flex items-center gap-3">
                                            <span
                                                className={`h-2.5 w-2.5 rounded-full shadow-sm ${getStatusColor(index, statusList.length)}`}
                                            />
                                            <span className="font-bold text-gray-900">{status.nome}</span>
                                        </div>
                                    </td>

                                    <td className="p-4 border-l border-gray-50 align-middle">
                                        <span className="text-gray-500 italic">{status.statusExterno?.nome}</span>
                                    </td>

                                    <td className="p-4 text-center align-middle">
                                        <button
                                            onClick={() => handleDelete(status.id)}
                                            className="p-2 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100 focus:opacity-100"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}

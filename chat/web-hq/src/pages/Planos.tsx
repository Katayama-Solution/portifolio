import axios from 'axios'
import { AlertTriangle, Edit2, Loader2, Package, Plus, Search, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Modal } from '../components/Modal'
import { api } from '../lib/api'

interface Plano {
    id: number
    nome: string
    maxUsuarios: number
    valor: number
    isActive: boolean
}

export function Planos() {
    const [planos, setPlanos] = useState<Plano[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')

    // Modal de Criação
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
    const [isCreating, setIsCreating] = useState(false)
    const [newNome, setNewNome] = useState('')
    const [newMaxUsuarios, setNewMaxUsuarios] = useState('')
    const [newValor, setNewValor] = useState('')

    // Modal de Edição
    const [isEditModalOpen, setIsEditModalOpen] = useState(false)
    const [isEditing, setIsEditing] = useState(false)
    const [planoToEdit, setPlanoToEdit] = useState<Plano | null>(null)
    const [editNome, setEditNome] = useState('')
    const [editMaxUsuarios, setEditMaxUsuarios] = useState('')
    const [editValor, setEditValor] = useState('')
    const [editIsActive, setEditIsActive] = useState(true)

    // Modal de Exclusão
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
    const [isDeleting, setIsDeleting] = useState(false)
    const [planoToDelete, setPlanoToDelete] = useState<Plano | null>(null)

    useEffect(() => {
        async function fetchPlanos() {
            try {
                const response = await api.get('/planos')
                setPlanos(response.data)
            } catch (error) {
                toast.error('Não foi possível carregar os planos.')
                console.error(error)
            } finally {
                setIsLoading(false)
            }
        }
        fetchPlanos()
    }, [])

    const filteredPlanos = planos.filter((plano) => plano.nome.toLowerCase().includes(searchTerm.toLowerCase()))

    async function handleCreatePlano(e: React.FormEvent) {
        e.preventDefault()
        setIsCreating(true)
        try {
            const response = await api.post('/planos', {
                nome: newNome,
                maxUsuarios: Number(newMaxUsuarios),
                valor: Number(newValor),
            })
            setPlanos((state) => [...state, response.data])
            setNewNome('')
            setNewMaxUsuarios('')
            setNewValor('')
            setIsCreateModalOpen(false)
            toast.success('Planoo criado com sucesso!')
        } catch (error) {
            if (axios.isAxiosError(error)) {
                toast.error(error.response?.data?.error || 'Erro ao criar planoo.')
            } else {
                toast.error('Ocorreu um erro inesperado.')
            }
        } finally {
            setIsCreating(false)
        }
    }

    function openEditModal(plano: Plano) {
        setPlanoToEdit(plano)
        setEditNome(plano.nome)
        setEditMaxUsuarios(String(plano.maxUsuarios))
        setEditValor(String(plano.valor))
        setEditIsActive(plano.isActive)
        setIsEditModalOpen(true)
    }

    async function handleEditPlano(e: React.FormEvent) {
        e.preventDefault()
        if (!planoToEdit) return
        setIsEditing(true)
        try {
            const response = await api.put(`/planos/${planoToEdit.id}`, {
                nome: editNome,
                maxUsuarios: Number(editMaxUsuarios),
                valor: Number(editValor),
                isActive: editIsActive,
            })
            setPlanos((state) => state.map((p) => (p.id === planoToEdit.id ? response.data : p)))
            toast.success('Planoo atualizado com sucesso!')
            setIsEditModalOpen(false)
            setPlanoToEdit(null)
        } catch (error) {
            if (axios.isAxiosError(error)) {
                toast.error(error.response?.data?.error || 'Erro ao atualizar planoo.')
            } else {
                toast.error('Ocorreu um erro inesperado.')
            }
        } finally {
            setIsEditing(false)
        }
    }

    function confirmDelete(plano: Plano) {
        setPlanoToDelete(plano)
        setIsDeleteModalOpen(true)
    }

    async function executeDelete() {
        if (!planoToDelete) return
        setIsDeleting(true)
        try {
            await api.delete(`/planos/${planoToDelete.id}`)
            setPlanos((state) => state.map((p) => (p.id === planoToDelete.id ? { ...p, isActive: false } : p)))
            toast.success('Planoo inativado com sucesso!')
            setIsDeleteModalOpen(false)
            setPlanoToDelete(null)
        } catch (error) {
            if (axios.isAxiosError(error)) {
                toast.error(error.response?.data?.error || 'Erro ao inativar planoo.')
            } else {
                toast.error('Ocorreu um erro inesperado.')
            }
        } finally {
            setIsDeleting(false)
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
                        Planos de Assinatura
                    </h2>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Faça a gestão dos pacotes e limites oferecidos aos clientes.
                    </p>
                </div>

                <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-500"
                >
                    <Plus className="h-5 w-5" />
                    Novo Planoo
                </button>
            </div>

            <div className="relative flex w-full max-w-sm items-center">
                <Search className="absolute left-3 h-5 w-5 text-gray-400" />
                <input
                    type="text"
                    placeholder="Procurar planoo..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full rounded-lg border border-gray-300 bg-white py-2 pl-10 pr-4 text-sm outline-none transition-all focus:border-blue-500 focus:ring-1 focus:ring-blue-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white dark:focus:border-blue-500"
                />
            </div>

            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-150 text-left text-sm text-gray-600 dark:text-gray-300">
                        <thead className="border-b border-gray-200 bg-gray-50 text-gray-900 dark:border-gray-800 dark:bg-gray-950/50 dark:text-gray-200">
                            <tr>
                                <th className="px-6 py-4 font-medium">Planoo</th>
                                <th className="px-6 py-4 font-medium">Limite de Utilizadores</th>
                                <th className="px-6 py-4 font-medium">Preço (Mês)</th>
                                <th className="px-6 py-4 font-medium">Estado</th>
                                <th className="px-6 py-4 text-right font-medium">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center">
                                        <Loader2 className="mx-auto h-8 w-8 animate-spin text-blue-600" />
                                    </td>
                                </tr>
                            ) : filteredPlanos.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                                        Nenhum planoo encontrado.
                                    </td>
                                </tr>
                            ) : (
                                filteredPlanos.map((plano) => (
                                    <tr
                                        key={plano.id}
                                        className={`transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/50 ${!plano.isActive ? 'opacity-60' : ''}`}
                                    >
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400">
                                                    <Package className="h-5 w-5" />
                                                </div>
                                                <div className="font-semibold text-gray-900 dark:text-white">
                                                    {plano.nome}
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">Até {plano.maxUsuarios} utilizadores</td>
                                        <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                                            R$ {plano.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span
                                                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                                    plano.isActive
                                                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400'
                                                        : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                                                }`}
                                            >
                                                {plano.isActive ? 'Ativo' : 'Inativo'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => openEditModal(plano)}
                                                    className="rounded-md p-2 text-gray-400 transition-colors hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-900/50 dark:hover:text-blue-400"
                                                >
                                                    <Edit2 className="h-4 w-4" />
                                                </button>
                                                {plano.isActive && (
                                                    <button
                                                        onClick={() => confirmDelete(plano)}
                                                        className="rounded-md p-2 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/50 dark:hover:text-red-400"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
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
            <Modal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} title="Adicionar Novo Planoo">
                <form onSubmit={handleCreatePlano} className="space-y-4">
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Nome do Planoo (Ex: Pro, Starter)
                        </label>
                        <input
                            type="text"
                            required
                            value={newNome}
                            onChange={(e) => setNewNome(e.target.value)}
                            className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Máx. Utilizadores
                            </label>
                            <input
                                type="number"
                                required
                                min="1"
                                value={newMaxUsuarios}
                                onChange={(e) => setNewMaxUsuarios(e.target.value)}
                                className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Preço (R$)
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
                            {isCreating ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Salvar
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Modal de Edição */}
            <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Editar Planoo">
                <form onSubmit={handleEditPlano} className="space-y-4">
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Nome do Planoo
                        </label>
                        <input
                            type="text"
                            required
                            value={editNome}
                            onChange={(e) => setEditNome(e.target.value)}
                            className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Máx. Utilizadores
                            </label>
                            <input
                                type="number"
                                required
                                min="1"
                                value={editMaxUsuarios}
                                onChange={(e) => setEditMaxUsuarios(e.target.value)}
                                className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Preço (R$)
                            </label>
                            <input
                                type="number"
                                required
                                step="0.01"
                                min="0"
                                value={editValor}
                                onChange={(e) => setEditValor(e.target.value)}
                                className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Estado
                        </label>
                        <select
                            value={editIsActive ? 'true' : 'false'}
                            onChange={(e) => setEditIsActive(e.target.value === 'true')}
                            className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                        >
                            <option value="true">Ativo</option>
                            <option value="false">Inativo</option>
                        </select>
                    </div>
                    <div className="mt-6 flex gap-3">
                        <button
                            type="button"
                            onClick={() => setIsEditModalOpen(false)}
                            className="w-full rounded-lg border border-gray-300 bg-white py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={isEditing}
                            className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-70"
                        >
                            {isEditing ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Atualizar
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Modal de Exclusão */}
            <Modal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} title="Inativar Planoo">
                <div className="space-y-4">
                    <div className="flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-900/50 dark:bg-red-900/20">
                        <AlertTriangle className="h-6 w-6 shrink-0 text-red-600 dark:text-red-500" />
                        <p className="text-sm text-red-800 dark:text-red-300">
                            Tem a certeza que deseja inativar o planoo <strong>{planoToDelete?.nome}</strong>? Ele
                            deixará de estar disponível para novas assinaturas.
                        </p>
                    </div>
                    <div className="mt-6 flex gap-3">
                        <button
                            type="button"
                            onClick={() => setIsDeleteModalOpen(false)}
                            className="w-full rounded-lg border border-gray-300 bg-white py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
                        >
                            Cancelar
                        </button>
                        <button
                            onClick={executeDelete}
                            disabled={isDeleting}
                            className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-600 py-2.5 text-sm font-semibold text-white hover:bg-red-500 disabled:opacity-70"
                        >
                            {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Sim, Inativar
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    )
}

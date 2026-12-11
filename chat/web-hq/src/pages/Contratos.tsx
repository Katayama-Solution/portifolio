import axios from 'axios'
import { AlertTriangle, Edit2, FileText, Loader2, Plus, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Modal } from '../components/Modal'
import { api } from '../lib/api'

interface Contrato {
    id: string
    titulo: string
    conteudo: string
    versao: string
    isActive: boolean
    criadoEm: string
    criadoPor: string
    atualizadoEm: string
    atualizadoPor: string
    deletadoEm: string
    deletadoPor: string
}

export function Contratos() {
    const [contratos, setContratos] = useState<Contrato[]>([])
    const [isLoading, setIsLoading] = useState(true)

    // Modal de Criação
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
    const [isCreating, setIsCreating] = useState(false)
    const [newTitulo, setNewTitulo] = useState('')
    const [newConteudo, setNewConteudo] = useState('')
    const [newVersao, setNewVersao] = useState('1.0')

    // Modal de Edição
    const [isEditModalOpen, setIsEditModalOpen] = useState(false)
    const [isEditing, setIsEditing] = useState(false)
    const [contratoToEdit, setContratoToEdit] = useState<Contrato | null>(null)
    const [editTitulo, setEditTitulo] = useState('')
    const [editConteudo, setEditConteudo] = useState('')
    const [editVersao, setEditVersao] = useState('')
    const [editIsActive, setEditIsActive] = useState(true)

    // Modal de Exclusão
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
    const [isDeleting, setIsDeleting] = useState(false)
    const [contratoToDelete, setContratoToDelete] = useState<Contrato | null>(null)

    useEffect(() => {
        async function fetchContratos() {
            try {
                const response = await api.get('/contratos')
                setContratos(response.data)
            } catch (error) {
                toast.error('Não foi possível carregar os contratos.')
                console.error(error)
            } finally {
                setIsLoading(false)
            }
        }
        fetchContratos()
    }, [])

    async function handleCreateContrato(e: React.FormEvent) {
        e.preventDefault()
        setIsCreating(true)
        try {
            const response = await api.post('/contratos', {
                title: newTitulo,
                content: newConteudo,
                version: newVersao,
            })
            setContratos((state) => [response.data, ...state])
            setNewTitulo('')
            setNewConteudo('')
            setNewVersao('1.0')
            setIsCreateModalOpen(false)
            toast.success('Modelo de contrato criado com sucesso!')
        } catch (error) {
            if (axios.isAxiosError(error)) {
                toast.error(error.response?.data?.error || 'Erro ao criar contrato.')
            } else {
                toast.error('Ocorreu um erro inesperado.')
            }
        } finally {
            setIsCreating(false)
        }
    }

    function openEditModal(contrato: Contrato) {
        setContratoToEdit(contrato)
        setEditTitulo(contrato.titulo)
        setEditConteudo(contrato.conteudo)
        setEditVersao(contrato.versao)
        setEditIsActive(contrato.isActive)
        setIsEditModalOpen(true)
    }

    async function handleEditContrato(e: React.FormEvent) {
        e.preventDefault()
        if (!contratoToEdit) return
        setIsEditing(true)
        try {
            const response = await api.put(`/contratos/${contratoToEdit.id}`, {
                titulo: editTitulo,
                conteudo: editConteudo,
                versao: editVersao,
                isActive: editIsActive,
            })
            setContratos((state) => state.map((c) => (c.id === contratoToEdit.id ? response.data : c)))
            toast.success('Contrato atualizado com sucesso!')
            setIsEditModalOpen(false)
            setContratoToEdit(null)
        } catch (error) {
            if (axios.isAxiosError(error)) {
                toast.error(error.response?.data?.error || 'Erro ao atualizar contrato.')
            } else {
                toast.error('Ocorreu um erro inesperado.')
            }
        } finally {
            setIsEditing(false)
        }
    }

    function confirmDelete(contrato: Contrato) {
        setContratoToDelete(contrato)
        setIsDeleteModalOpen(true)
    }

    async function executeDelete() {
        if (!contratoToDelete) return
        setIsDeleting(true)
        try {
            await api.delete(`/contratos/${contratoToDelete.id}`)
            setContratos((state) => state.map((c) => (c.id === contratoToDelete.id ? { ...c, isActive: false } : c)))
            toast.success('Contrato inativado com sucesso!')
            setIsDeleteModalOpen(false)
            setContratoToDelete(null)
        } catch (error) {
            if (axios.isAxiosError(error)) {
                toast.error(error.response?.data?.error || 'Erro ao inativar contrato.')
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
                        Modelos de Contrato
                    </h2>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Gira os termos de uso e contratos que os clientes devem aceitar.
                    </p>
                </div>

                <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-500"
                >
                    <Plus className="h-5 w-5" />
                    Novo Contrato
                </button>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {isLoading ? (
                    <div className="col-span-full py-12 text-center">
                        <Loader2 className="mx-auto h-8 w-8 animate-spin text-blue-600" />
                    </div>
                ) : contratos.length === 0 ? (
                    <div className="col-span-full py-12 text-center text-gray-500 dark:text-gray-400">
                        Nenhum modelo de contrato registado.
                    </div>
                ) : (
                    contratos.map((contrato) => (
                        <div
                            key={contrato.id}
                            className={`flex flex-col justify-between rounded-xl border border-gray-200 bg-white p-6 shadow-sm transition-all dark:border-gray-800 dark:bg-gray-900 ${
                                !contrato.isActive ? 'opacity-60' : 'hover:shadow-md'
                            }`}
                        >
                            <div>
                                <div className="mb-4 flex items-start justify-between">
                                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400">
                                        <FileText className="h-5 w-5" />
                                    </div>
                                    <span
                                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                                            contrato.isActive
                                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400'
                                                : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                                        }`}
                                    >
                                        {contrato.isActive ? 'Em Vigor' : 'Inativo'}
                                    </span>
                                </div>
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                    {contrato.titulo}
                                </h3>
                                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                    Versão: {contrato.versao}
                                </p>
                                <p className="mt-4 line-clamp-3 text-sm text-gray-600 dark:text-gray-300">
                                    {contrato.conteudo}
                                </p>
                            </div>
                            <div className="mt-6 flex items-center justify-end gap-2 border-t border-gray-100 pt-4 dark:border-gray-800">
                                <button
                                    onClick={() => openEditModal(contrato)}
                                    className="rounded-md p-2 text-gray-400 transition-colors hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-900/50 dark:hover:text-blue-400"
                                >
                                    <Edit2 className="h-4 w-4" />
                                </button>
                                {contrato.isActive && (
                                    <button
                                        onClick={() => confirmDelete(contrato)}
                                        className="rounded-md p-2 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/50 dark:hover:text-red-400"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Modal de Criação */}
            <Modal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                title="Novo Modelo de Contrato"
            >
                <form onSubmit={handleCreateContrato} className="space-y-4">
                    <div className="grid grid-cols-3 gap-4">
                        <div className="col-span-2">
                            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Título do Documento
                            </label>
                            <input
                                type="text"
                                required
                                placeholder="Ex: Termos de Uso 2026"
                                value={newTitulo}
                                onChange={(e) => setNewTitulo(e.target.value)}
                                className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Versão
                            </label>
                            <input
                                type="text"
                                required
                                value={newVersao}
                                onChange={(e) => setNewVersao(e.target.value)}
                                className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Corpo do Contrato
                        </label>
                        <textarea
                            required
                            rows={8}
                            value={newConteudo}
                            onChange={(e) => setNewConteudo(e.target.value)}
                            className="w-full resize-none rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                            placeholder="Insira o texto jurídico aqui..."
                        ></textarea>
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
                            {isCreating ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Guardar Documento
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Modal de Edição omitido para manter a brevidade, mas segue a mesma estrutura do Criar (usando os states de Edit) */}
            <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Editar Contrato">
                <form onSubmit={handleEditContrato} className="space-y-4">
                    <div className="grid grid-cols-3 gap-4">
                        <div className="col-span-2">
                            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Título do Documento
                            </label>
                            <input
                                type="text"
                                required
                                value={editTitulo}
                                onChange={(e) => setEditTitulo(e.target.value)}
                                className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Versão
                            </label>
                            <input
                                type="text"
                                required
                                value={editVersao}
                                onChange={(e) => setEditVersao(e.target.value)}
                                className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                            />
                        </div>
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Corpo do Contrato
                        </label>
                        <textarea
                            required
                            rows={8}
                            value={editConteudo}
                            onChange={(e) => setEditConteudo(e.target.value)}
                            className="w-full resize-none rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                        ></textarea>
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
                            <option value="true">Em Vigor</option>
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
                            {isEditing ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Guardar Alterações
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Modal de Exclusão */}
            <Modal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} title="Inativar Contrato">
                <div className="space-y-4">
                    <div className="flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-900/50 dark:bg-red-900/20">
                        <AlertTriangle className="h-6 w-6 shrink-0 text-red-600 dark:text-red-500" />
                        <p className="text-sm text-red-800 dark:text-red-300">
                            Tem a certeza que deseja inativar <strong>{contratoToDelete?.titulo}</strong>? Novos
                            clientes não verão este documento.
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

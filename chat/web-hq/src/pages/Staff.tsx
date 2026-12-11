import axios from 'axios'
import { AlertTriangle, Edit2, Loader2, Mail, Plus, Search, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Modal } from '../components/Modal'
import { api } from '../lib/api'

interface Staff {
    id: string
    nome: string
    email: string
    role: string
    isActive: boolean
}

export function Staff() {
    const [admins, setAdmins] = useState<Staff[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')

    // Estados do Modal de Criação (Sem senha)
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
    const [isCreating, setIsCreating] = useState(false)
    const [newNome, setNewNome] = useState('')
    const [newEmail, setNewEmail] = useState('')
    const [newRole, setNewRole] = useState('SUPPORT')

    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
    const [isDeleting, setIsDeleting] = useState(false)
    const [adminToDelete, setAdminToDelete] = useState<Staff | null>(null)

    const [isEditModalOpen, setIsEditModalOpen] = useState(false)
    const [isEditing, setIsEditing] = useState(false)
    const [adminToEdit, setAdminToEdit] = useState<Staff | null>(null)
    const [editNome, setEditNome] = useState('')
    const [editEmail, setEditEmail] = useState('')
    const [editRole, setEditRole] = useState('SUPPORT')
    const [editIsActive, setEditIsActive] = useState(true)

    useEffect(() => {
        async function fetchAdmins() {
            try {
                const response = await api.get('/staff')
                setAdmins(response.data)
            } catch (error) {
                toast.error('Não foi possível carregar a equipa.')
                console.error(error)
            } finally {
                setIsLoading(false)
            }
        }
        fetchAdmins()
    }, [])

    const filteredAdmins = admins.filter(
        (admin) =>
            admin.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
            admin.email.toLowerCase().includes(searchTerm.toLowerCase()),
    )

    async function handleCreateAdmin(e: React.FormEvent) {
        e.preventDefault()
        setIsCreating(true)
        try {
            const response = await api.post('/staff', {
                nome: newNome,
                email: newEmail,
                role: newRole,
            })
            setAdmins((state) => [response.data, ...state])
            setNewNome('')
            setNewEmail('')
            setNewRole('SUPPORT')
            setIsCreateModalOpen(false)
            toast.success('Membro criado e e-mail de convite enviado!')
        } catch (error) {
            if (axios.isAxiosError(error)) {
                toast.error(error.response?.data?.error || 'Erro ao criar membro.')
            } else {
                toast.error('Ocorreu um erro inesperado.')
            }
        } finally {
            setIsCreating(false)
        }
    }

    // Reenviar E-mail
    async function handleResendEmail(id: string) {
        const loadingToast = toast.loading('A enviar e-mail de recuperação...')

        try {
            await api.post(`/staff/${id}/reenviar-email`)
            toast.dismiss(loadingToast)
            toast.success('E-mail de recuperação enviado com sucesso!')
        } catch (error) {
            toast.dismiss(loadingToast)

            if (axios.isAxiosError(error)) {
                toast.error(error.response?.data?.error || 'Erro ao enviar o e-mail.')
            } else {
                toast.error('Ocorreu um erro inesperado ao tentar enviar o e-mail.')
            }
        }
    }

    function confirmDelete(admin: Staff) {
        setAdminToDelete(admin)
        setIsDeleteModalOpen(true)
    }

    async function executeDelete() {
        if (!adminToDelete) return
        setIsDeleting(true)
        try {
            await api.delete(`/staff/${adminToDelete.id}`)
            setAdmins((state) => state.filter((a) => a.id !== adminToDelete.id))
            toast.success('Membro removido com sucesso!')
            setIsDeleteModalOpen(false)
            setAdminToDelete(null)
        } catch {
            toast.error('Erro ao remover membro.')
        } finally {
            setIsDeleting(false)
        }
    }

    function openEditModal(admin: Staff) {
        setAdminToEdit(admin)
        setEditNome(admin.nome)
        setEditEmail(admin.email)
        setEditRole(admin.role)
        setEditIsActive(admin.isActive)
        setIsEditModalOpen(true)
    }

    async function handleEditAdmin(e: React.FormEvent) {
        e.preventDefault()
        if (!adminToEdit) return
        setIsEditing(true)
        try {
            const response = await api.put(`/staff/${adminToEdit.id}`, {
                nome: editNome,
                email: editEmail,
                role: editRole,
                isActive: editIsActive,
            })
            setAdmins((state) => state.map((a) => (a.id === adminToEdit.id ? response.data : a)))
            toast.success('Dados atualizados com sucesso!')
            setIsEditModalOpen(false)
            setAdminToEdit(null)
        } catch {
            toast.error('Erro ao atualizar membro.')
        } finally {
            setIsEditing(false)
        }
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">Staff</h2>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Faça a gestão da equipe interna.</p>
                </div>
                <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-500"
                >
                    <Plus className="h-5 w-5" />
                    Novo Membro
                </button>
            </div>

            <div className="relative flex w-full max-w-sm items-center">
                <Search className="absolute left-3 h-5 w-5 text-gray-400" />
                <input
                    type="text"
                    placeholder="Procurar por nome ou e-mail..."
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
                                <th className="px-6 py-4 font-medium">Nome</th>
                                <th className="px-6 py-4 font-medium">Cargo</th>
                                <th className="px-6 py-4 font-medium">Estado</th>
                                <th className="px-6 py-4 text-right font-medium">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={4} className="px-6 py-12 text-center">
                                        <Loader2 className="mx-auto h-8 w-8 animate-spin text-blue-600" />
                                    </td>
                                </tr>
                            ) : filteredAdmins.length === 0 ? (
                                <tr>
                                    <td colSpan={4} className="px-6 py-12 text-center text-gray-500 dark:text-gray-400">
                                        Nenhum membro encontrado.
                                    </td>
                                </tr>
                            ) : (
                                filteredAdmins.map((admin) => (
                                    <tr
                                        key={admin.id}
                                        className="transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/50"
                                    >
                                        <td className="px-6 py-4">
                                            <div className="font-medium text-gray-900 dark:text-white">
                                                {admin.nome}
                                            </div>
                                            <div className="text-gray-500 dark:text-gray-400">{admin.email}</div>
                                        </td>
                                        <td className="px-6 py-4 capitalize">{admin.role.toLowerCase()}</td>
                                        <td className="px-6 py-4">
                                            <span
                                                className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${admin.isActive ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400' : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'}`}
                                            >
                                                {admin.isActive ? 'Ativo' : 'Inativo'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                {/* Novo Botão: Enviar E-mail de Recuperação */}
                                                <button
                                                    onClick={() => handleResendEmail(admin.id)}
                                                    className="rounded-md p-2 text-gray-400 transition-colors hover:bg-emerald-50 hover:text-emerald-600 dark:hover:bg-emerald-900/50 dark:hover:text-emerald-400"
                                                    title="Reenviar E-mail de Senha"
                                                >
                                                    <Mail className="h-4 w-4" />
                                                </button>
                                                <button
                                                    onClick={() => openEditModal(admin)}
                                                    className="rounded-md p-2 text-gray-400 transition-colors hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-900/50 dark:hover:text-blue-400"
                                                    title="Editar Membro"
                                                >
                                                    <Edit2 className="h-4 w-4" />
                                                </button>
                                                <button
                                                    onClick={() => confirmDelete(admin)}
                                                    className="rounded-md p-2 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/50 dark:hover:text-red-400"
                                                    title="Remover"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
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
            <Modal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} title="Adicionar Membro">
                <form onSubmit={handleCreateAdmin} className="space-y-4">
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Nome</label>
                        <input
                            type="text"
                            required
                            value={newNome}
                            onChange={(e) => setNewNome(e.target.value)}
                            className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                            E-mail
                        </label>
                        <input
                            type="email"
                            required
                            value={newEmail}
                            onChange={(e) => setNewEmail(e.target.value)}
                            className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Cargo</label>
                        <select
                            value={newRole}
                            onChange={(e) => setNewRole(e.target.value)}
                            className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                        >
                            <option value="SUPPORT">Suporte</option>
                            <option value="BILLING">Faturamento</option>
                            <option value="OWNER">Dono / CEO</option>
                        </select>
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
                            {isCreating ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Enviar Convite
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Modal de Edição omitido (é igual ao seu original) */}
            <Modal isOpen={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} title="Editar Membro">
                <form onSubmit={handleEditAdmin} className="space-y-4">
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Nome</label>
                        <input
                            type="text"
                            required
                            value={editNome}
                            onChange={(e) => setEditNome(e.target.value)}
                            className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                            E-mail
                        </label>
                        <input
                            type="email"
                            required
                            value={editEmail}
                            onChange={(e) => setEditEmail(e.target.value)}
                            className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Cargo
                            </label>
                            <select
                                value={editRole}
                                onChange={(e) => setEditRole(e.target.value)}
                                className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                            >
                                <option value="SUPPORT">Suporte</option>
                                <option value="BILLING">Faturamento</option>
                                <option value="OWNER">Dono / CEO</option>
                            </select>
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
                            {isEditing ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Salvar Alterações
                        </button>
                    </div>
                </form>
            </Modal>

            <Modal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} title="Remover Membro">
                <div className="space-y-4">
                    <div className="flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-900/50 dark:bg-red-900/20">
                        <AlertTriangle className="h-6 w-6 shrink-0 text-red-600 dark:text-red-500" />
                        <p className="text-sm text-red-800 dark:text-red-300">
                            Tem a certeza que deseja remover <strong>{adminToDelete?.nome}</strong>? Esta ação bloqueará
                            o acesso desta conta imediatamente.
                        </p>
                    </div>
                    <div className="mt-6 flex gap-3">
                        <button
                            type="button"
                            onClick={() => setIsDeleteModalOpen(false)}
                            disabled={isDeleting}
                            className="w-full rounded-lg border border-gray-300 bg-white py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300"
                        >
                            Cancelar
                        </button>
                        <button
                            onClick={executeDelete}
                            disabled={isDeleting}
                            className="flex w-full items-center justify-center gap-2 rounded-lg bg-red-600 py-2.5 text-sm font-semibold text-white hover:bg-red-500 disabled:opacity-70"
                        >
                            {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : null} Sim, Remover
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    )
}

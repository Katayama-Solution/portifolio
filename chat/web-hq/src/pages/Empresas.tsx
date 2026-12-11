// src/pages/Empresas.tsx
import {
    AlertTriangle,
    Building2,
    ChevronLeft,
    ChevronRight,
    Edit2,
    Loader2,
    Plus,
    Search,
    SearchCode,
    Trash2,
    User,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'

// Arquitetura e Tipos
import { Modal } from '../components/Modal'
import { FormInput } from '../components/ui/FormInput'
import { API_ENDPOINTS, LISTA_UFS } from '../constants/app'
import { api } from '../lib/api'
import { cepService } from '../services/cepService'
import { cnpjService } from '../services/cnpjService'
import type { Empresa, EmpresaFormData, Plano } from '../types/empresa'
import type { PaginatedResponse } from '../types/pagination'
import { masks } from '../utils/masks'

// Estado Inicial
const initialFormData: EmpresaFormData = {
    razaoSocial: '',
    nomeFantasia: '',
    slug: '',
    logoUrl: '',
    cnpj: '',
    inscricaoEstadual: '',
    inscricaoMunicipal: '',
    cnae: '',
    regimeTributario: '',
    telefoneContato: '',
    emailContato: '',
    siteEmpresa: '',
    endereco: '',
    numeroEndereco: '',
    complementoEndereco: '',
    bairro: '',
    cidade: '',
    estado: '',
    cep: '',
    pais: 'BR',
    nomeResponsavel: '',
    emailResponsavel: '',
    cpfResponsavel: '',
    roleResponsavel: '',
    nomeFinanceiro: '',
    emailFinanceiro: '',
    planoId: '',
    timezone: 'America/Sao_Paulo',
    isActive: true,
}

const ITEMS_PER_PAGE = 10

export function Empresas() {
    const [empresas, setEmpresas] = useState<Empresa[]>([])
    const [planos, setPlanos] = useState<Plano[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')

    const [currentPage, setCurrentPage] = useState(1)
    const [totalPages, setTotalPages] = useState(1)
    const [totalItems, setTotalItems] = useState(0)

    const [isModalOpen, setIsModalOpen] = useState(false)
    const [isSaving, setIsSaving] = useState(false)
    const [empresaToEdit, setEmpresaToEdit] = useState<Empresa | null>(null)
    const [formData, setFormData] = useState<EmpresaFormData>(initialFormData)

    const [isSearchingCnpj, setIsSearchingCnpj] = useState(false)
    const [isSearchingCep, setIsSearchingCep] = useState(false)

    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
    const [isDeleting, setIsDeleting] = useState(false)
    const [empresaToDelete, setEmpresaToDelete] = useState<Empresa | null>(null)

    const fetchData = useCallback(async () => {
        setIsLoading(true)
        try {
            const [empRes, plaRes] = await Promise.all([
                api.get<PaginatedResponse<Empresa>>(API_ENDPOINTS.EMPRESAS, {
                    params: { page: currentPage, limit: ITEMS_PER_PAGE, search: searchTerm },
                }),
                api.get(API_ENDPOINTS.PLANOS),
            ])
            setEmpresas(empRes.data.data)
            setTotalPages(empRes.data.meta.totalPages)
            setTotalItems(empRes.data.meta.totalItems)
            setPlanos(plaRes.data)
        } catch {
            toast.error('Erro ao sincronizar dados com o servidor.')
        } finally {
            setIsLoading(false)
        }
    }, [currentPage, searchTerm])

    useEffect(() => {
        fetchData()
    }, [fetchData])

    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target
        let maskedValue = value

        if (name === 'cnpj') maskedValue = masks.cnpj(value)
        if (name === 'cep') maskedValue = masks.cep(value)

        setFormData((prev) => {
            const newData = { ...prev, [name]: maskedValue }
            if (name === 'razaoSocial' && !empresaToEdit) newData.slug = masks.slug(value)
            return newData
        })
    }

    async function handleSearchCep() {
        const cleanCep = masks.numbersOnly(formData.cep)
        if (cleanCep.length !== 8) return toast.error('CEP inválido.')
        setIsSearchingCep(true)
        try {
            const data = await cepService.fetchAddress(cleanCep)
            setFormData((prev) => ({
                ...prev,
                endereco: data.street,
                bairro: data.neighborhood,
                cidade: data.city,
                estado: data.state,
            }))
            toast.success('Endereço importado com sucesso!')
        } catch {
            toast.error('CEP não encontrado.')
        } finally {
            setIsSearchingCep(false)
        }
    }

    async function handleSearchCnpj() {
        const cleanCnpj = masks.numbersOnly(formData.cnpj)
        if (cleanCnpj.length !== 14) return toast.error('CNPJ inválido.')
        setIsSearchingCnpj(true)
        try {
            const data = await cnpjService.fetchCnpj(cleanCnpj)
            const nomeBase = data.nomeFantasia || data.razaoSocial || ''
            const slugGerado = masks.slug(`${nomeBase}-${cleanCnpj}`)

            setFormData((prev) => ({
                ...prev,
                ...data,
                slug: empresaToEdit ? prev.slug : slugGerado,
            }))
            toast.success('Dados importados com sucesso!')
        } catch {
            toast.error('Erro ao consultar Receita Federal.')
        } finally {
            setIsSearchingCnpj(false)
        }
    }

    async function handleSaveEmpresa(e: React.FormEvent) {
        e.preventDefault()
        setIsSaving(true)
        try {
            const payload = {
                ...formData,
                planoId: Number(formData.planoId),
            }

            if (empresaToEdit) {
                const res = await api.put(`${API_ENDPOINTS.EMPRESAS}/${empresaToEdit.id}`, payload)
                setEmpresas((prev) => prev.map((t) => (t.id === empresaToEdit.id ? res.data : t)))
                toast.success('Empresa atualizada com sucesso!')
            } else {
                await api.post(API_ENDPOINTS.EMPRESAS, payload)
                fetchData()
                toast.success('Empresa cadastrada e convite enviado!')
            }
            setIsModalOpen(false)
        } catch (err: unknown) {
            const error = err as { response?: { data?: { error?: string } } }
            toast.error(error.response?.data?.error || 'Erro ao processar solicitação.')
        } finally {
            setIsSaving(false)
        }
    }

    function openModal(empresa: Empresa | null = null) {
        setEmpresaToEdit(empresa)

        if (empresa) {
            const mutableData: Record<string, unknown> = { ...initialFormData }

            Object.keys(initialFormData).forEach((key) => {
                const campo = key as keyof EmpresaFormData
                const valorDoBanco = empresa[campo as keyof Empresa]

                if (campo === 'planoId') {
                    mutableData[campo] = String(valorDoBanco || '')
                } else if (valorDoBanco !== null && valorDoBanco !== undefined) {
                    mutableData[campo] = valorDoBanco
                }
            })

            setFormData(mutableData as unknown as EmpresaFormData)
        } else {
            setFormData({ ...initialFormData, planoId: String(planos[0]?.id || '') })
        }

        setIsModalOpen(true)
    }

    async function executeDelete() {
        if (!empresaToDelete) return
        setIsDeleting(true)
        try {
            await api.delete(`${API_ENDPOINTS.EMPRESAS}/${empresaToDelete.id}`)
            fetchData()
            setIsDeleteModalOpen(false)
            toast.success('Empresa inativada.')
        } catch {
            toast.error('Erro ao remover registro.')
        } finally {
            setIsDeleting(false)
        }
    }

    return (
        <div className="space-y-6 pb-12">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-2xl font-bold dark:text-white text-gray-900">Empresas</h2>
                    <p className="text-sm text-gray-500">Gestão global de clientes e licenciamento.</p>
                </div>
                <button
                    onClick={() => openModal()}
                    className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2.5 rounded-lg font-semibold hover:bg-blue-700 transition-all"
                >
                    <Plus size={20} /> Novo Cliente
                </button>
            </div>

            <div className="relative max-w-sm">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                <input
                    type="text"
                    placeholder="Filtrar por nome ou slug..."
                    className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 dark:bg-gray-900 dark:text-white outline-none focus:ring-2 focus:ring-blue-500/20"
                    onChange={(e) => {
                        setSearchTerm(e.target.value)
                        setCurrentPage(1)
                    }}
                />
            </div>

            <div className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-gray-50 dark:bg-gray-950/50 border-b border-gray-200 dark:border-gray-800">
                            <tr>
                                <th className="px-6 py-4 font-medium">Empresa</th>
                                <th className="px-6 py-4 font-medium">Plano</th>
                                <th className="px-6 py-4 font-medium text-center text-xs uppercase tracking-wider">
                                    Uso
                                </th>
                                <th className="px-6 py-4 font-medium">Estado</th>
                                <th className="px-6 py-4 text-right">Ações</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={5} className="py-12 text-center">
                                        <Loader2 className="animate-spin mx-auto h-8 w-8 text-blue-600" />
                                    </td>
                                </tr>
                            ) : (
                                empresas.map((empresa) => (
                                    <tr
                                        key={empresa.id}
                                        className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                                    >
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-900/20">
                                                    <Building2 size={20} />
                                                </div>
                                                <div>
                                                    <div className="font-semibold dark:text-white">
                                                        {empresa.razaoSocial}
                                                    </div>
                                                    <div className="text-xs text-gray-500">/{empresa.slug}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 dark:text-gray-300">{empresa.plano?.nome}</td>
                                        <td className="px-6 py-4 text-center dark:text-gray-300">
                                            <div className="flex items-center justify-center gap-1 font-medium">
                                                <User size={14} className="text-gray-400" />
                                                {empresa._count?.usuarios || 0}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span
                                                className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${empresa.isActive ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30' : 'bg-red-100 text-red-800 dark:bg-red-900/30'}`}
                                            >
                                                {empresa.isActive ? 'Ativo' : 'Inativo'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => openModal(empresa)}
                                                    className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                                                    title="Editar"
                                                >
                                                    <Edit2 size={18} />
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        setEmpresaToDelete(empresa)
                                                        setIsDeleteModalOpen(true)
                                                    }}
                                                    className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                                                    title="Inativar"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* PAGINAÇÃO UI */}
                <div className="flex items-center justify-between px-6 py-4 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800">
                    <p className="text-sm text-gray-500">
                        Total de <span className="font-medium text-gray-900 dark:text-white">{totalItems}</span>{' '}
                        registros
                    </p>
                    <div className="flex items-center gap-4">
                        <span className="text-xs text-gray-500">
                            Página {currentPage} de {totalPages}
                        </span>
                        <div className="flex gap-2">
                            <button
                                disabled={currentPage === 1 || isLoading}
                                onClick={() => setCurrentPage((prev) => prev - 1)}
                                className="p-2 border rounded-lg hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-white"
                            >
                                <ChevronLeft size={18} />
                            </button>
                            <button
                                disabled={currentPage >= totalPages || isLoading}
                                onClick={() => setCurrentPage((prev) => prev + 1)}
                                className="p-2 border rounded-lg hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:text-white"
                            >
                                <ChevronRight size={18} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* MODAL ÚNICO (CREATE/EDIT) */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={empresaToEdit ? 'Configurações da Empresa' : 'Adicionar Novo Cliente'}
                size="max-w-5xl"
            >
                <form onSubmit={handleSaveEmpresa} className="space-y-6 p-2">
                    {/* BLOCO 1: Identificação */}
                    <div className="rounded-xl border border-gray-200 p-5 dark:border-gray-800">
                        <h4 className="mb-4 text-xs font-bold uppercase tracking-widest text-blue-600">
                            1. Identificação Fiscal
                        </h4>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <div className="relative">
                                <FormInput
                                    label="CNPJ"
                                    name="cnpj"
                                    value={formData.cnpj}
                                    onChange={handleFormChange}
                                    placeholder="00.000.000/0000-00"
                                />
                                <button
                                    type="button"
                                    onClick={handleSearchCnpj}
                                    className="absolute right-2 top-8 cursor-pointer text-blue-600 hover:text-blue-700"
                                >
                                    {isSearchingCnpj ? (
                                        <Loader2 className="animate-spin h-5 w-5" />
                                    ) : (
                                        <SearchCode size={20} />
                                    )}
                                </button>
                            </div>
                            <div className="sm:col-span-2">
                                <FormInput
                                    label="Razão Social"
                                    name="razaoSocial"
                                    value={formData.razaoSocial}
                                    onChange={handleFormChange}
                                    required
                                />
                            </div>
                            <FormInput
                                label="Nome Fantasia"
                                name="nomeFantasia"
                                value={formData.nomeFantasia}
                                onChange={handleFormChange}
                            />
                            <FormInput
                                label="Slug (URL)"
                                name="slug"
                                value={formData.slug}
                                onChange={handleFormChange}
                                required
                                disabled={!!empresaToEdit}
                            />
                            <FormInput
                                label="CNAE"
                                name="cnae"
                                value={formData.cnae}
                                onChange={handleFormChange}
                                placeholder="Apenas números"
                            />
                            <FormInput
                                label="Inscrição Estadual"
                                name="inscricaoEstadual"
                                value={formData.inscricaoEstadual}
                                onChange={handleFormChange}
                            />
                            <FormInput
                                label="Inscrição Municipal"
                                name="inscricaoMunicipal"
                                value={formData.inscricaoMunicipal}
                                onChange={handleFormChange}
                            />
                            <div>
                                <label className="mb-1 block text-sm font-medium dark:text-gray-300">
                                    Regime Tributário
                                </label>
                                <select
                                    name="regimeTributario"
                                    value={formData.regimeTributario}
                                    onChange={handleFormChange}
                                    className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm dark:bg-gray-800 dark:text-white outline-none focus:border-blue-500"
                                >
                                    <option value="">Selecione...</option>
                                    <option value="SIMPLES_NACIONAL">Simples Nacional</option>
                                    <option value="LUCRO_PRESUMIDO">Lucro Presumido</option>
                                    <option value="LUCRO_REAL">Lucro Real</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* BLOCO 2: Contato e Localização */}
                    <div className="rounded-xl border border-gray-200 p-5 dark:border-gray-800">
                        <h4 className="mb-4 text-xs font-bold uppercase tracking-widest text-blue-600">
                            2. Contato e Localização
                        </h4>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                            <div className="sm:col-span-2">
                                <FormInput
                                    label="Telefone/WhatsApp"
                                    name="telefoneContato"
                                    value={formData.telefoneContato}
                                    onChange={handleFormChange}
                                />
                            </div>
                            <div className="sm:col-span-2">
                                <FormInput
                                    label="E-mail Comercial"
                                    name="emailContato"
                                    value={formData.emailContato}
                                    onChange={handleFormChange}
                                    type="email"
                                />
                            </div>
                            <div className="relative sm:col-span-1">
                                <FormInput
                                    label="CEP"
                                    name="cep"
                                    value={formData.cep}
                                    onChange={handleFormChange}
                                    placeholder="00000-000"
                                />
                                <button
                                    type="button"
                                    onClick={handleSearchCep}
                                    className="absolute right-2 top-8 cursor-pointer text-blue-600 hover:text-blue-700"
                                    title="Buscar CEP"
                                >
                                    {isSearchingCep ? (
                                        <Loader2 className="animate-spin h-5 w-5" />
                                    ) : (
                                        <SearchCode size={20} />
                                    )}
                                </button>
                            </div>
                            <div className="sm:col-span-2">
                                <FormInput
                                    label="Logradouro"
                                    name="endereco"
                                    value={formData.endereco}
                                    onChange={handleFormChange}
                                />
                            </div>
                            <FormInput
                                label="Número"
                                name="numeroEndereco"
                                value={formData.numeroEndereco}
                                onChange={handleFormChange}
                            />
                            <FormInput
                                label="Complemento"
                                name="complementoEndereco"
                                value={formData.complementoEndereco}
                                onChange={handleFormChange}
                            />
                            <FormInput
                                label="Bairro"
                                name="bairro"
                                value={formData.bairro}
                                onChange={handleFormChange}
                            />
                            <FormInput
                                label="Cidade"
                                name="cidade"
                                value={formData.cidade}
                                onChange={handleFormChange}
                            />
                            <div>
                                <label className="mb-1 block text-sm font-medium dark:text-gray-300">UF</label>
                                <select
                                    name="estado"
                                    value={formData.estado}
                                    onChange={handleFormChange}
                                    className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm dark:bg-gray-800 dark:text-white outline-none focus:border-blue-500"
                                >
                                    <option value="">UF</option>
                                    {LISTA_UFS.map((uf) => (
                                        <option key={uf} value={uf}>
                                            {uf}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* BLOCO 3: Proprietário */}
                    {!empresaToEdit && (
                        <div className="rounded-xl border border-blue-200 bg-blue-50/50 p-5 dark:border-blue-900/20 dark:bg-blue-900/10">
                            <h4 className="mb-4 text-xs font-bold uppercase tracking-widest text-blue-600">
                                3. Dados do Proprietário (Admin)
                            </h4>
                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <FormInput
                                    label="Nome Completo"
                                    name="nomeResponsavel"
                                    value={formData.nomeResponsavel}
                                    onChange={handleFormChange}
                                    required
                                />
                                <FormInput
                                    label="E-mail de Login"
                                    name="emailResponsavel"
                                    value={formData.emailResponsavel}
                                    onChange={handleFormChange}
                                    type="email"
                                    required
                                />
                                <FormInput
                                    label="CPF"
                                    name="cpfResponsavel"
                                    value={formData.cpfResponsavel}
                                    onChange={handleFormChange}
                                />
                                <FormInput
                                    label="Cargo"
                                    name="roleResponsavel"
                                    value={formData.roleResponsavel}
                                    onChange={handleFormChange}
                                    placeholder="Ex: Sócio-Administrador"
                                />
                            </div>
                        </div>
                    )}

                    {/* BLOCO 4: Financeiro e Plano */}
                    <div className="rounded-xl border border-gray-200 p-5 dark:border-gray-800 bg-gray-50 dark:bg-gray-950/30">
                        <h4 className="mb-4 text-xs font-bold uppercase tracking-widest text-blue-600">
                            4. Financeiro e Assinatura
                        </h4>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <div>
                                <label className="mb-1 block text-sm font-medium dark:text-gray-300">
                                    Nível do Plano *
                                </label>
                                <select
                                    name="planoId"
                                    value={formData.planoId}
                                    onChange={handleFormChange}
                                    required
                                    className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm dark:bg-gray-800 dark:text-white outline-none focus:border-blue-500"
                                >
                                    <option value="">Selecione um plano</option>
                                    {planos.map((p) => (
                                        <option key={p.id} value={p.id}>
                                            {p.nome} - R$ {p.valor}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <FormInput
                                label="Nome Financeiro (Opcional)"
                                name="nomeFinanceiro"
                                value={formData.nomeFinanceiro}
                                onChange={handleFormChange}
                            />
                            <FormInput
                                label="E-mail P/ Faturas"
                                name="emailFinanceiro"
                                value={formData.emailFinanceiro}
                                onChange={handleFormChange}
                                type="email"
                            />
                        </div>
                    </div>

                    <div className="pt-4 border-t flex gap-3">
                        <button
                            type="button"
                            onClick={() => setIsModalOpen(false)}
                            className="w-full rounded-lg border py-2.5 hover:bg-gray-50 dark:border-gray-700 dark:text-white transition-colors font-semibold"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={isSaving}
                            className="w-full rounded-lg bg-blue-600 text-white py-2.5 hover:bg-blue-700 disabled:opacity-50 transition-colors font-semibold shadow-lg shadow-blue-500/20"
                        >
                            {isSaving ? (
                                <Loader2 className="animate-spin h-4 w-4 mx-auto" />
                            ) : empresaToEdit ? (
                                'Salvar Alterações'
                            ) : (
                                'Finalizar Cadastro'
                            )}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* MODAL DELETE */}
            <Modal isOpen={isDeleteModalOpen} onClose={() => setIsDeleteModalOpen(false)} title="Inativar Cliente">
                <div className="space-y-4 text-center">
                    <div className="h-16 w-16 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center mx-auto text-red-600">
                        <AlertTriangle size={32} />
                    </div>
                    <div>
                        <h3 className="text-lg font-bold dark:text-white text-gray-900">Confirmar Inativação</h3>
                        <p className="text-sm text-gray-500">
                            A empresa <span className="font-bold text-red-600">{empresaToDelete?.razaoSocial}</span> e
                            todos os seus usuários perderão acesso ao sistema ConnectDesk.
                        </p>
                    </div>
                    <div className="flex gap-3 mt-6">
                        <button
                            onClick={() => setIsDeleteModalOpen(false)}
                            className="w-full border rounded-lg py-2.5 font-medium dark:text-white"
                        >
                            Voltar
                        </button>
                        <button
                            onClick={executeDelete}
                            disabled={isDeleting}
                            className="w-full bg-red-600 text-white rounded-lg py-2.5 hover:bg-red-700 disabled:opacity-50 font-bold transition-all shadow-lg shadow-red-500/20"
                        >
                            {isDeleting ? (
                                <Loader2 className="animate-spin h-4 w-4 mx-auto" />
                            ) : (
                                'Sim, Inativar Cliente'
                            )}
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    )
}

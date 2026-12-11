import { Building2, HardDrive, Mail, MapPin, Moon, Save, Settings as SettingsIcon, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { api } from '../lib/api'
import type { StorageConfig } from '../types/storage'

export function Settings() {
    const [isLoading, setIsLoading] = useState(true)
    const [isSaving, setIsSaving] = useState(false)

    // Estados dos Campos Gerais e Contacto
    const [companyName, setCompanyName] = useState('')
    const [documentCnpj, setDocumentCnpj] = useState('')
    const [contactPhone, setContactPhone] = useState('')
    const [contactEmail, setContactEmail] = useState('')
    const [financialEmail, setFinancialEmail] = useState('')
    const [supportEmail, setSupportEmail] = useState('')

    // Estados do Endereço
    const [contactAddress, setContactAddress] = useState('')
    const [contactAddressNumber, setContactAddressNumber] = useState('')
    const [contactAddressComplement, setContactAddressComplement] = useState('')
    const [contactCity, setContactCity] = useState('')
    const [contactState, setContactState] = useState('')
    const [contactZipCode, setContactZipCode] = useState('')

    // Estados do SMTP
    const [smtpHost, setSmtpHost] = useState('')
    const [smtpPort, setSmtpPort] = useState('')
    const [smtpUser, setSmtpUser] = useState('')
    const [smtpPass, setSmtpPass] = useState('')
    const [hasSmtpPass, setHasSmtpPass] = useState(false)
    const [smtpSecure, setSmtpSecure] = useState(false)

    // Estados das Integrações
    const [paymentGateway, setPaymentGateway] = useState('asaas')
    const [gatewayApiKey, setGatewayApiKey] = useState('')

    // Storage
    const [storageDriver, setStorageDriver] = useState('local')
    const [storageConfig, setStorageConfig] = useState<StorageConfig>({})

    // Estado do Tema
    const [isDarkMode, setIsDarkMode] = useState(() => document.documentElement.classList.contains('dark'))

    function toggleTheme() {
        const root = document.documentElement
        if (isDarkMode) {
            root.classList.remove('dark')
            localStorage.setItem('@ConnectHQ:theme', 'light')
            setIsDarkMode(false)
        } else {
            root.classList.add('dark')
            localStorage.setItem('@ConnectHQ:theme', 'dark')
            setIsDarkMode(true)
        }
    }

    useEffect(() => {
        async function fetchSettings() {
            try {
                const response = await api.get('/settings')
                const data = response.data

                setCompanyName(data.companyName || '')
                setDocumentCnpj(data.documentCnpj || '')
                setContactPhone(data.contactPhone || '')
                setContactEmail(data.contactEmail || '')
                setFinancialEmail(data.financialEmail || '')
                setSupportEmail(data.supportEmail || '')

                setContactAddress(data.contactAddress || '')
                setContactAddressNumber(data.contactAddressNumber || '')
                setContactAddressComplement(data.contactAddressComplement || '')
                setContactCity(data.contactCity || '')
                setContactState(data.contactState || '')
                setContactZipCode(data.contactZipCode || '')

                setPaymentGateway(data.paymentGateway || 'asaas')
                setGatewayApiKey(data.gatewayApiKey || '')

                setSmtpHost(data.smtpHost || '')
                setSmtpPort(data.smtpPort ? String(data.smtpPort) : '')
                setSmtpUser(data.smtpUser || '')
                setHasSmtpPass(data.hasSmtpPass)
                setSmtpSecure(data.smtpSecure || false)

                setStorageDriver(data.storageDriver || 'local')
                setStorageConfig(data.storageConfig || {})
            } catch {
                toast.error('Erro ao carregar as configurações.')
            } finally {
                setIsLoading(false)
            }
        }
        fetchSettings()
    }, [])

    async function handleSave(e: React.FormEvent) {
        e.preventDefault()
        setIsSaving(true)

        try {
            await api.put('/settings', {
                companyName,
                documentCnpj,
                contactPhone,
                contactEmail,
                financialEmail,
                supportEmail,
                contactAddress,
                contactAddressNumber,
                contactAddressComplement,
                contactCity,
                contactState,
                contactZipCode,
                paymentGateway,
                gatewayApiKey,
                smtpHost,
                smtpPort: smtpPort ? Number(smtpPort) : null,
                smtpUser,
                smtpPass,
                smtpSecure,
                storageDriver,
                storageConfig,
            })

            toast.success('Configurações salvas com sucesso!')
            setSmtpPass('')
            setHasSmtpPass(true)
        } catch {
            toast.error('Erro ao salvar as configurações.')
        } finally {
            setIsSaving(false)
        }
    }

    // Atalho para atualizar campos dentro do JSON de config
    const updateConfig = (key: keyof StorageConfig, value: string) => {
        setStorageConfig((prev) => ({ ...prev, [key]: value }))
    }

    if (isLoading) return <div className="p-8 text-center dark:text-gray-300">A carregar configurações...</div>

    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
                        Configurações Globais
                    </h2>
                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Gira as preferências e chaves de integração do seu SaaS.
                    </p>
                </div>
            </div>

            <form onSubmit={handleSave} className="space-y-8">
                {/* Secção: Aparência */}
                <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                    <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white">
                        {isDarkMode ? (
                            <Moon className="h-5 w-5 text-indigo-500" />
                        ) : (
                            <Sun className="h-5 w-5 text-amber-500" />
                        )}
                        Aparência
                    </h3>
                    <div className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800/50">
                        <div>
                            <p className="font-medium text-gray-900 dark:text-white">Modo Escuro (Dark Mode)</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                Altere o tema visual do seu painel.
                            </p>
                        </div>
                        <button
                            type="button"
                            role="switch"
                            aria-checked={isDarkMode}
                            onClick={toggleTheme}
                            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 dark:focus:ring-offset-gray-900 ${isDarkMode ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600'}`}
                        >
                            <span
                                aria-hidden="true"
                                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${isDarkMode ? 'translate-x-5' : 'translate-x-0'}`}
                            />
                        </button>
                    </div>
                </div>

                {/* Secção: Informações da Empresa */}
                <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                    <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white">
                        <Building2 className="h-5 w-5 text-blue-500" />
                        Geral
                    </h3>
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                        <div className="lg:col-span-2">
                            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Razão Social / Nome da Plataforma
                            </label>
                            <input
                                type="text"
                                required
                                value={companyName}
                                onChange={(e) => setCompanyName(e.target.value)}
                                className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                CNPJ
                            </label>
                            <input
                                type="text"
                                value={documentCnpj}
                                onChange={(e) => setDocumentCnpj(e.target.value)}
                                className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Telefone Comercial
                            </label>
                            <input
                                type="text"
                                value={contactPhone}
                                onChange={(e) => setContactPhone(e.target.value)}
                                className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                E-mail Principal (Contato)
                            </label>
                            <input
                                type="email"
                                required
                                value={contactEmail}
                                onChange={(e) => setContactEmail(e.target.value)}
                                className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                E-mail de Suporte
                            </label>
                            <input
                                type="email"
                                required
                                value={supportEmail}
                                onChange={(e) => setSupportEmail(e.target.value)}
                                className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                            />
                        </div>
                        <div className="lg:col-span-3">
                            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                E-mail Financeiro (Onde chegam faturas)
                            </label>
                            <input
                                type="email"
                                value={financialEmail}
                                onChange={(e) => setFinancialEmail(e.target.value)}
                                className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                            />
                        </div>
                    </div>

                    {/* Endereço */}
                    <div className="mt-8 border-t border-gray-200 pt-6 dark:border-gray-800">
                        <h4 className="mb-4 flex items-center gap-2 text-sm font-semibold text-gray-900 dark:text-white">
                            <MapPin className="h-4 w-4 text-gray-500" />
                            Endereço Físico (Opcional - Usado em Faturas)
                        </h4>
                        <div className="grid grid-cols-1 gap-6 sm:grid-cols-12">
                            <div className="sm:col-span-3">
                                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    CEP
                                </label>
                                <input
                                    type="text"
                                    value={contactZipCode}
                                    onChange={(e) => setContactZipCode(e.target.value)}
                                    className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                                />
                            </div>
                            <div className="sm:col-span-7">
                                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Endereço (Rua/Avenida)
                                </label>
                                <input
                                    type="text"
                                    value={contactAddress}
                                    onChange={(e) => setContactAddress(e.target.value)}
                                    className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                                />
                            </div>
                            <div className="sm:col-span-2">
                                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Número
                                </label>
                                <input
                                    type="text"
                                    value={contactAddressNumber}
                                    onChange={(e) => setContactAddressNumber(e.target.value)}
                                    className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                                />
                            </div>
                            <div className="sm:col-span-4">
                                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Complemento
                                </label>
                                <input
                                    type="text"
                                    value={contactAddressComplement}
                                    onChange={(e) => setContactAddressComplement(e.target.value)}
                                    className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                                />
                            </div>
                            <div className="sm:col-span-4">
                                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Cidade
                                </label>
                                <input
                                    type="text"
                                    value={contactCity}
                                    onChange={(e) => setContactCity(e.target.value)}
                                    className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                                />
                            </div>
                            <div className="sm:col-span-4">
                                <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Estado (UF)
                                </label>
                                <input
                                    type="text"
                                    value={contactState}
                                    onChange={(e) => setContactState(e.target.value)}
                                    className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Secção: Servidor de E-mail (SMTP) */}
                <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                    <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white">
                        <Mail className="h-5 w-5 text-emerald-500" />
                        Servidor de E-mail (SMTP)
                    </h3>
                    <p className="mb-6 text-sm text-gray-600 dark:text-gray-400">
                        Configure os dados do seu servidor SMTP para permitir que a plataforma envie e-mails de
                        recuperação de senha, faturas e alertas aos clientes.
                    </p>

                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-12">
                        <div className="sm:col-span-8">
                            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Servidor (Host SMTP)
                            </label>
                            <input
                                type="text"
                                placeholder="smtp.gmail.com"
                                value={smtpHost}
                                onChange={(e) => setSmtpHost(e.target.value)}
                                className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                            />
                        </div>
                        <div className="sm:col-span-4">
                            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Porta
                            </label>
                            <input
                                type="number"
                                placeholder="465 ou 587"
                                value={smtpPort}
                                onChange={(e) => setSmtpPort(e.target.value)}
                                className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                            />
                        </div>
                        <div className="sm:col-span-6">
                            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Utilizador (Geralmente o seu E-mail)
                            </label>
                            <input
                                type="text"
                                placeholder="seu-email@dominio.com"
                                value={smtpUser}
                                onChange={(e) => setSmtpUser(e.target.value)}
                                className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                            />
                        </div>
                        <div className="sm:col-span-6">
                            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Senha SMTP{' '}
                                {hasSmtpPass && <span className="text-emerald-500 text-xs ml-1">(Já configurada)</span>}
                            </label>
                            <input
                                type="password"
                                placeholder={
                                    hasSmtpPass ? 'Deixe em branco para manter a atual' : 'Senha ou App Password'
                                }
                                value={smtpPass}
                                onChange={(e) => setSmtpPass(e.target.value)}
                                className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                            />
                        </div>
                        <div className="sm:col-span-12 mt-2">
                            <label className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={smtpSecure}
                                    onChange={(e) => setSmtpSecure(e.target.checked)}
                                    className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                />
                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Utilizar conexão segura (SSL/TLS)
                                </span>
                            </label>
                        </div>
                    </div>
                </div>

                {/* Secção: Integrações */}
                <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                    <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white">
                        <SettingsIcon className="h-5 w-5 text-purple-500" />
                        Integrações de Pagamento
                    </h3>
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                        <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Gateway Principal
                            </label>
                            <select
                                value={paymentGateway}
                                onChange={(e) => setPaymentGateway(e.target.value)}
                                className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                            >
                                <option value="asaas">Asaas (Boletos/PIX)</option>
                                <option value="stripe">Stripe (Cartão Internacional)</option>
                                <option value="iugu">Iugu</option>
                            </select>
                        </div>
                        <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Chave da API (Produção)
                            </label>
                            <input
                                type="password"
                                value={gatewayApiKey}
                                onChange={(e) => setGatewayApiKey(e.target.value)}
                                placeholder="Deixe em branco para manter a atual"
                                className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                            />
                        </div>
                    </div>
                </div>

                {/* Secção: Storage */}
                <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
                    <h3 className="mb-4 flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-white">
                        <HardDrive className="h-5 w-5 text-orange-500" />
                        Armazenamento de Arquivos
                    </h3>
                    <p className="mb-6 text-sm text-gray-600 dark:text-gray-400">
                        Escolha onde as mídias do chat (fotos, documentos) serão armazenadas permanentemente.
                    </p>

                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                        <div>
                            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Provedor de Storage
                            </label>
                            <select
                                value={storageDriver}
                                onChange={(e) => setStorageDriver(e.target.value)}
                                className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                            >
                                <option value="local">Disco Local (WSL / Servidor)</option>
                                <option value="s3">Amazon S3 ou Compatível (MinIO/DigitalOcean)</option>
                                <option value="gcs">Google Cloud Storage</option>
                            </select>
                        </div>

                        {/* Campos Dinâmicos baseados no Driver */}
                        {storageDriver === 'local' && (
                            <div className="rounded-lg border border-orange-100 bg-orange-50 p-4 dark:border-orange-900/30 dark:bg-orange-900/10">
                                <p className="text-xs text-orange-700 dark:text-orange-400 font-medium">
                                    Os arquivos serão salvos na pasta `/uploads` do seu servidor. Ideal para
                                    desenvolvimento ou servidores com disco SSD grande.
                                </p>
                            </div>
                        )}

                        {storageDriver === 's3' && (
                            <div className="sm:col-span-2 grid grid-cols-1 gap-4 sm:grid-cols-2 border-t border-gray-100 pt-4 dark:border-gray-800">
                                <div>
                                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Nome do Bucket
                                    </label>
                                    <input
                                        type="text"
                                        value={storageConfig.bucket || ''}
                                        onChange={(e) => updateConfig('bucket', e.target.value)}
                                        placeholder="meu-bucket-connecthq"
                                        className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Região (Region)
                                    </label>
                                    <input
                                        type="text"
                                        value={storageConfig.region || ''}
                                        onChange={(e) => updateConfig('region', e.target.value)}
                                        placeholder="us-east-1"
                                        className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Access Key
                                    </label>
                                    <input
                                        type="text"
                                        value={storageConfig.accessKey || ''}
                                        onChange={(e) => updateConfig('accessKey', e.target.value)}
                                        className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                                    />
                                </div>
                                <div>
                                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Secret Key
                                    </label>
                                    <input
                                        type="password"
                                        value={storageConfig.secretKey || ''}
                                        onChange={(e) => updateConfig('secretKey', e.target.value)}
                                        placeholder="Deixe em branco para manter a atual"
                                        className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                                    />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Endpoint Customizado (Opcional - p/ MinIO)
                                    </label>
                                    <input
                                        type="text"
                                        value={storageConfig.endpoint || ''}
                                        onChange={(e) => updateConfig('endpoint', e.target.value)}
                                        placeholder="https://s3.amazonaws.com"
                                        className="w-full rounded-lg border border-gray-300 bg-white p-2.5 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* Botão de Guardar Fixo no Fundo */}
                <div className="sticky bottom-4 right-0 flex justify-end">
                    <button
                        type="submit"
                        disabled={isSaving}
                        className="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg transition-colors hover:bg-blue-500 focus:ring-4 focus:ring-blue-500/50 disabled:cursor-not-allowed disabled:opacity-70"
                    >
                        {isSaving ? (
                            <span className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
                        ) : (
                            <Save className="h-5 w-5" />
                        )}
                        Guardar Todas as Configurações
                    </button>
                </div>
            </form>
        </div>
    )
}

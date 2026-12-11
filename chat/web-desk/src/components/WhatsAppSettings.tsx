import { ExternalLink, Phone, Save, ShieldCheck } from 'lucide-react'
import React, { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import { api } from '../lib/api'

export const WhatsAppSettings: React.FC = () => {
    const [loading, setLoading] = useState(false)
    const [formData, setFormData] = useState({
        waToken: '',
        waPhoneId: '',
        waBusinessId: '',
    })
    const [connectionStatus, setConnectionStatus] = useState<'idle' | 'loading' | 'online' | 'offline'>('idle')

    const testConnection = async () => {
        setConnectionStatus('loading')
        try {
            const response = await api.get('/chat/whatsapp-status')
            if (response.data.status === 'CONNECTED') {
                setConnectionStatus('online')
                toast.success(`Conectado como: ${response.data.displayPhoneNumber}`)
            } else {
                setConnectionStatus('offline')
                toast.error('Falha na conexão: ' + response.data.error)
            }
        } catch (err) {
            console.error('Erro ao comunicar com o servidor:', err)
            setConnectionStatus('offline')
            toast.error('Erro ao comunicar com o servidor.')
        }
    }

    // Carregar dados atuais da empresa ao abrir a página
    useEffect(() => {
        const fetchConfig = async () => {
            try {
                const response = await api.get('/perfil-empresa')
                setFormData({
                    waToken: response.data.waToken || '',
                    waPhoneId: response.data.waPhoneId || '',
                    waBusinessId: response.data.waBusinessId || '',
                })
            } catch (error) {
                console.error('Erro ao carregar configurações', error)
            }
        }
        fetchConfig()
    }, [])

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        try {
            await api.put('/empresas/config-whatsapp', formData)
            toast.success('Configurações de WhatsApp guardadas com sucesso!')
        } catch (error) {
            console.error('Erro ao salvar configurações', error)
            toast.error('Erro ao salvar configurações. Verifique os dados.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="max-w-4xl mx-auto p-6 bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-green-100 rounded-lg text-green-600">
                    <Phone size={24} />
                </div>
                <div>
                    <h2 className="text-xl font-bold text-gray-800">WhatsApp Business API</h2>
                    <p className="text-sm text-gray-500">Configure a sua integração oficial com a Meta</p>
                </div>
            </div>

            <form onSubmit={handleSave} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Phone Number ID */}
                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-medium text-gray-700">Phone Number ID</label>
                        <input
                            type="text"
                            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 outline-none"
                            placeholder="Ex: 1092837465564"
                            value={formData.waPhoneId}
                            onChange={(e) => setFormData({ ...formData, waPhoneId: e.target.value })}
                        />
                    </div>

                    {/* Business Account ID */}
                    <div className="flex flex-col gap-2">
                        <label className="text-sm font-medium text-gray-700">WhatsApp Business Account ID</label>
                        <input
                            type="text"
                            className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 outline-none"
                            placeholder="Ex: 987234123098"
                            value={formData.waBusinessId}
                            onChange={(e) => setFormData({ ...formData, waBusinessId: e.target.value })}
                        />
                    </div>
                </div>

                {/* Access Token */}
                <div className="flex flex-col gap-2">
                    <label className="text-sm text-gray-700 font-bold">Permanent Access Token</label>
                    <textarea
                        rows={3}
                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 outline-none font-mono text-xs"
                        placeholder="EAAG..."
                        value={formData.waToken}
                        onChange={(e) => setFormData({ ...formData, waToken: e.target.value })}
                    />
                    <p className="text-xs text-gray-400">
                        Utilize um System User Token com permissões de 'whatsapp_business_messaging'.
                    </p>
                </div>

                <div className="bg-blue-50 p-4 rounded-md border border-blue-100 flex items-start gap-3">
                    <ExternalLink size={20} className="text-blue-500 shrink-0" />
                    <p className="text-sm text-blue-700">
                        Precisa de ajuda para encontrar estes dados?
                        <a
                            href="https://developers.facebook.com"
                            target="_blank"
                            rel="noreferrer"
                            className="ml-1 underline font-bold"
                        >
                            Aceda ao Painel da Meta
                        </a>
                    </p>
                </div>

                <button
                    type="button"
                    onClick={testConnection}
                    className={`px-4 py-2 rounded border font-medium transition-all ${
                        connectionStatus === 'online'
                            ? 'bg-green-50 border-green-500 text-green-700'
                            : connectionStatus === 'offline'
                              ? 'bg-red-50 border-red-500 text-red-700'
                              : 'bg-gray-50 border-gray-300 text-gray-600'
                    }`}
                >
                    {connectionStatus === 'loading'
                        ? 'Verificando...'
                        : connectionStatus === 'online'
                          ? '✅ Conexão Ativa'
                          : connectionStatus === 'offline'
                            ? '❌ Falha na Conexão'
                            : 'Testar Conexão'}
                </button>

                <button
                    type="submit"
                    disabled={loading}
                    className="flex items-center justify-center gap-2 w-full md:w-auto px-6 py-2 bg-green-600 hover:bg-green-700 text-white font-bold rounded-md transition-colors disabled:bg-gray-400"
                >
                    {loading ? (
                        'A guardar...'
                    ) : (
                        <>
                            <Save size={18} /> Guardar Configurações
                        </>
                    )}
                </button>
            </form>

            <div className="mt-8 pt-6 border-t border-gray-100 flex items-center gap-2 text-gray-400 text-xs">
                <ShieldCheck size={14} />
                <span>Os seus tokens são encriptados e armazenados de forma segura.</span>
            </div>
        </div>
    )
}

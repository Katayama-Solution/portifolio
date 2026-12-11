import { AlertTriangle, Check, Copy, Terminal } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { useAuth } from '../contexts/AuthContext'

export function Integracao() {
    const { currentWorkspace } = useAuth()
    const navigate = useNavigate()
    const [copied, setCopied] = useState(false)

    // ✨ Verifica se já salvou pelo menos a cor no banco de dados
    const isConfigured = !!currentWorkspace?.widgetConfig?.primaryColor

    const widgetScript = `
<script>
  window.ConnectDeskConfig = {
    token: "${currentWorkspace?.publicToken}",
    primaryColor: "${currentWorkspace?.widgetConfig?.primaryColor || '#2563eb'}",
    baseUrl: "${window.location.origin}"
  };
</script>
<script src="${import.meta.env.VITE_API_URL.replace('/api', '')}/widget.js" async></script>
`.trim()

    const handleCopy = () => {
        if (!isConfigured) {
            toast.error('Configure o Widget primeiro antes de instalar.')
            return
        }
        navigator.clipboard.writeText(widgetScript)
        setCopied(true)
        toast.success('Código copiado com sucesso!')
        setTimeout(() => setCopied(false), 2000)
    }

    return (
        <div className="max-w-4xl mx-auto p-8">
            <header className="mb-8">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Instalação do Chat</h1>
                <p className="text-gray-500 mt-2">
                    Adicione o seu ConnectDesk em qualquer site colando o código abaixo logo antes do fechamento da tag
                    &lt;/body&gt;.
                </p>
            </header>

            {/* ✨ Trava de Segurança Visual */}
            {!isConfigured && (
                <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-2xl bg-amber-50 border border-amber-200 p-5 text-amber-800 shadow-sm">
                    <div className="flex items-start gap-3">
                        <AlertTriangle size={24} className="text-amber-600 shrink-0 mt-0.5" />
                        <div>
                            <h3 className="font-bold text-amber-900">Configuração Incompleta</h3>
                            <p className="text-sm mt-1 opacity-90">
                                Você precisa personalizar as cores e definir uma saudação inicial antes de poder copiar
                                e instalar o seu script.
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={() => navigate('/configuracoes')}
                        className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-xl text-sm font-bold transition-colors whitespace-nowrap"
                    >
                        Configurar Agora
                    </button>
                </div>
            )}

            <div
                className={`bg-gray-900 rounded-2xl overflow-hidden shadow-xl border border-gray-800 transition-opacity ${!isConfigured ? 'opacity-50 pointer-events-none' : ''}`}
            >
                <div className="flex items-center justify-between px-4 py-3 bg-gray-800 border-b border-gray-700">
                    <div className="flex items-center gap-2">
                        <Terminal size={16} className="text-blue-400" />
                        <span className="text-xs font-mono font-medium text-gray-300">snippet-instalacao.html</span>
                    </div>
                    <button
                        onClick={handleCopy}
                        disabled={!isConfigured}
                        className="flex items-center gap-2 text-xs font-bold bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {copied ? <Check size={14} className="text-green-400" /> : <Copy size={14} />}
                        {copied ? 'Copiado!' : 'Copiar Código'}
                    </button>
                </div>
                <div className="p-6 overflow-x-auto">
                    <pre className="text-blue-300 font-mono text-sm leading-relaxed">
                        <code>{widgetScript}</code>
                    </pre>
                </div>
            </div>
        </div>
    )
}

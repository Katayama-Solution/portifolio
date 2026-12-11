import { Loader2, Plus, Save, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { useAuth } from '../contexts/AuthContext'
import { api } from '../lib/api'

interface MenuOption {
    label: string
}

export function WidgetSettings() {
    const { currentWorkspace, selectWorkspace } = useAuth()
    const [isSaving, setIsSaving] = useState(false)

    const [primaryColor, setPrimaryColor] = useState(currentWorkspace?.widgetConfig?.primaryColor || '#2563eb')
    const [greeting, setGreeting] = useState(currentWorkspace?.widgetConfig?.greeting || 'Olá! Como podemos ajudar?')
    const [menus, setMenus] = useState<MenuOption[]>(currentWorkspace?.widgetConfig?.menus || [])

    const handleAddOption = () => {
        if (menus.length >= 5) {
            return toast.error('Limite de 5 opções no menu atingido.')
        }
        setMenus([...menus, { label: '' }])
    }

    const handleRemoveOption = (index: number) => {
        setMenus(menus.filter((_, i) => i !== index))
    }

    const handleMenuChange = (index: number, value: string) => {
        const newMenus = [...menus]
        newMenus[index].label = value
        setMenus(newMenus)
    }

    const handleSave = async () => {
        // Validação básica: não salvar opções vazias
        const filteredMenus = menus.filter((m) => m.label.trim() !== '')

        setIsSaving(true)
        try {
            // ✨ Enviamos primaryColor, greeting e o array de menus
            await api.put('/empresas/widget-config', {
                primaryColor,
                greeting,
                menus: filteredMenus,
            })

            if (currentWorkspace) {
                selectWorkspace({
                    ...currentWorkspace,
                    widgetConfig: {
                        ...currentWorkspace.widgetConfig,
                        primaryColor,
                        greeting,
                        menus: filteredMenus,
                    },
                })
            }
            toast.success('Configurações do Widget salvas com sucesso!')
        } catch {
            toast.error('Erro ao salvar as configurações.')
        } finally {
            setIsSaving(false)
        }
    }

    return (
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200">
            <h2 className="text-xl font-bold mb-2 text-gray-900">Aparência do Chat</h2>
            <p className="text-gray-500 mb-8 text-sm">
                Personalize como o chat aparecerá no seu site para os visitantes.
            </p>

            <div className="space-y-8 max-w-md">
                {/* Cor e Saudação (Mantidos) */}
                <div className="space-y-6">
                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Cor Principal da Marca</label>
                        <div className="flex items-center gap-3">
                            <input
                                type="color"
                                value={primaryColor}
                                onChange={(e) => setPrimaryColor(e.target.value)}
                                className="h-12 w-20 cursor-pointer rounded-lg border border-gray-300 bg-transparent p-1"
                            />
                            <span className="text-sm font-mono font-medium text-gray-600 bg-gray-100 px-3 py-1.5 rounded-md">
                                {primaryColor.toUpperCase()}
                            </span>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-gray-700 mb-2">Mensagem de Saudação</label>
                        <input
                            type="text"
                            value={greeting}
                            onChange={(e) => setGreeting(e.target.value)}
                            placeholder="Ex: Olá! Como podemos ajudar?"
                            className="w-full rounded-xl border border-gray-300 p-3 text-sm focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                        />
                    </div>
                </div>

                <hr className="border-gray-100" />

                {/* ✨ NOVA SEÇÃO: Menu de Opções */}
                <div>
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <label className="block text-sm font-bold text-gray-700">Menu Inicial (Opcional)</label>
                            <p className="text-[11px] text-gray-400">Sugestões de assuntos para o cliente clicar.</p>
                        </div>
                        <button
                            type="button"
                            onClick={handleAddOption}
                            className="flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700 transition-colors"
                        >
                            <Plus size={14} /> Adicionar
                        </button>
                    </div>

                    <div className="space-y-3">
                        {menus.map((option, index) => (
                            <div key={index} className="flex items-center gap-2 group">
                                <div className="flex-1 relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] font-bold text-gray-400">
                                        {index + 1}
                                    </span>
                                    <input
                                        type="text"
                                        value={option.label}
                                        onChange={(e) => handleMenuChange(index, e.target.value)}
                                        placeholder="Ex: Suporte Financeiro"
                                        className="w-full rounded-xl border border-gray-100 bg-gray-50 p-2.5 pl-8 text-sm focus:bg-white focus:border-blue-500 outline-none transition-all"
                                    />
                                </div>
                                <button
                                    onClick={() => handleRemoveOption(index)}
                                    className="p-2 text-gray-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        ))}

                        {menus.length === 0 && (
                            <div className="text-center py-4 border-2 border-dashed border-gray-100 rounded-xl">
                                <p className="text-xs text-gray-400 italic">Nenhuma opção configurada.</p>
                            </div>
                        )}
                    </div>
                </div>

                <div className="pt-4 border-t border-gray-100">
                    <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="flex items-center justify-center w-full gap-2 bg-blue-600 text-white px-4 py-3 rounded-xl font-bold hover:bg-blue-700 disabled:opacity-50 transition-colors shadow-lg shadow-blue-600/20"
                    >
                        {isSaving ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                        Salvar Configurações
                    </button>
                </div>
            </div>
        </div>
    )
}

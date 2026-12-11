import { CreditCard, ListTodo, MessageCircle, MonitorSmartphone, User, Users } from 'lucide-react'
import React, { useState } from 'react'
import { StatusSettings } from '../components/StatusSettings'
import { WhatsAppSettings } from '../components/WhatsAppSettings'
import { WidgetSettings } from '../components/WidgetSettings'

export const Settings: React.FC = () => {
    const [activeTab, setActiveTab] = useState('widget')

    const menuItems = [
        { id: 'profile', label: 'Perfil da Empresa', icon: <User size={20} /> },
        { id: 'status', label: 'Status e Etapas', icon: <ListTodo size={20} /> }, // ✨ Nova Aba
        { id: 'widget', label: 'Chat do Site (Widget)', icon: <MonitorSmartphone size={20} /> },
        { id: 'whatsapp', label: 'Integração WhatsApp', icon: <MessageCircle size={20} /> },
        { id: 'team', label: 'Equipe / Usuários', icon: <Users size={20} /> },
        { id: 'billing', label: 'Assinatura e Faturas', icon: <CreditCard size={20} /> },
    ]

    return (
        <div className="flex h-full bg-gray-50 p-6">
            <div className="w-64 flex flex-col gap-2 pr-6 border-r border-gray-200">
                <h1 className="text-2xl font-bold mb-6 text-gray-800">Configurações</h1>
                {menuItems.map((item) => (
                    <button
                        key={item.id}
                        onClick={() => setActiveTab(item.id)}
                        className={`flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all ${
                            activeTab === item.id
                                ? 'bg-blue-600 text-white shadow-md'
                                : 'text-gray-600 hover:bg-gray-200'
                        }`}
                    >
                        {item.icon}
                        {item.label}
                    </button>
                ))}
            </div>

            <div className="flex-1 pl-10 overflow-y-auto">
                {activeTab === 'status' && <StatusSettings />}
                {activeTab === 'widget' && <WidgetSettings />}
                {activeTab === 'whatsapp' && <WhatsAppSettings />}

                {activeTab === 'profile' && (
                    <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                        <h2 className="text-xl font-bold mb-4">Perfil da Empresa</h2>
                        <p className="text-gray-500">Formulário de Razão Social, CNPJ, etc (Em breve).</p>
                    </div>
                )}
            </div>
        </div>
    )
}

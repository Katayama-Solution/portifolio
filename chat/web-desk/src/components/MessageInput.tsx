import { FileIcon, ImageIcon, Paperclip, Send, X } from 'lucide-react'
import React, { useRef, useState } from 'react'
import { toast } from 'react-toastify'
import { api } from '../lib/api'
import type { Message } from '../types/chat'

interface Props {
    ticketId: string
    onMessageSent: (message: Message) => void
}

export const MessageInput: React.FC<Props> = ({ ticketId, onMessageSent }) => {
    const [text, setText] = useState('')
    const [file, setFile] = useState<File | null>(null)
    const [loading, setLoading] = useState(false)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const selectedFile = e.target.files[0]

            // Validação básica de tamanho (10MB)
            if (selectedFile.size > 10 * 1024 * 1024) {
                toast.error('Arquivo muito grande! Máximo 10MB.')
                return
            }
            setFile(selectedFile)
        }
    }

    const handleSend = async () => {
        if (!text && !file) return
        setLoading(true)

        try {
            if (file) {
                // Fluxo de ENVIO DE MÍDIA
                const formData = new FormData()
                formData.append('file', file)
                formData.append('ticketId', ticketId)

                // Se houver texto junto com a imagem, podemos enviar como legenda (opcional)
                if (text) formData.append('caption', text)

                const response = await api.post('/chat/media', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' },
                })

                onMessageSent(response.data)
                setFile(null)
            } else {
                // Fluxo de ENVIO DE TEXTO (O que você já tinha)
                const response = await api.post('/chat', { conteudo: text, ticketId })
                onMessageSent(response.data)
            }

            setText('')
        } catch (error) {
            console.error('Erro ao enviar:', error)
            toast.error('Erro ao enviar mensagem.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="p-4 border-t bg-white">
            {/* Preview do arquivo selecionado */}
            {file && (
                <div className="mb-2 p-2 bg-gray-100 rounded-lg flex items-center justify-between border border-blue-200">
                    <div className="flex items-center gap-2">
                        {file.type.startsWith('image/') ? <ImageIcon size={18} /> : <FileIcon size={18} />}
                        <span className="text-sm font-medium truncate max-w-50">{file.name}</span>
                    </div>
                    <button onClick={() => setFile(null)} className="text-red-500 hover:text-red-700">
                        <X size={18} />
                    </button>
                </div>
            )}

            <div className="flex items-center gap-2">
                <button
                    onClick={() => fileInputRef.current?.click()}
                    className="p-2 text-gray-500 hover:bg-gray-100 rounded-full transition-colors"
                >
                    <Paperclip size={22} />
                </button>

                <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    accept="image/*,.pdf,.doc,.docx"
                />

                <input
                    type="text"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && !loading && handleSend()}
                    placeholder="Digite uma mensagem..."
                    className="flex-1 p-2 border rounded-md outline-none focus:ring-2 focus:ring-blue-500"
                />

                <button
                    onClick={handleSend}
                    disabled={loading || (!text && !file)}
                    className="p-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:bg-gray-300"
                >
                    <Send size={20} />
                </button>
            </div>
        </div>
    )
}

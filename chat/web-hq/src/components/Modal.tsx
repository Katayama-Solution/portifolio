import { Maximize2, Minimize2, X } from 'lucide-react'
import { type ReactNode, useState } from 'react'

interface ModalProps {
    isOpen: boolean
    onClose: () => void
    title: string
    children: ReactNode
    size?: string
}

export function Modal({ isOpen, onClose, title, children, size = 'max-w-md' }: ModalProps) {
    const [isMaximized, setIsMaximized] = useState(false)

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-0 sm:p-4 backdrop-blur-sm">
            <div
                className={`w-full bg-white shadow-xl dark:bg-gray-900 transition-all duration-300 flex flex-col
                    ${isMaximized ? 'h-screen w-screen rounded-none' : `${size} max-h-[95vh] rounded-2xl`}`}
            >
                {/* Header fixo */}
                <div className="flex items-center justify-between border-b border-gray-200 p-4 dark:border-gray-800">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{title}</h3>
                    <div className="flex items-center gap-2">
                        {/* Botão Maximizar */}
                        <button
                            onClick={() => setIsMaximized(!isMaximized)}
                            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                        >
                            {isMaximized ? <Minimize2 className="h-5 w-5" /> : <Maximize2 className="h-5 w-5" />}
                        </button>
                        <button
                            onClick={onClose}
                            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-900 dark:hover:bg-gray-800 dark:hover:text-white"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>
                </div>

                {/* Conteúdo com scroll independente */}
                <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">{children}</div>
            </div>
        </div>
    )
}

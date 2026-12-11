// src/App.tsx
import { RouterProvider } from 'react-router-dom'
import { Toaster } from 'sonner'
import { AuthProvider } from './contexts/AuthContext'
import { SocketProvider } from './contexts/SocketContext'
import { router } from './routes'

export function App() {
    return (
        <AuthProvider>
            <SocketProvider>
                <Toaster richColors position="top-right" />
                <RouterProvider router={router} />
            </SocketProvider>
        </AuthProvider>
    )
}

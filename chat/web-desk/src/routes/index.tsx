import { createBrowserRouter, Navigate } from 'react-router-dom'
import { ProtectedRoute } from '../components/ProtectedRoute'
import { AppLayout } from '../layouts/AppLayout'
import { Chat } from '../pages/Chat'
import { Dashboard } from '../pages/Dashboard'
import { Integracao } from '../pages/Integracao'
import { Login } from '../pages/Login'
import { RecuperarSenha } from '../pages/RecuperarSenha'
import { RedefinirSenha } from '../pages/RedefinirSenha'
import { SelectWorkspace } from '../pages/SelectWorkspace'
import { Settings } from '../pages/Settings'
import { WidgetChat } from '../pages/WidgetChat'

export const router = createBrowserRouter([
    {
        /* --- ROTAS PÚBLICAS --- */
        path: '/login',
        element: <Login />,
    },
    {
        path: '/esqueci-a-senha',
        element: <RecuperarSenha />,
    },
    {
        path: '/redefinir-senha',
        element: <RedefinirSenha />,
    },
    {
        path: '/widget-chat',
        element: <WidgetChat />,
    },

    {
        /* --- ROTAS PRIVADAS (EXIGEM APENAS LOGIN) --- */
        element: <ProtectedRoute requiresWorkspace={false} />,
        children: [
            {
                path: '/selecionar-workspace',
                element: <SelectWorkspace />,
            },
        ],
    },

    {
        /* --- ROTAS OPERACIONAIS (LOGIN + WORKSPACE SELECIONADO) --- */
        element: <ProtectedRoute requiresWorkspace={true} />,
        children: [
            {
                path: '/',
                element: <AppLayout />, // Aqui o AppLayout abraça as páginas internas
                children: [
                    {
                        index: true, // Caminho "/" (Home do Desk)
                        element: <Dashboard />,
                    },
                    { path: 'chat', element: <Chat /> },
                    { path: 'integracao', element: <Integracao /> },
                    { path: 'configuracoes', element: <Settings /> },
                    /* Futuras rotas:

                    { path: 'tickets', element: <Historico /> },
                    { path: 'contatos', element: <Contatos /> },
                    { path: 'configuracoes', element: <Settings /> },
                    */
                ],
            },
        ],
    },

    {
        /* --- FALLBACK --- */
        path: '*',
        element: <Navigate to="/" replace />,
    },
])

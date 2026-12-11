import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

interface ProtectedRouteProps {
    requiresWorkspace?: boolean
}

export function ProtectedRoute({ requiresWorkspace = true }: ProtectedRouteProps) {
    const { isAuthenticated, currentWorkspace, user } = useAuth()

    // 1. Se não está logado, vai para o Login
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />
    }

    // 2. Se está logado, mas não tem workspace selecionado e a rota exige um
    if (requiresWorkspace && !currentWorkspace) {
        return <Navigate to="/selecionar-workspace" replace />
    }

    // 3. Se já tem workspace e tenta ir para a seleção (e só tem 1 workspace), manda pro dashboard
    // Isso evita que o usuário fique preso na tela de seleção sem necessidade
    if (!requiresWorkspace && currentWorkspace && user?.vinculos.length === 1) {
        return <Navigate to="/" replace />
    }

    return <Outlet />
}

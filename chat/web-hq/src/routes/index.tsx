import { type ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { AppLayout } from '../layouts/AppLayout'
import { Contratos } from '../pages/Contratos'
import { Dashboard } from '../pages/Dashboard'
import { Empresas } from '../pages/Empresas'
import { Faturas } from '../pages/Faturas'
import { Login } from '../pages/Login'
import { Planos } from '../pages/Planos'
import { RecuperarSenha } from '../pages/RecuperarSenha'
import { RedefinirSenha } from '../pages/RedefinirSenha'
import { Settings } from '../pages/Settings'
import { Staff } from '../pages/Staff'
import { Usuarios } from '../pages/Usuarios'

// Rota privada
function PrivateRoute({ children }: { children: ReactNode }) {
    const { isAuthenticated } = useAuth()
    return isAuthenticated ? children : <Navigate to="/login" />
}

export function AppRoutes() {
    return (
        <BrowserRouter>
            <Routes>
                {/* Rota Pública */}
                <Route path="/login" element={<Login />} />
                <Route path="/esqueci-a-senha" element={<RecuperarSenha />} />
                <Route path="/redefinir-senha" element={<RedefinirSenha />} />

                {/* Rotas Privadas */}
                <Route
                    path="/"
                    element={
                        <PrivateRoute>
                            <AppLayout />
                        </PrivateRoute>
                    }
                >
                    {/* Rotas aninhadas que vão aparecer dentro do <Outlet /> do AppLayout */}
                    <Route index element={<Dashboard />} />
                    <Route path="empresas" element={<Empresas />} />
                    <Route path="contratos" element={<Contratos />} />
                    <Route path="faturas" element={<Faturas />} />
                    <Route path="planos" element={<Planos />} />
                    <Route path="staff" element={<Staff />} />
                    <Route path="usuarios" element={<Usuarios />} />
                    <Route path="configuracoes" element={<Settings />} />
                </Route>
            </Routes>
        </BrowserRouter>
    )
}

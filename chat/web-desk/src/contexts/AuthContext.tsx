// web-desk/src/contexts/AuthContext.tsx
import { createContext, useContext, useState, type ReactNode } from 'react'

interface EmpresaVinculo {
    id: string
    razaoSocial: string
    slug: string
    role: string
    publicToken: string
    widgetConfig?: {
        primaryColor?: string
        greeting?: string
        menus?: { label: string }[]
    }
}

interface Usuario {
    id: string
    nome: string
    email: string
    vinculos: EmpresaVinculo[]
}

interface AuthContextData {
    user: Usuario | null
    currentWorkspace: EmpresaVinculo | null
    isAuthenticated: boolean
    login: (token: string, userData: Usuario) => void
    selectWorkspace: (workspace: EmpresaVinculo) => void
    logout: () => void
}

// ✅ Adicionamos o comentário para o ESLint ignorar esta exportação múltipla
// Isso é comum em Contextos para não precisar criar 3 arquivos separados.
// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext({} as AuthContextData)

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<Usuario | null>(() => {
        const storedUser = localStorage.getItem('@ConnectDesk:user')
        if (storedUser) {
            try {
                return JSON.parse(storedUser)
            } catch {
                return null
            }
        }
        return null
    })

    const [currentWorkspace, setCurrentWorkspace] = useState<EmpresaVinculo | null>(() => {
        const storedWorkspace = localStorage.getItem('@ConnectDesk:workspace')
        if (storedWorkspace) {
            try {
                return JSON.parse(storedWorkspace)
            } catch {
                return null
            }
        }
        return null
    })

    const login = (token: string, userData: Usuario) => {
        localStorage.setItem('@ConnectDesk:token', token)
        localStorage.setItem('@ConnectDesk:user', JSON.stringify(userData))
        setUser(userData)

        if (userData.vinculos && userData.vinculos.length === 1) {
            const workspace = userData.vinculos[0]
            localStorage.setItem('@ConnectDesk:workspace', JSON.stringify(workspace))
            setCurrentWorkspace(workspace)
        }
    }

    const selectWorkspace = (workspace: EmpresaVinculo) => {
        localStorage.setItem('@ConnectDesk:workspace', JSON.stringify(workspace))
        setCurrentWorkspace(workspace)
    }

    const logout = () => {
        localStorage.removeItem('@ConnectDesk:token')
        localStorage.removeItem('@ConnectDesk:user')
        localStorage.removeItem('@ConnectDesk:workspace')
        setUser(null)
        setCurrentWorkspace(null)
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                currentWorkspace,
                isAuthenticated: !!user,
                login,
                selectWorkspace,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    )
}

// ✅ Silenciamos o hook também para manter a exportação no mesmo arquivo
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
    return useContext(AuthContext)
}

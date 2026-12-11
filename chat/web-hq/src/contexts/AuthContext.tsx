import { createContext, useContext, useState, type ReactNode } from 'react'

interface StaffMember {
    id: string
    nome: string
    email: string
    role: string
}

interface AuthContextData {
    staff: StaffMember | null
    isAuthenticated: boolean
    login: (token: string, staffData: StaffMember) => void
    logout: () => void
}

// 1. Silenciamos o Vite apenas nesta linha, pois é seguro exportar o Contexto aqui
// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext({} as AuthContextData)

export function AuthProvider({ children }: { children: ReactNode }) {
    // 2. LAZY INITIALIZATION: Em vez de useEffect, lemos o disco apenas uma
    // vez exatamente no momento em que o estado nasce. Fica mais rápido e sem erros!
    const [staff, setStaff] = useState<StaffMember | null>(() => {
        const storedToken = localStorage.getItem('@ConnectHQ:token')
        const storedStaff = localStorage.getItem('@ConnectHQ:staff') // Nome da chave atualizado

        if (storedToken && storedStaff) {
            try {
                return JSON.parse(storedStaff)
            } catch {
                return null
            }
        }
        return null
    })

    const login = (token: string, staffData: StaffMember) => {
        localStorage.setItem('@ConnectHQ:token', token)
        localStorage.setItem('@ConnectHQ:staff', JSON.stringify(staffData))
        setStaff(staffData)
    }

    const logout = () => {
        localStorage.removeItem('@ConnectHQ:token')
        localStorage.removeItem('@ConnectHQ:staff')
        setStaff(null)
    }

    return (
        <AuthContext.Provider value={{ staff, isAuthenticated: !!staff, login, logout }}>
            {children}
        </AuthContext.Provider>
    )
}

// 3. CUSTOM HOOK: Um atalho de mestre. Ao invés de importar o useContext e o AuthContext
// em todas as telas, nós vamos importar apenas a função useAuth()!
// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
    return useContext(AuthContext)
}

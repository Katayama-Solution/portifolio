import axios from 'axios'

export const api = axios.create({
    // Pega a URL do seu .env ou usa o padrão do localhost
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3333/api',
})

// Interceptor para injetar o Token e o Workspace em cada chamada
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('@ConnectDesk:token')
    const storedWorkspace = localStorage.getItem('@ConnectDesk:workspace')

    if (token) {
        config.headers.Authorization = `Bearer ${token}`
    }

    // Isso é vital para o Multi-tenant:
    // Dizemos ao backend qual empresa estamos operando agora
    if (storedWorkspace) {
        try {
            const workspace = JSON.parse(storedWorkspace)
            config.headers['x-workspace-id'] = workspace.id
        } catch {
            // Se o JSON estiver quebrado, não envia nada
        }
    }

    return config
})

// Interceptor para capturar erros globais (como 401 - Não autorizado)
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Se o token expirar, limpa tudo e desloga
            localStorage.removeItem('@ConnectDesk:token')
            localStorage.removeItem('@ConnectDesk:user')
            localStorage.removeItem('@ConnectDesk:workspace')
            window.location.href = '/login'
        }
        return Promise.reject(error)
    },
)

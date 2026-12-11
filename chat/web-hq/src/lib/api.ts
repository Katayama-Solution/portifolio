import axios from 'axios'

export const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3333/api',
})

// Interceptador de Requisição (Request)
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('@ConnectHQ:token')

        if (token && config.headers) {
            config.headers.Authorization = `Bearer ${token}`
        }

        return config
    },
    (error) => {
        return Promise.reject(error)
    },
)

// Interceptador de Resposta (Response)
api.interceptors.response.use(
    (response) => response,
    (error) => {
        // Verifica se o erro é de não autorizado
        if (error.response?.status === 401) {
            // Garante que o erro 401 NÃO é do ecrã de login (onde 401 significa apenas 'senha errada')
            const isLoginRequest = error.config?.url?.includes('/auth/login')

            if (!isLoginRequest) {
                console.warn('Sessão expirada. A forçar logout do utilizador.')

                // Limpa os dados de autenticação guardados no navegador
                localStorage.removeItem('@ConnectHQ:token')
                localStorage.removeItem('@ConnectHQ:admin')

                // Dispara um alerta customizado no localStorage para o Ecrã de Login conseguir lê-lo e exibir um Toast
                localStorage.setItem('@ConnectHQ:sessionExpired', 'true')

                // Redireciona violentamente para a página de login
                window.location.href = '/login'
                return new Promise(() => {}) // Interrompe a Promise atual para não acionar blocos catch nos componentes
            }
        }

        return Promise.reject(error)
    },
)

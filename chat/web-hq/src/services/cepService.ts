import axios from 'axios'

export interface CepResponse {
    cep: string
    state: string
    city: string
    neighborhood: string
    street: string
}

export const cepService = {
    async fetchAddress(cep: string): Promise<CepResponse> {
        const cleanCep = cep.replace(/\D/g, '')
        const { data } = await axios.get(`https://brasilapi.com.br/api/cep/v1/${cleanCep}`)
        return data
    },
}

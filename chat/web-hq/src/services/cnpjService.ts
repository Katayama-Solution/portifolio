// src/services/cnpjService.ts
import axios from 'axios'

export interface CnpjData {
    razaoSocial: string
    nomeFantasia: string
    cnae: string
    telefoneContato: string
    emailContato: string
    endereco: string
    numeroEndereco: string
    complementoEndereco: string
    bairro: string
    cidade: string
    estado: string
    cep: string
}

export const cnpjService = {
    async fetchCnpj(cnpj: string): Promise<CnpjData> {
        const cleanCnpj = cnpj.replace(/\D/g, '')
        const { data } = await axios.get(`https://brasilapi.com.br/api/cnpj/v1/${cleanCnpj}`)

        return {
            razaoSocial: data.razao_social || '',
            nomeFantasia: data.nome_fantasia || data.razao_social || '',
            cnae: String(data.cnae_fiscal || ''),

            // Dados de contato
            telefoneContato: data.ddd_telefone_1 || '',
            emailContato: data.email || '',

            // Endereço
            endereco: `${data.descricao_tipo_de_logradouro || ''} ${data.logradouro || ''}`.trim(),
            numeroEndereco: data.numero || '',
            complementoEndereco: data.complemento || '',
            bairro: data.bairro || '',
            cidade: data.municipio || '',
            estado: data.uf || '',
            cep: data.cep || '',
        }
    },
}

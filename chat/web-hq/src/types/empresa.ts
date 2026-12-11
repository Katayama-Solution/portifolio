export interface EmpresaUsuario {
    id: string
    nome: string
    email: string
}

export interface Plano {
    id: number
    nome: string
    valor: number
}

export interface Empresa {
    id: string
    razaoSocial: string
    nomeFantasia: string | null
    slug: string
    logoUrl: string | null
    cnpj: string | null
    inscricaoEstadual: string | null
    inscricaoMunicipal: string | null
    cnae: string | null
    regimeTributario: string | null
    telefoneContato: string | null
    emailContato: string | null
    siteEmpresa: string | null
    endereco: string | null
    numeroEndereco: string | null
    complementoEndereco: string | null
    bairro: string | null
    cidade: string | null
    estado: string | null
    cep: string | null
    pais: string | null
    nomeResponsavel: string | null
    emailResponsavel: string | null
    cpfResponsavel: string | null
    roleResponsavel: string | null
    nomeFinanceiro: string | null
    emailFinanceiro: string | null
    planoId: number
    timezone: string | null
    isActive: boolean
    plano: Plano
    _count: {
        usuarios: number
        tickets: number
    }
    usuarios: EmpresaUsuario[]
}

export interface EmpresaFormData {
    // Identificação
    razaoSocial: string
    nomeFantasia: string
    slug: string
    logoUrl: string

    // Documentos
    cnpj: string
    inscricaoEstadual: string
    inscricaoMunicipal: string
    cnae: string
    regimeTributario: string

    // Contato
    telefoneContato: string
    emailContato: string
    siteEmpresa: string

    // Endereço
    endereco: string
    numeroEndereco: string
    complementoEndereco: string
    bairro: string
    cidade: string
    estado: string
    cep: string
    pais: string

    // Responsável pela conta
    nomeResponsavel: string
    emailResponsavel: string
    cpfResponsavel: string
    roleResponsavel: string

    // Financeiro
    nomeFinanceiro: string
    emailFinanceiro: string

    // Relacionamentos e Configs
    planoId: string | number
    timezone: string
    isActive: boolean
}

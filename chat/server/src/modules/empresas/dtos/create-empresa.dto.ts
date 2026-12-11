export interface CreateEmpresaDTO {
    // Identificação
    razaoSocial: string
    nomeFantasia?: string
    slug: string
    logoUrl?: string

    // Documentos
    cnpj?: string
    inscricaoEstadual?: string
    inscricaoMunicipal?: string
    cnae?: string
    regimeTributario?: string

    // Contato
    telefoneContato?: string
    emailContato?: string
    siteEmpresa?: string

    // Endereço
    endereco?: string
    numeroEndereco?: string
    complementoEndereco?: string
    bairro?: string
    cidade?: string
    estado?: string
    cep?: string
    pais?: string

    // Responsável pela conta
    nomeResponsavel: string
    emailResponsavel: string
    cpfResponsavel?: string
    roleResponsavel?: string

    // Financeiro
    nomeFinanceiro?: string
    emailFinanceiro?: string

    // WhatsApp
    waToken?: string
    waPhoneId?: string
    waBusinessId?: string

    // Relacionamentos
    planoId: number

    // Configurações e Auditoria
    timezone?: string
    criadoPor: string | null
}

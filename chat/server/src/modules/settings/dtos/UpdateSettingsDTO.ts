export interface UpdateSettingsDTO {
    nomePlataforma?: string
    cnpj?: string
    telefoneContato?: string
    emailContato?: string
    endereco?: string
    numeroEndereco?: string
    complementoEndereco?: string
    cidade?: string
    estado?: string
    cep?: string
    emailFinanceiro?: string
    emailSuporte?: string
    paymentGateway?: string
    gatewayApiKey?: string
    smtpHost?: string
    smtpPort?: number
    smtpUsuario?: string
    smtpPass?: string
    smtpSecure?: boolean
    storageDriver?: string
    storageConfig?: Record<string, any>
    atualizadoPor?: string | null
}

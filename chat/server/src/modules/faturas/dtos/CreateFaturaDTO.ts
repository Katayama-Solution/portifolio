export interface CreateFaturaDTO {
    empresaId: string
    valor: number
    dataVencimento: Date
    gatewayUrl?: string
    criadoPor: string | null
}

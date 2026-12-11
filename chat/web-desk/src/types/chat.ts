export interface Anexo {
    id: string
    urlArquivo: string
    nomeArquivo: string
    tipoArquivo: string
    tamanhoBytes: number
}

export interface Message {
    id: string
    conteudo: string | null
    remetente: 'CLIENTE' | 'AGENTE' | 'IA' | 'SISTEMA'
    tipo: 'text' | 'image' | 'document' | 'audio' | 'video'
    ticketId: string
    criadoEm: string
    anexos?: Anexo[]
}

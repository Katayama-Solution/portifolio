import { FaturaStatus } from '../../../generated/prisma/index.js'

export interface UpdateFaturaStatusDTO {
    status: FaturaStatus // 'ABERTA' | 'PAGA' | 'FALHOU' | 'CANCELADA'
    atualizadoPor: string | null
}

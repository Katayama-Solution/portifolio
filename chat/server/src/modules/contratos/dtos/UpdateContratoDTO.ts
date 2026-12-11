import type { CreateContratoDTO } from './CreateContratoDTO.js'

export interface UpdateContratoDTO extends Partial<Omit<CreateContratoDTO, 'criadoPor'>> {
    isActive?: boolean
    atualizadoPor: string | null
}

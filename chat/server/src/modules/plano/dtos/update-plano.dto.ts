import type { CreatePlanoDTO } from './create-plano.dto.js'

export interface UpdatePlanoDTO extends Partial<Omit<CreatePlanoDTO, 'criadoPor'>> {
    isActive?: boolean
    atualizadoPor: string | null
}

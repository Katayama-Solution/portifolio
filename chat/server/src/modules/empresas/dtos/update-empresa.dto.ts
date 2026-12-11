// UpdateEmpresaDTO.ts
import type { CreateEmpresaDTO } from './create-empresa.dto.js'

export interface UpdateEmpresaDTO extends Partial<Omit<CreateEmpresaDTO, 'criadoPor'>> {
    isActive?: boolean
    atualizadoPor: string | null
}

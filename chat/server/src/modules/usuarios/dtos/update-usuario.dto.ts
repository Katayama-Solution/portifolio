import { UsuarioRole } from '../../../generated/prisma/index.js'

export interface UpdateUsuarioDTO {
    nome?: string
    email?: string
    role?: UsuarioRole
    isActive?: boolean
    atualizadoPor: string
}

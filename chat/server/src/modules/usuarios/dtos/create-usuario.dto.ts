import { UsuarioRole } from '../../../generated/prisma/index.js'

export interface CreateUsuarioDTO {
    nome: string
    email: string
    role: UsuarioRole
    criadoPor: string | null
}

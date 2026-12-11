import { StaffRole } from '../../../generated/prisma/index.js'

export interface CreateStaffDTO {
    nome: string
    email: string
    role: StaffRole
    criadoPor: string | null
}

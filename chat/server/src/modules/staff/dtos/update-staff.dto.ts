import { StaffRole } from '../../../generated/prisma/index.js'

export interface UpdateStaffDTO {
    nome?: string
    email?: string
    role?: StaffRole
    isActive?: boolean
    atualizadoPor: string
}

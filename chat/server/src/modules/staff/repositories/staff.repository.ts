import db from '../../../config/db.js'
import type { UpdateStaffDTO } from '../dtos/update-staff.dto.js'

export class StaffRepository {
    async findAll() {
        return db.staff.findMany({
            select: { id: true, nome: true, email: true, role: true, isActive: true },
            orderBy: { nome: 'asc' },
        })
    }

    async findById(id: string) {
        return db.staff.findUnique({ where: { id } })
    }

    async findByEmail(email: string) {
        return db.staff.findUnique({ where: { email } })
    }

    async findByValidResetToken(token: string) {
        return db.staff.findFirst({
            where: {
                resetToken: token,
                resetTokenExpires: { gt: new Date() },
            },
        })
    }

    async create(data: any) {
        return db.staff.create({
            data,
            select: { id: true, nome: true, email: true, role: true, isActive: true },
        })
    }

    async update(id: string, data: UpdateStaffDTO) {
        return db.staff.update({
            where: { id },
            data: { ...data, atualizadoEm: new Date() },
            select: { id: true, nome: true, email: true, role: true, isActive: true },
        })
    }

    async updateToken(id: string, resetToken: string, resetTokenExpires: Date) {
        return db.staff.update({
            where: { id },
            data: { resetToken, resetTokenExpires },
        })
    }

    async softDelete(id: string, emailInativado: string, deletadoPor: string | null) {
        return db.staff.update({
            where: { id },
            data: {
                isActive: false,
                email: emailInativado, // E-mail sujo com timestamp para liberar o original
                deletadoEm: new Date(),
                deletadoPor,
            },
        })
    }
}

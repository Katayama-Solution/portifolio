import db from '../../../config/db.js'
import type { CreatePlanoDTO } from '../dtos/create-plano.dto.js'
import type { UpdatePlanoDTO } from '../dtos/update-plano.dto.js'

export class PlanoRepository {
    async findAll() {
        return db.plano.findMany({
            orderBy: { valor: 'asc' },
        })
    }

    async findById(id: number) {
        return db.plano.findUnique({ where: { id } })
    }

    // Método auxiliar para a regra de negócio do Soft Delete
    async countEmpresasVinculadas(id: number) {
        return db.empresa.count({
            where: { planoId: id, isActive: true },
        })
    }

    async create(data: CreatePlanoDTO) {
        return db.plano.create({
            data: {
                ...data,
                isActive: true,
                criadoEm: new Date(),
            },
        })
    }

    async update(id: number, data: UpdatePlanoDTO) {
        return db.plano.update({
            where: { id },
            data: {
                ...data,
                atualizadoEm: new Date(),
            },
        })
    }

    async softDelete(id: number, deletadoPor: string | null) {
        return db.plano.update({
            where: { id },
            data: {
                isActive: false,
                deletadoEm: new Date(),
                deletadoPor,
            },
        })
    }
}

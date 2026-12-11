import db from '../../../config/db.js'
import type { CreateContratoDTO } from '../dtos/CreateContratoDTO.js'
import type { UpdateContratoDTO } from '../dtos/UpdateContratoDTO.js'

export class ContratoRepository {
    async findAll() {
        return db.modeloContrato.findMany({
            orderBy: { criadoEm: 'desc' },
        })
    }

    async findById(id: string) {
        return db.modeloContrato.findUnique({ where: { id } })
    }

    async create(data: CreateContratoDTO) {
        return db.modeloContrato.create({
            data: {
                ...data,
                isActive: true,
                criadoEm: new Date(),
            },
        })
    }

    async update(id: string, data: UpdateContratoDTO) {
        return db.modeloContrato.update({
            where: { id },
            data: {
                ...data,
                atualizadoEm: new Date(),
            },
        })
    }

    async softDelete(id: string, deletadoPor: string | null) {
        return db.modeloContrato.update({
            where: { id },
            data: {
                isActive: false,
                deletadoEm: new Date(),
                deletadoPor,
            },
        })
    }
}

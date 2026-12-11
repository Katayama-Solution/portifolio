import db from '../../../config/db.js'
import type { CreateFaturaDTO } from '../dtos/CreateFaturaDTO.js'
import type { UpdateFaturaStatusDTO } from '../dtos/UpdateFaturaStatusDTO.js'

export class FaturaRepository {
    async findAll() {
        return db.fatura.findMany({
            include: {
                empresa: { select: { razaoSocial: true, slug: true } },
            },
            orderBy: { pagoEm: 'desc' },
        })
    }

    async findById(id: string) {
        return db.fatura.findUnique({
            where: { id },
            include: { empresa: { select: { razaoSocial: true } } },
        })
    }

    async create(data: CreateFaturaDTO) {
        return db.fatura.create({
            data: {
                ...data,
                status: 'ABERTA',
                isActive: true,
                criadoEm: new Date(),
            },
            include: {
                empresa: { select: { razaoSocial: true } },
            },
        })
    }

    async updateStatus(id: string, data: UpdateFaturaStatusDTO) {
        return db.fatura.update({
            where: { id },
            data: {
                status: data.status,
                pagoEm: data.status === 'PAGA' ? new Date() : null,
                atualizadoEm: new Date(),
                atualizadoPor: data.atualizadoPor,
            },
            include: {
                empresa: { select: { razaoSocial: true } },
            },
        })
    }
}

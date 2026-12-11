import db from '../../../config/db.js'
import type { UpdateUsuarioDTO } from '../dtos/update-usuario.dto.js'
import type { UpdateUsuarioStatusDTO } from '../dtos/update-usuario-status.dto.js'

export class UsuarioRepository {
    async findAll() {
        return db.usuario.findMany({
            include: {
                vinculos: {
                    include: {
                        empresa: { select: { razaoSocial: true, slug: true } },
                    },
                },
            },
            orderBy: { criadoEm: 'desc' },
        })
    }

    async findByEmail(email: string) {
        return db.usuario.findUnique({
            where: { email },
            include: {
                vinculos: {
                    include: { empresa: true },
                },
            },
        })
    }

    async findByValidResetToken(token: string) {
        return db.usuario.findFirst({
            where: {
                resetToken: token,
                resetTokenExpires: { gt: new Date() },
            },
        })
    }

    async update(id: string, data: UpdateUsuarioDTO) {
        return db.usuario.update({
            where: { id },
            data: { ...data, atualizadoEm: new Date() },
            select: { id: true, nome: true, email: true, role: true, isActive: true },
        })
    }

    async toggleStatus(id: string, data: UpdateUsuarioStatusDTO) {
        return db.$transaction(async (tx) => {
            // 1. Atualiza o usuário
            const user = await tx.usuario.update({
                where: { id },
                data: {
                    isActive: data.active,
                    atualizadoPor: data.atualizadoPor,
                    atualizadoEm: new Date(),
                },
            })

            // 2. Atualiza todos os vínculos (Workspaces) para o mesmo status
            await tx.usuarioEmpresa.updateMany({
                where: { usuarioId: id },
                data: { isActive: data.active },
            })

            return user
        })
    }
}

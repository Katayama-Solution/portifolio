import db from '../../../config/db.js'
import { AppError } from '../../../shared/errors/AppError.js'
import { EmpresaRepository } from '../repositories/empresa.repository.js'

export class SoftDeleteEmpresaService {
    constructor(private empresaRepository: EmpresaRepository) {}

    async execute(id: string, staffId: string | null) {
        const empresa = await this.empresaRepository.findById(id)

        if (!empresa) throw new AppError('Empresa não encontrada.', 404)
        if (!empresa.isActive) throw new AppError('Esta empresa já está inativa.')

        const now = new Date()

        // Operação Atômica: Inativa Empresa, Usuários e Assinatura
        await db.$transaction([
            // 1. Inativar Empresa e "sujar" o slug para permitir reuso do original no futuro se necessário
            db.empresa.update({
                where: { id },
                data: {
                    isActive: false,
                    deletadoEm: now,
                    deletadoPor: staffId,
                    slug: `${empresa.slug}_del_${now.getTime()}`,
                },
            }),
            // 2. Bloquear todos os usuários daquela empresa
            db.usuario.updateMany({
                where: { empresaId: id },
                data: { isActive: false },
            }),
            // 3. Cancelar assinatura ativa
            db.assinatura.updateMany({
                where: { empresaId: id, status: 'ATIVA' },
                data: { status: 'CANCELADA' },
            }),
        ])

        return { success: true }
    }
}

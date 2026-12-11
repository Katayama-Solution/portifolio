import db from '../../../config/db.js'

export class DashboardRepository {
    async getMetrics() {
        // Executamos as 5 consultas (4 contagens + 1 listagem) de forma 100% paralela
        const [totalEmpresas, totalUsuarios, totalPlanos, totalStaff, recentEmpresas] = await Promise.all([
            db.empresa.count({ where: { isActive: true } }),
            db.usuario.count({ where: { isActive: true } }),
            db.plano.count({ where: { isActive: true } }),
            db.staff.count({ where: { isActive: true } }),
            db.empresa.findMany({
                where: { isActive: true },
                orderBy: { criadoEm: 'desc' },
                take: 5,
                select: {
                    id: true,
                    razaoSocial: true,
                    slug: true,
                    criadoEm: true,
                    plano: { select: { nome: true } },
                },
            }),
        ])

        return {
            metrics: {
                totalEmpresas,
                totalUsuarios,
                totalPlanos,
                totalStaff,
            },
            recentEmpresas,
        }
    }

    async getChatMetricsByEmpresa(empresaId: string) {
        const [totalTickets, ticketsAbertos, ticketsResolvidos] = await Promise.all([
            db.ticket.count({ where: { empresaId, isActive: true } }),
            db.ticket.count({
                where: {
                    empresaId,
                    isActive: true,
                    statusInterno: { nome: { contains: 'Aberto', mode: 'insensitive' } },
                },
            }),
            db.ticket.count({
                where: {
                    empresaId,
                    isActive: true,
                    statusInterno: { nome: { contains: 'Resolvido', mode: 'insensitive' } },
                },
            }),
        ])

        return {
            totalTickets,
            ticketsAbertos,
            ticketsResolvidos,
            tempoMedioResposta: '12min', // Lógica futura
        }
    }
}

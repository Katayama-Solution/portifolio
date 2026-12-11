import db from '../../../config/db.js'
import logger from '../../../config/logger.js'

export class SetupEmpresaService {
    async execute(empresaId: string) {
        try {
            // 1. Criar os Status Externos Globais (se não existirem)
            // Estes são os estados fixos da "Máquina de Estados"
            const statusAberto = await db.statusExterno.upsert({
                where: { nome: 'ABERTO' },
                update: {},
                create: { nome: 'ABERTO' },
            })

            const statusFechado = await db.statusExterno.upsert({
                where: { nome: 'FECHADO' },
                update: {},
                create: { nome: 'FECHADO' },
            })

            // 2. Criar os Status Internos específicos desta Empresa
            // Aqui é onde a empresa "enxerga" o status
            await db.statusInterno.createMany({
                data: [
                    {
                        nome: 'Novo Atendimento',
                        empresaId,
                        statusExternoId: statusAberto.id,
                    },
                    {
                        nome: 'Aguardando Cliente',
                        empresaId,
                        statusExternoId: statusAberto.id,
                    },
                    {
                        nome: 'Finalizado',
                        empresaId,
                        statusExternoId: statusFechado.id,
                    },
                ],
            })

            logger.info(`✅ Status iniciais configurados para a empresa: ${empresaId}`)
        } catch (error) {
            logger.error('❌ Erro ao configurar status da empresa: %O', error)
        }
    }
}

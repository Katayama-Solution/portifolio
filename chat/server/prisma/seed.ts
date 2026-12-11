import bcrypt from 'bcrypt'
import 'dotenv/config'
import db from '../src/config/db.js' // Verifique se o caminho para o seu db.js está correto

async function main() {
    console.log('Iniciando o Seed do Banco de Dados... %s', '🚀')

    // ==========================================
    // 1. STATUS EXTERNOS (Base do Sistema)
    // ==========================================
    // const statuses = [
    //     { id: 1, nome: 'ABERTO' },
    //     { id: 2, nome: 'EM_ANÁLISE' },
    //     { id: 3, nome: 'AGUARDANDO_CLIENTE' },
    //     { id: 4, nome: 'RESOLVIDO' },
    //     { id: 5, nome: 'FECHADO' },
    // ]

    // for (const status of statuses) {
    //     await db.statusExterno.upsert({
    //         where: { id: status.id },
    //         update: {},
    //         create: {
    //             id: status.id,
    //             nome: status.nome, // Alterado de name para nome
    //         },
    //     })
    // }
    // console.log('Status Externos configurados: %d registros.', statuses.length)

    // ==========================================
    // 2. PLANOS DE ASSINATURA (Billing)
    // ==========================================
    const plans = [
        { id: 1, nome: 'Starter', maxUsuarios: 3, valor: 99.9 },
        { id: 2, nome: 'Pro', maxUsuarios: 10, valor: 299.9 },
        { id: 3, nome: 'Enterprise', maxUsuarios: 999, valor: 999.9 },
    ]

    for (const plan of plans) {
        await db.plano.upsert({
            where: { id: plan.id },
            update: {
                valor: plan.valor, // Alterado de price para valor
                maxUsuarios: plan.maxUsuarios, // Alterado de maxUsers para maxUsuarios
            },
            create: {
                id: plan.id,
                nome: plan.nome, // Alterado de name para nome
                maxUsuarios: plan.maxUsuarios,
                valor: plan.valor,
            },
        })
    }
    console.log('Planos de Assinatura configurados: %d registros.', plans.length)

    // ==========================================
    // 3. STAFF (Atualizado para ConnectHQ)
    // ==========================================
    const adminEmail = 'marcos.katayama@outlook.com'
    const salt = await bcrypt.genSalt(10)
    const hashedPassword = await bcrypt.hash('123', salt)

    await db.staff.upsert({
        where: { email: adminEmail },
        update: {
            // Se quiser garantir que a senha seja resetada para admin123 a cada vez que rodar o seed, descomente a linha abaixo:
            // senha: hashedPassword
        },
        create: {
            nome: 'Marcos', // Alterado de name para nome
            email: adminEmail,
            senha: hashedPassword, // Alterado de password para senha
            role: 'OWNER',
        },
    })
    console.log('Staff criado com sucesso: %s', adminEmail)

    // ==========================================
    // 4. CONFIGURAÇÕES GLOBAIS
    // ==========================================
    await db.platformaConfig.upsert({
        where: { id: 1 },
        update: {},
        create: {
            id: 1,
            nomePlataforma: process.env.SMTP_FROM_NAME || 'ConnectHQ',
            emailContato: process.env.SMTP_USER || 'contato@connecthq.com.br',
            emailFinanceiro: process.env.SMTP_USER || 'financeiro@connecthq.com.br',
            smtpHost: process.env.SMTP_HOST,
            smtpPort: Number(process.env.SMTP_PORT),
            smtpUsuario: process.env.SMTP_USER,
            smtpPass: process.env.SMTP_PASS,
            smtpSecure: false,
        },
    })
    console.log('Configurações Globais (SMTP) populadas com sucesso via .env!')
}

main()
    .then(async () => {
        console.log('Seed finalizado com sucesso! %s', '✅')
        await db.$disconnect()
    })
    .catch(async (e) => {
        console.error('Erro ao executar o seed: %O', e)
        await db.$disconnect()
        process.exit(1)
    })

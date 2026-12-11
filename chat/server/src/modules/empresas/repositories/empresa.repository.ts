import db from '../../../config/db.js'
import type { CreateEmpresaDTO } from '../dtos/create-empresa.dto.js'
import type { UpdateEmpresaDTO } from '../dtos/update-empresa.dto.js'

export class EmpresaRepository {
    // Busca paginada
    async findAllPaged(page: number, limit: number, search: string) {
        const skip = (page - 1) * limit
        const where = {
            OR: [
                { razaoSocial: { contains: search, mode: 'insensitive' as const } },
                { slug: { contains: search, mode: 'insensitive' as const } },
            ],
            isActive: true, // Boa prática: não listar empresas inativadas na listagem geral
        }

        const [data, total] = await db.$transaction([
            db.empresa.findMany({
                where,
                skip,
                take: limit,
                orderBy: { criadoEm: 'desc' },
                include: {
                    plano: true,
                    _count: { select: { vinculosUsuarios: true, tickets: true } },
                    vinculosUsuarios: {
                        where: { role: 'ADMIN' },
                        take: 1,
                        include: {
                            usuario: { select: { id: true, nome: true, email: true } },
                        },
                    },
                },
            }),
            db.empresa.count({ where }),
        ])

        return { data, total }
    }

    async findById(id: string) {
        return db.empresa.findUnique({
            where: { id },
            include: { vinculosUsuarios: { where: { role: 'ADMIN' }, take: 1, include: { usuario: true } } }, // ✅ Corrigido
        })
    }

    async findBySlug(slug: string) {
        return db.empresa.findUnique({ where: { slug } })
    }

    async findByCnpj(cnpj: string) {
        return db.empresa.findUnique({ where: { cnpj } })
    }

    // Método centralizado para criação (Restaurada a lógica Financeira)
    async create(
        data: CreateEmpresaDTO,
        authData: {
            isNewUser: boolean
            usuarioId: string | null
            hashedPass: string | null
            resetToken: string | null
            expires: Date | null
        },
    ) {
        const now = new Date()
        const vencimento = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000)
        const periodoFinal = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)

        const plano = await db.plano.findUnique({ where: { id: data.planoId } })
        if (!plano) throw new Error('Plano selecionado não existe.')

        const empresaData = {
            razaoSocial: data.razaoSocial,
            nomeFantasia: data.nomeFantasia,
            slug: data.slug,
            logoUrl: data.logoUrl,
            cnpj: data.cnpj,
            inscricaoEstadual: data.inscricaoEstadual,
            inscricaoMunicipal: data.inscricaoMunicipal,
            cnae: data.cnae,
            regimeTributario: data.regimeTributario,
            telefoneContato: data.telefoneContato,
            emailContato: data.emailContato,
            siteEmpresa: data.siteEmpresa,
            endereco: data.endereco,
            numeroEndereco: data.numeroEndereco,
            complementoEndereco: data.complementoEndereco,
            bairro: data.bairro,
            cidade: data.cidade,
            estado: data.estado,
            cep: data.cep,
            pais: data.pais || 'BR',
            nomeResponsavel: data.nomeResponsavel,
            emailResponsavel: data.emailResponsavel,
            cpfResponsavel: data.cpfResponsavel,
            roleResponsavel: data.roleResponsavel,
            nomeFinanceiro: data.nomeFinanceiro,
            emailFinanceiro: data.emailFinanceiro,
            planoId: data.planoId,
            timezone: data.timezone,
            criadoEm: now,
            criadoPor: data.criadoPor,
        }

        return db.empresa.create({
            data: {
                ...empresaData,
                assinatura: {
                    create: {
                        planoId: plano.id,
                        status: 'ATIVA',
                        inicioPeriodoAtual: now,
                        fimPeriodoAtual: periodoFinal,
                        criadoEm: now,
                        criadoPor: data.criadoPor,
                    },
                },
                faturas: {
                    create: {
                        valor: plano.valor,
                        status: 'ABERTA',
                        dataVencimento: vencimento,
                        criadoEm: now,
                        criadoPor: data.criadoPor,
                    },
                },
                vinculosUsuarios: {
                    create: {
                        role: 'ADMIN',
                        usuario: authData.isNewUser
                            ? {
                                  create: {
                                      nome: data.nomeResponsavel,
                                      email: data.emailResponsavel,
                                      senha: authData.hashedPass!,
                                      resetToken: authData.resetToken,
                                      resetTokenExpires: authData.expires,
                                      criadoEm: now,
                                      criadoPor: data.criadoPor,
                                  },
                              }
                            : {
                                  connect: { id: authData.usuarioId! },
                              },
                    },
                },
            },
        })
    }

    // Método de update com suporte a troca de plano
    async update(id: string, data: UpdateEmpresaDTO) {
        // ... (O Restante do seu código de UPDATE está correto, pode manter igual)
        const { planoId, ...restData } = data

        if (!planoId) {
            return db.empresa.update({
                where: { id },
                data: {
                    ...restData,
                    atualizadoEm: new Date(),
                },
            })
        }

        return db.$transaction(async (tx) => {
            const plano = await tx.plano.findUnique({
                where: { id: planoId },
            })

            const empresaAtualizada = await tx.empresa.update({
                where: { id },
                data: {
                    ...restData,
                    planoId: planoId,
                    atualizadoEm: new Date(),
                },
            })

            if (plano) {
                await tx.assinatura.update({
                    where: { empresaId: id },
                    data: {
                        planoId: plano.id,
                        atualizadoEm: new Date(),
                        atualizadoPor: data.atualizadoPor,
                    },
                })

                await tx.fatura.updateMany({
                    where: { empresaId: id, status: 'ABERTA' },
                    data: {
                        valor: plano.valor,
                        atualizadoEm: new Date(),
                        atualizadoPor: data.atualizadoPor,
                    },
                })
            }

            return empresaAtualizada
        })
    }
}

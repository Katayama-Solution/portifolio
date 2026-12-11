import { EmpresaRepository } from '../repositories/empresa.repository.js'

interface ListEmpresaRequest {
    page: number
    limit: number
    search: string
}

export class ListEmpresaService {
    // Injeção de Dependência via construtor
    constructor(private empresaRepository: EmpresaRepository) {}

    async execute({ page, limit, search }: ListEmpresaRequest) {
        // 1. Garante valores mínimos para evitar erros de cálculo no banco
        const currentPage = Math.max(1, page)
        const currentLimit = Math.max(1, limit)

        // 2. Chama o repositório para buscar dados e o totalizador
        const { data, total } = await this.empresaRepository.findAllPaged(currentPage, currentLimit, search)

        // 3. Monta o objeto de resposta padronizado (PaginatedResponse)
        // Este é o contrato que o seu Empresas.tsx no React espera receber
        return {
            data,
            meta: {
                totalItems: total,
                itemCount: data.length,
                itemsPerPage: currentLimit,
                totalPages: Math.ceil(total / currentLimit),
                currentPage: currentPage,
            },
        }
    }
}

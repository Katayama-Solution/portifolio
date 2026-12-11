import { AppError } from '../../../shared/errors/AppError.js'
import type { UpdateEmpresaDTO } from '../dtos/update-empresa.dto.js'
import { EmpresaRepository } from '../repositories/empresa.repository.js'

export class UpdateEmpresaService {
    constructor(private empresaRepository: EmpresaRepository) {}

    async execute(id: string, data: UpdateEmpresaDTO) {
        // 1. Verifica se a empresa existe
        const empresa = await this.empresaRepository.findById(id)
        if (!empresa) {
            throw new AppError('Empresa não encontrada.', 404)
        }

        // 2. Verificação de unicidade de Slug (se houver alteração)
        if (data.slug && data.slug !== empresa.slug) {
            const slugExists = await this.empresaRepository.findBySlug(data.slug)
            if (slugExists) throw new AppError('Este slug já está em uso.')
        }

        // 3. Verificação de unicidade de CNPJ (se houver alteração)
        if (data.cnpj && data.cnpj !== empresa.cnpj) {
            const cnpjExists = await this.empresaRepository.findByCnpj(data.cnpj)
            if (cnpjExists) throw new AppError('Este CNPJ já está cadastrado.')
        }

        // 4. Persistência
        const updatedEmpresa = await this.empresaRepository.update(id, data)

        return updatedEmpresa
    }
}

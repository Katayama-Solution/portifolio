import { ContratoRepository } from '../repositories/contrato.repository.js'

export class ListContratoService {
    constructor(private contratoRepository: ContratoRepository) {}

    async execute() {
        return this.contratoRepository.findAll()
    }
}

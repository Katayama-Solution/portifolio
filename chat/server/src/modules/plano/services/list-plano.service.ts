import { PlanoRepository } from '../repositories/plano.repository.js'

export class ListPlanoService {
    constructor(private planoRepository: PlanoRepository) {}

    async execute() {
        return this.planoRepository.findAll()
    }
}

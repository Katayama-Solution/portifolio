import { FaturaRepository } from '../repositories/FaturaRepository.js'

export class ListFaturaService {
    constructor(private faturaRepository: FaturaRepository) {}

    async execute() {
        return this.faturaRepository.findAll()
    }
}

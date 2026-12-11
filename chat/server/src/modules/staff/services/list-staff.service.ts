import { StaffRepository } from '../repositories/staff.repository.js'

export class ListStaffService {
    constructor(private staffRepository: StaffRepository) {}

    async execute() {
        return this.staffRepository.findAll()
    }
}

import { DashboardRepository } from '../repositories/dashboard.repository.js'

export class GetDashboardMetricsService {
    constructor(private dashboardRepository: DashboardRepository) {}

    async execute() {
        return this.dashboardRepository.getMetrics()
    }
}

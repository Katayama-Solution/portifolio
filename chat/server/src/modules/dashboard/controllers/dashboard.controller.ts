import type { Request, Response } from 'express'
import { DashboardRepository } from '../repositories/dashboard.repository.js'
import { GetDashboardMetricsService } from '../services/get-dashboard-metrics.service.js'

const dashboardRepository = new DashboardRepository()

// Dashboard do web-hq (Geral / Staff)
export const getDashboardMetrics = async (_req: Request, res: Response): Promise<void> => {
    const metricsService = new GetDashboardMetricsService(dashboardRepository)
    const dashboardData = await metricsService.execute()

    res.status(200).json(dashboardData)
}

// Dashboard do web-desk (Por Empresa / Usuario)
export const getChatDashboardMetrics = async (req: Request, res: Response): Promise<void> => {
    const empresaId = req.headers['x-workspace-id'] as string

    // Você pode criar um Service novo: GetChatDashboardMetricsService
    const chatData = await dashboardRepository.getChatMetricsByEmpresa(empresaId)

    res.status(200).json(chatData)
}

// server/src/modules/dashboard/routes/dashboardRoute.ts

import { Router } from 'express'
import { authStaff } from '../../../shared/middlewares/auth-staff.js'
import { authUsuario } from '../../../shared/middlewares/auth-usuario.js'
import { getChatDashboardMetrics, getDashboardMetrics } from '../controllers/dashboard.controller.js'

const dashboardRouter = Router()

// Endpoint para o web-hq (Visão de Dono/Plataforma)
// GET /dashboard/platform
dashboardRouter.get('/platform', authStaff, getDashboardMetrics)

// Endpoint para o web-desk (Visão de Atendente/Empresa)
// GET /dashboard/desk
dashboardRouter.get('/desk', authUsuario, getChatDashboardMetrics)

export { dashboardRouter }

import type { Request, Response } from 'express'
import db from '../../../config/db.js'
import logger from '../../../config/logger.js'
import { AppError } from '../../../shared/errors/AppError.js'
import { EmpresaRepository } from '../repositories/empresa.repository.js'
import { CreateEmpresaService } from '../services/create-empresa.service.js'
import { ListEmpresaService } from '../services/list-empresa.service.js'
import { ResendWelcomeEmailService } from '../services/resend-welcome-email.service.js'
import { SetupEmpresaService } from '../services/setup-empresa.service.js'
import { SoftDeleteEmpresaService } from '../services/soft-delete-empresa.service.js'
import { UpdateEmpresaService } from '../services/update-empresa.service.js'

export class EmpresaController {
    // Instanciamos o repository como propriedade privada da classe
    private empresaRepository = new EmpresaRepository()

    async listEmpresas(req: Request, res: Response): Promise<void> {
        const { page, limit, search } = req.query

        const listService = new ListEmpresaService(this.empresaRepository)
        const result = await listService.execute({
            page: Number(page) || 1,
            limit: Number(limit) || 10,
            search: String(search || ''),
        })

        res.status(200).json(result)
    }

    async createEmpresa(req: Request, res: Response): Promise<void> {
        const loggedInStaffId = req.staff?.id || null

        const createService = new CreateEmpresaService(this.empresaRepository)

        // 1. Cria a empresa no banco
        const empresa = await createService.execute({
            ...req.body,
            criadoPor: loggedInStaffId,
        })

        // 2. Configura a "casa" (Status Internos/Externos)
        const setupService = new SetupEmpresaService()
        await setupService.execute(empresa.id)

        res.status(201).json({
            success: true,
            message: 'Empresa criada com sucesso!',
            data: empresa,
        })
    }

    async updateEmpresa(req: Request, res: Response): Promise<void> {
        const { id } = req.params

        if (!id || typeof id !== 'string') {
            throw new AppError('ID da empresa é inválido ou ausente.', 400)
        }

        const loggedInStaffId = req.staff?.id || null

        const updateService = new UpdateEmpresaService(this.empresaRepository)
        const updated = await updateService.execute(id, {
            ...req.body,
            atualizadoPor: loggedInStaffId,
        })

        res.status(200).json(updated)
    }

    async softDeleteEmpresa(req: Request, res: Response): Promise<void> {
        const { id } = req.params

        if (!id || typeof id !== 'string') {
            throw new AppError('ID da empresa é inválido ou ausente.', 400)
        }

        const loggedInStaffId = req.staff?.id || null

        const deleteService = new SoftDeleteEmpresaService(this.empresaRepository)
        await deleteService.execute(id, loggedInStaffId)

        res.status(200).json({ message: 'Empresa inativada com sucesso.' })
    }

    async resendEmpresaEmail(req: Request, res: Response): Promise<void> {
        const { id } = req.params

        if (!id || typeof id !== 'string') {
            throw new AppError('ID da empresa é inválido ou ausente.', 400)
        }

        const resendService = new ResendWelcomeEmailService(this.empresaRepository)

        await resendService.execute(id)
        res.status(200).json({ message: 'E-mail reenviado com sucesso!' })
    }

    async updateConfigWA(req: Request, res: Response): Promise<void> {
        const empresaId = req.headers['x-workspace-id'] as string

        if (!empresaId) {
            throw new AppError('Workspace não identificado.', 401)
        }

        const updateService = new UpdateEmpresaService(this.empresaRepository)

        const updated = await updateService.execute(empresaId, {
            waToken: req.body.waToken,
            waPhoneId: req.body.waPhoneId,
            waBusinessId: req.body.waBusinessId,
            atualizadoPor: null, // Ou o ID do usuário logado se disponível
        })

        res.status(200).json({
            success: true,
            message: 'Configurações de WhatsApp atualizadas com sucesso!',
            data: updated,
        })
    }

    // ✨ Novo método adicionado para o Widget
    async updateWidgetConfig(req: Request, res: Response): Promise<void> {
        const empresaId = req.headers['x-workspace-id'] as string
        const { primaryColor, greeting, menus } = req.body

        if (!empresaId) {
            throw new AppError('Workspace não identificado.', 401)
        }

        try {
            const empresa = await db.empresa.update({
                where: { id: empresaId },
                data: {
                    widgetConfig: {
                        primaryColor: primaryColor || '#2563eb',
                        greeting: greeting || 'Olá! Como podemos ajudar?',
                        menus: menus || [],
                    },
                },
                select: { id: true, widgetConfig: true, publicToken: true },
            })

            res.json(empresa)
        } catch (error) {
            logger.error('Erro ao atualizar Widget Config: %O', error)
            throw new AppError('Erro ao salvar configurações do widget.', 500)
        }
    }
}

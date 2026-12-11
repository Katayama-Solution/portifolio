import logger from '../../../config/logger.js'
import type { UpdateSettingsDTO } from '../dtos/UpdateSettingsDTO.js'
import { SettingsRepository } from '../repositories/SettingsRepository.js'

export class UpdateSettingsService {
    constructor(private settingsRepository: SettingsRepository) {}

    async execute(data: UpdateSettingsDTO) {
        // Remove campos indesejados e extrai a senha para validação
        const { smtpPass, ...restData } = data
        const dataToUpdate: any = { ...restData, atualizadoEm: new Date() }

        // Regra de segurança: só atualiza a senha se ela não for enviada em branco
        if (smtpPass && smtpPass.trim() !== '') {
            dataToUpdate.smtpPass = smtpPass
        }

        const updatedConfig = await this.settingsRepository.upsertGlobal(dataToUpdate)

        logger.info('Configurações globais atualizadas com sucesso.')

        // Mascara a senha antes de devolver ao Controller
        const { smtpPass: _, ...safeConfig } = updatedConfig

        return {
            ...safeConfig,
            hasSmtpPass: !!updatedConfig.smtpPass,
        }
    }
}

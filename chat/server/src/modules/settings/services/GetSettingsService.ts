import { SettingsRepository } from '../repositories/SettingsRepository.js'

export class GetSettingsService {
    constructor(private settingsRepository: SettingsRepository) {}

    async execute() {
        let config = await this.settingsRepository.findGlobal()

        if (!config) {
            config = await this.settingsRepository.createDefault()
        }

        // Remove a senha real do objeto retornado e cria a flag booleana
        const { smtpPass, ...safeConfig } = config

        return {
            ...safeConfig,
            hasSmtpPass: !!smtpPass,
        }
    }
}

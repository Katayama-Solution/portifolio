import db from '../../../config/db.js'

export class SettingsRepository {
    async findGlobal() {
        return db.platformaConfig.findUnique({
            where: { id: 1 },
        })
    }

    async createDefault() {
        return db.platformaConfig.create({
            data: { id: 1 },
        })
    }

    async upsertGlobal(data: any) {
        return db.platformaConfig.upsert({
            where: { id: 1 },
            update: data,
            create: { id: 1, ...data },
        })
    }
}
